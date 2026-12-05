import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Play,
  Clock,
  Bookmark,
  CheckCircle2,
} from "lucide-react";

export function VideoCard({
  item,
  onSelectItem,
  isFavorite = false,
  isWatched = false,
  onToggleFavorite,
  className = "w-[280px] shrink-0 snap-start sm:w-[320px]",
}) {
  const [brokenThumb, setBrokenThumb] = useState(false);

  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-[#0b1120] text-left transition duration-300 hover:-translate-y-1 hover:border-rose-500/60 hover:shadow-xl hover:shadow-rose-950/30 ${className}`}
    >
      <button
        type="button"
        onClick={() => onSelectItem?.(item)}
        aria-label={`Reproducir ${item.title}`}
        className="absolute inset-0 z-0 cursor-pointer rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
      />

      {/* Poster 16:9 */}
      <div className="pointer-events-none relative aspect-video w-full overflow-hidden bg-slate-950">
        {item.thumbnailUrl && !brokenThumb ? (
          <img
            src={item.thumbnailUrl}
            alt={item.title}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setBrokenThumb(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-rose-600/20 via-slate-900 to-cyan-950/40 p-4">
            <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-cyan-300/90">
              YouTube
            </span>
            <p className="line-clamp-2 font-display text-base font-bold text-white/95">
              {item.title}
            </p>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1120] via-transparent to-black/30 opacity-80 transition group-hover:opacity-65" />

        {/* Top Badges */}
        <div className="absolute left-2.5 right-2.5 top-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/40 bg-emerald-950/80 px-2 py-0.5 font-mono-tech text-[10px] font-semibold uppercase tracking-wide text-emerald-200 backdrop-blur">
            Gratis
          </span>

          {item.duration && (
            <span className="inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-0.5 font-mono-tech text-[10px] text-slate-200">
              <Clock className="h-2.5 w-2.5 text-slate-400" />
              {item.duration}
            </span>
          )}
        </div>

        {/* Bottom Badges + Favorite Action */}
        {(isWatched || onToggleFavorite) && (
          <div className="absolute bottom-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between gap-2">
            <div>
              {isWatched && (
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/45 bg-emerald-950/90 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-emerald-200 backdrop-blur">
                  <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                  Visto
                </span>
              )}
            </div>

            {onToggleFavorite && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFavorite(item);
                }}
                aria-label={
                  isFavorite ? "Quitar de Mi Lista" : "Guardar en Mi Lista"
                }
                title={
                  isFavorite ? "Quitar de Mi Lista" : "Guardar en Mi Lista"
                }
                className={`pointer-events-auto rounded-lg border p-1.5 backdrop-blur transition ${
                  isFavorite
                    ? "border-amber-400/60 bg-amber-500/25 text-amber-300"
                    : "border-slate-700/80 bg-slate-950/80 text-slate-300 opacity-90 hover:border-amber-400/50 hover:text-amber-200"
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${isFavorite ? "fill-current" : ""}`}
                />
              </button>
            )}
          </div>
        )}

        {/* Hover Play Overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 transition duration-200 group-hover:opacity-100">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e50914] text-white shadow-lg">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="pointer-events-none flex flex-1 flex-col justify-between gap-2.5 p-3.5">
        <div>
          <h3 className="line-clamp-2 font-display text-sm font-semibold leading-snug text-white group-hover:text-cyan-200 sm:text-base">
            {item.title}
          </h3>
          {item.description && (
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-400">
              {item.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-400">
          <span className="truncate font-medium text-slate-300">
            {item.category}
          </span>
          {item.level && (
            <span className="rounded border border-slate-700/80 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-300">
              {item.level}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default function CarouselRow({
  title,
  subtitle,
  items,
  onSelectItem,
  favoriteIds,
  watchedIds,
  onToggleFavorite,
}) {
  const trackRef = useRef(null);
  const [scrollState, setScrollState] = useState({
    canLeft: false,
    canRight: false,
  });

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setScrollState({
      canLeft: el.scrollLeft > 8,
      canRight: maxScroll > 8 && el.scrollLeft < maxScroll - 8,
    });
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = trackRef.current;
    if (!el) return undefined;

    let ro = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(updateScrollState);
      ro.observe(el);
    }
    window.addEventListener("resize", updateScrollState);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", updateScrollState);
    };
  }, [items?.length, updateScrollState]);

  const scrollTrack = (direction) => {
    if (!trackRef.current) return;
    const distance = Math.max(trackRef.current.clientWidth * 0.78, 320);
    trackRef.current.scrollBy({
      left: direction === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  if (!items || items.length === 0) return null;

  const showArrows = scrollState.canLeft || scrollState.canRight;

  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">
              {subtitle}
            </p>
          )}
        </div>

        {showArrows && (
          <div className="hidden items-center gap-1.5 sm:flex">
            <button
              type="button"
              disabled={!scrollState.canLeft}
              onClick={() => scrollTrack("left")}
              aria-label={`Desplazar ${title} a la izquierda`}
              className="rounded-lg border border-slate-800 bg-slate-900/80 p-1.5 text-slate-300 transition hover:border-cyan-400/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={!scrollState.canRight}
              onClick={() => scrollTrack("right")}
              aria-label={`Desplazar ${title} a la derecha`}
              className="rounded-lg border border-slate-800 bg-slate-900/80 p-1.5 text-slate-300 transition hover:border-cyan-400/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <div className="relative">
        {scrollState.canLeft && (
          <div className="pointer-events-none absolute bottom-3 left-0 top-0 z-20 hidden w-10 bg-gradient-to-r from-[#070b14] to-transparent sm:block" />
        )}
        {scrollState.canRight && (
          <div className="pointer-events-none absolute bottom-3 right-0 top-0 z-20 hidden w-10 bg-gradient-to-l from-[#070b14] to-transparent sm:block" />
        )}

        <div
          ref={trackRef}
          onScroll={updateScrollState}
          className="radflix-scroll flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3"
        >
          {items.map((item) => (
            <VideoCard
              key={item.id}
              item={item}
              onSelectItem={onSelectItem}
              isFavorite={Boolean(favoriteIds?.has(item.id))}
              isWatched={Boolean(watchedIds?.has(item.id))}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
