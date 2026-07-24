"use client";

import Link from "next/link";
import { useActionState, useState } from "react";

import { createCompositionAction, createCompositionInCollectionAction, updateCompositionAction } from "@/actions/compositions";
import { ElementsEditor, type EditableElement } from "@/components/admin/elements-editor";
import { SubmitButton } from "@/components/admin/submit-button";
import { ImageCropField } from "@/components/admin/image-crop-field";
import { initialActionState } from "@/lib/admin-validation";
import { slugify } from "@/lib/slug";

type CompositionFormProps = {
  collections: { id: string; name: string }[];
  fixedCollection?: { id: string; name: string };
  composition?: {
    id: string;
    collectionId: string;
    name: string;
    slug: string;
    description: string | null;
    previewImageUrl: string | null;
    drawingImageUrl: string | null;
    elements: {
      id: string;
      name: string;
      label: string;
      sortOrder: number;
      mountPoints: { id: string; label: string; offsetFromProjectHeightMm: number; sortOrder: number }[];
    }[];
  };
};

export function CompositionForm({ collections, fixedCollection, composition }: CompositionFormProps) {
  const action = composition
    ? updateCompositionAction.bind(null, composition.id)
    : fixedCollection
      ? createCompositionInCollectionAction.bind(null, fixedCollection.id)
      : createCompositionAction;
  const [state, formAction] = useActionState(action, initialActionState);
  const [name, setName] = useState(composition?.name || "");
  const [slug, setSlug] = useState(composition?.slug || slugify(composition?.name || ""));
  const [elements, setElements] = useState<EditableElement[]>(
    composition?.elements.map((element) => ({
      key: element.id,
      name: element.name,
      label: element.label,
      sortOrder: String(element.sortOrder),
      mountPoints: element.mountPoints.map((mountPoint) => ({
        key: mountPoint.id,
        label: mountPoint.label,
        offsetFromProjectHeightMm: String(mountPoint.offsetFromProjectHeightMm),
        sortOrder: String(mountPoint.sortOrder),
      })),
    })) || [],
  );

  const serializedElements = elements.map(({ name, label, sortOrder, mountPoints }) => ({
    name,
    label,
    sortOrder,
    mountPoints: mountPoints.map(({ label: mountPointLabel, offsetFromProjectHeightMm, sortOrder: mountPointSortOrder }) => ({
      label: mountPointLabel,
      offsetFromProjectHeightMm,
      sortOrder: mountPointSortOrder,
    })),
  }));

  function updateName(nextName: string) {
    setName(nextName);
    setSlug(slugify(nextName));
  }

  return (
    <form action={formAction} className="mt-8 space-y-6">
      <input type="hidden" name="elements" value={JSON.stringify(serializedElements)} />

      {state.message ? (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.message}
          {state.fieldErrors?.elements?.map((message) => <span key={message} className="mt-1 block text-xs">{message}</span>)}
        </div>
      ) : null}

      <div className="admin-surface grid gap-6 p-5 sm:p-8 lg:grid-cols-2">
        <FormField label="Название" name="name" error={state.fieldErrors?.name}>
          <input id="name" name="name" required maxLength={160} value={name} onChange={(event) => updateName(event.target.value)} className="admin-input" />
        </FormField>

        {fixedCollection ? (
          <div>
            <input type="hidden" name="collectionId" value={fixedCollection.id} />
            <p className="eyebrow">Коллекция</p>
            <p className="mt-2 text-sm text-neutral-900">{fixedCollection.name}</p>
          </div>
        ) : (
          <FormField label="Коллекция" name="collectionId" error={state.fieldErrors?.collectionId}>
            <select id="collectionId" name="collectionId" required defaultValue={composition?.collectionId || collections[0]?.id || ""} className="admin-input">
              {collections.map((collection) => <option key={collection.id} value={collection.id}>{collection.name}</option>)}
            </select>
          </FormField>
        )}

        <input type="hidden" name="slug" value={slug} />

        <CompositionImageField
          label="Фото для карточки"
          hint="Показывается на странице коллекции. JPG, PNG, WebP или AVIF, до 10 МБ."
          urlName="previewImageUrl"
          fileName="previewImage"
          removeName="removePreviewImage"
          currentUrl={composition?.previewImageUrl || null}
          error={state.fieldErrors?.previewImageUrl}
        />
        <CompositionImageField
          label="Чертёж композиции"
          hint="Показывается на странице композиции и будет использоваться в PDF. JPG, PNG, WebP или AVIF, до 10 МБ."
          urlName="drawingImageUrl"
          fileName="drawingImage"
          removeName="removeDrawingImage"
          currentUrl={composition?.drawingImageUrl || null}
          error={state.fieldErrors?.drawingImageUrl}
        />

        <div className="lg:col-span-2">
          <FormField label="Описание" name="description" error={state.fieldErrors?.description}>
            <textarea id="description" name="description" rows={5} maxLength={2000} defaultValue={composition?.description || ""} className="admin-input resize-y" />
          </FormField>
        </div>
      </div>

      <ElementsEditor elements={elements} onChange={setElements} />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Link href={fixedCollection ? `/admin/collections/${fixedCollection.id}` : "/admin"} className="admin-secondary-button">Отмена</Link>
        <SubmitButton label={composition ? "Сохранить композицию" : "Создать композицию"} />
      </div>
    </form>
  );
}

