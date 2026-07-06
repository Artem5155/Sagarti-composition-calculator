type CatalogImageProps = {
  imageUrl: string | null;
  alt: string;
  compact?: boolean;
};

export function CatalogImage({ imageUrl, alt, compact = false }: CatalogImageProps) {
  const src = imageUrl?.trim();

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-600 ${
        compact ? "aspect-[16/10]" : "aspect-[4/3]"
      }`}
    >
      {src ? (
        // URL задаётся администратором; обычный img позволяет использовать любой HTTP(S)-домен.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="size-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
          <div className="relative size-28 opacity-80">
            <span className="absolute left-1/2 top-0 h-20 w-px bg-white/50" />
            <span className="absolute bottom-2 left-1/2 size-14 -translate-x-1/2 rotate-45 rounded-[55%_45%_60%_40%] border border-white/55 bg-white/10" />
          </div>
        </div>
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-950/35 via-transparent to-white/10" />
    </div>
  );
}
