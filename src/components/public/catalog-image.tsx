type CatalogImageProps = {
  imageUrl: string | null;
  alt: string;
  compact?: boolean;
};

export function CatalogImage({ imageUrl, alt, compact = false }: CatalogImageProps) {
  const src = imageUrl?.trim();

  return (
    <div
      className={`group/image relative overflow-hidden rounded-[0.5rem] bg-[#e9e5dc] ${
        compact ? "aspect-[0.84/1]" : "aspect-[4/3]"
      }`}
    >
      {src ? (
        // URL задаётся администратором; обычный img позволяет использовать любой HTTP(S)-домен.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="size-full object-cover transition duration-700 group-hover/image:scale-[1.025]"
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
          <div className="relative size-32 opacity-55">
            <span className="absolute left-1/2 top-0 h-24 w-px bg-black/25" />
            <span className="absolute bottom-2 left-1/2 size-16 -translate-x-1/2 rotate-45 rounded-[55%_45%_60%_40%] border border-black/20 bg-white/20" />
          </div>
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 rounded-[0.5rem] ring-1 ring-inset ring-black/5" />
    </div>
  );
}