type CompositionImageFieldProps = {
  label: string;
  hint: string;
  urlName: "previewImageUrl" | "drawingImageUrl";
  fileName: "previewImage" | "drawingImage";
  removeName: "removePreviewImage" | "removeDrawingImage";
  currentUrl: string | null;
  error?: string[];
};

function CompositionImageField({ label, hint, urlName, fileName, removeName, currentUrl, error }: CompositionImageFieldProps) {
  const [isMarkedForRemoval, setIsMarkedForRemoval] = useState(false);
  const [urlValue, setUrlValue] = useState(currentUrl || "");
  const [previewUrl, setPreviewUrl] = useState(currentUrl);

  function requestRemoval() {
    if (window.confirm(`Удалить текущее изображение «${label}» после сохранения композиции?`)) {
      setIsMarkedForRemoval(true);
    }
  }

  function showCroppedPreview(nextPreviewUrl: string) {
    setPreviewUrl(nextPreviewUrl);
    setIsMarkedForRemoval(false);
  }

  return (
    <FormField label={label} name={fileName} hint={hint} error={error}>
      <div className="space-y-3">
        <input type="hidden" name={removeName} value={isMarkedForRemoval ? "true" : "false"} />
        <input
          id={urlName}
          name={urlName}
          type="url"
          value={urlValue}
          onChange={(event) => {
            const nextUrl = event.target.value;
            setUrlValue(nextUrl);
            setPreviewUrl(nextUrl.trim() || null);
            setIsMarkedForRemoval(false);
          }}
          placeholder="https://example.com/image.jpg"
          className="admin-input"
        />
        <p className="text-xs text-neutral-500">Или загрузите файл — он заменит указанную ссылку.</p>
        <ImageCropField id={fileName} name={fileName} aspectRatio={fileName === "previewImage" ? 0.84 : 4 / 3} onPreviewChange={showCroppedPreview} accept="image/jpeg,image/png,image/webp,image/avif" className="block w-full cursor-pointer rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm text-neutral-700 file:mr-4 file:rounded-2xl file:border-0 file:bg-black file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-neutral-800" />
        {previewUrl && !isMarkedForRemoval ? (
          <div className="overflow-hidden rounded-2xl border border-black/10 bg-[#e9e5dc]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewUrl} alt={`Предпросмотр: ${label}`} className="max-h-64 w-full object-contain" />
          </div>
        ) : null}
        {currentUrl ? (
          isMarkedForRemoval ? (
            <button type="button" onClick={() => setIsMarkedForRemoval(false)} className="text-xs text-neutral-600 underline underline-offset-4">
              Отменить удаление изображения
            </button>
          ) : (
            <button type="button" onClick={requestRemoval} className="text-xs text-red-700 underline underline-offset-4">
              Удалить текущее изображение
            </button>
          )
        ) : null}
      </div>
    </FormField>
  );
}

type FormFieldProps = { label: string; name: string; hint?: string; error?: string[]; children: React.ReactNode };

function FormField({ label, name, hint, error, children }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={name} className="admin-label">{label}</label>
      {hint ? <p className="mt-1 text-xs text-neutral-500">{hint}</p> : null}
      <div className="mt-2">{children}</div>
      {error?.map((message) => <p key={message} className="mt-2 text-xs text-red-700">{message}</p>)}
    </div>
  );
}
