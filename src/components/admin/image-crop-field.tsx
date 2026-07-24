"use client";

import { useEffect, useRef, useState } from "react";

type ImageCropFieldProps = {
  id: string;
  name: string;
  accept?: string;
  className?: string;
  aspectRatio: number;
  onPreviewChange?: (previewUrl: string) => void;
};

type ImageSize = { width: number; height: number };
type Crop = { x: number; y: number; width: number; height: number };

function initialCrop(size: ImageSize, aspectRatio: number): Crop {
  const width = Math.min(size.width, size.height * aspectRatio);
  const height = width / aspectRatio;
  return { x: (size.width - width) / 2, y: (size.height - height) / 2, width, height };
}

function clampCrop(crop: Crop, size: ImageSize): Crop {
  return {
    ...crop,
    x: Math.min(Math.max(0, crop.x), size.width - crop.width),
    y: Math.min(Math.max(0, crop.y), size.height - crop.height),
  };
}

function canvasSize(aspectRatio: number) {
  return Math.abs(aspectRatio - 0.84) < 0.001
    ? { width: 1260, height: 1500 }
    : { width: 1600, height: 1200 };
}

export function ImageCropField({ id, name, accept, className, aspectRatio, onPreviewChange }: ImageCropFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<{ x: number; y: number; crop: Crop } | null>(null);
  const [source, setSource] = useState<string | null>(null);
  const [size, setSize] = useState<ImageSize | null>(null);
  const [crop, setCrop] = useState<Crop | null>(null);
  const [zoom, setZoom] = useState(1);

  useEffect(() => () => { if (source) URL.revokeObjectURL(source); }, [source]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const image = imageRef.current;
    if (!canvas || !image || !crop) return;

    const output = canvasSize(aspectRatio);
    canvas.width = output.width;
    canvas.height = output.height;
    const context = canvas.getContext("2d");
    context?.clearRect(0, 0, canvas.width, canvas.height);
    context?.drawImage(
      image,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      0,
      0,
      canvas.width,
      canvas.height,
    );
  }, [aspectRatio, crop, source]);

  function resetCropUi() {
    if (source) URL.revokeObjectURL(source);
    imageRef.current = null;
    setSource(null); setSize(null); setCrop(null); setZoom(1);
  }

  function cancelCrop() {
    if (inputRef.current) inputRef.current.value = "";
    resetCropUi();
  }

  function selectFile(file: File | undefined) {
    if (!file) return;
    if (source) URL.revokeObjectURL(source);
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      const nextSize = { width: image.naturalWidth, height: image.naturalHeight };
      imageRef.current = image;
      setSize(nextSize); setCrop(initialCrop(nextSize, aspectRatio)); setZoom(1); setSource(url);
    };
    image.onerror = () => URL.revokeObjectURL(url);
    image.src = url;
  }

  function changeZoom(nextZoom: number) {
    if (!size || !crop) return;
    const centerX = crop.x + crop.width / 2;
    const centerY = crop.y + crop.height / 2;
    const base = initialCrop(size, aspectRatio);
    const width = base.width / nextZoom;
    const height = base.height / nextZoom;
    setCrop(clampCrop({ width, height, x: centerX - width / 2, y: centerY - height / 2 }, size));
    setZoom(nextZoom);
  }

  function startDrag(event: React.PointerEvent<HTMLDivElement>) {
    if (!crop) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, y: event.clientY, crop };
  }

  function moveDrag(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const viewport = viewportRef.current;
    if (!drag || !viewport || !size) return;
    const rect = viewport.getBoundingClientRect();
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    setCrop(clampCrop({
      ...drag.crop,
      x: drag.crop.x - (dx / rect.width) * drag.crop.width,
      y: drag.crop.y - (dy / rect.height) * drag.crop.height,
    }, size));
  }

  async function applyCrop() {
    if (!source || !crop || !size || !inputRef.current?.files?.[0]) return;
    const image = imageRef.current;
    if (!image) return;
    const output = canvasSize(aspectRatio);
    const canvas = document.createElement("canvas");
    canvas.width = output.width; canvas.height = output.height;
    canvas.getContext("2d")?.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
    if (!blob) return;
    const original = inputRef.current.files[0];
    const file = new File([blob], `${original.name.replace(/\.[^.]+$/, "")}-cropped.jpg`, { type: "image/jpeg" });
    const transfer = new DataTransfer(); transfer.items.add(file); inputRef.current.files = transfer.files;
    onPreviewChange?.(canvas.toDataURL("image/jpeg", 0.85));
    resetCropUi();
  }

  return <>
    <input ref={inputRef} id={id} name={name} type="file" accept={accept} onChange={(event) => selectFile(event.target.files?.[0])} className={className} />
    {source && crop ? <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">
      <div className="max-h-[calc(100dvh-2rem)] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-4 shadow-2xl sm:p-5">
        <h3 className="text-lg font-medium">Кадрирование изображения</h3>
        <p className="mt-1 text-sm text-neutral-500">Перетаскивайте изображение, чтобы выбрать нужную область.</p>
        <div
          ref={viewportRef}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={() => { dragRef.current = null; }}
          onPointerCancel={() => { dragRef.current = null; }}
          className="relative mx-auto mt-4 touch-none select-none overflow-hidden rounded-2xl bg-neutral-100 cursor-grab active:cursor-grabbing"
          style={{
            aspectRatio,
            width: `min(100%, calc(min(52dvh, 30rem) * ${aspectRatio}))`,
          }}
        >
          <canvas ref={canvasRef} aria-label="Предпросмотр кадрирования" className="pointer-events-none size-full" />
        </div>
        <label className="mt-4 block text-sm">Масштаб
          <input type="range" min="1" max="3" step="0.05" value={zoom} onChange={(event) => changeZoom(Number(event.target.value))} className="mt-2 w-full" />
        </label>
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={cancelCrop} className="admin-secondary-button">Отмена</button>
          <button type="button" onClick={applyCrop} className="rounded-full bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-neutral-800">Применить</button>
        </div>
      </div>
    </div> : null}
  </>;
}
