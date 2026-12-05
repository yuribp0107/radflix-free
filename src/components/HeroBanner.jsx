import { useEffect, useState } from "react";
import { Play, Sparkles, Tv, LogIn } from "lucide-react";

export default function HeroBanner({
  featuredVideo,
  videoCount = 0,
  user,
  requireAuth = true,
  authLoading = false,
  onSignIn,
  onPlayItem,
  onExploreCatalog,
}) {
  const [thumbError, setThumbError] = useState(false);

  useEffect(() => {
    setThumbError(false);
  }, [featuredVideo?.thumbnailUrl]);

  if (!featuredVideo) {
    return (
      <section
        id="inicio"
        className="radflix-grid-bg relative overflow-hidden border-b border-slate-800/80 bg-[#070b14]"
      >
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              RadFlix Free • YouTube
            </span>
            <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Videos Educativos Gratuitos
            </h1>
            <p className="text-base text-slate-300 sm:text-lg">
              Catálogo abierto con clases y charlas de YouTube en Radiología,
              Inteligencia Artificial y Ciencia de Datos.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="inicio"
      className="radflix-grid-bg relative overflow-hidden border-b border-slate-800/80 bg-[#070b14]"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-[#070b14] via-[#070b14]/90 to-[#070b14]/55" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-transparent to-[#070b14]/40" />

      <div className="relative mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="max-w-2xl space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-rose-300">
              <Sparkles className="h-3.5 w-3.5" />
              Estreno Destacado
            </span>
            <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 font-mono-tech text-xs font-semibold text-emerald-300">
              Gratis • YouTube
            </span>
            {featuredVideo.category && (
              <span className="rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 font-mono-tech text-xs text-cyan-300">
                {featuredVideo.category}
              </span>
            )}
            {featuredVideo.duration && (
              <span className="rounded-full border border-slate-700 bg-slate-900/80 px-2.5 py-1 font-mono-tech text-xs text-slate-300">
                {featuredVideo.duration}
              </span>
            )}
          </div>

          <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {featuredVideo.title}
          </h1>

          <p className="line-clamp-3 text-base leading-relaxed text-slate-300 sm:text-lg">
            {featuredVideo.description ||
              "Clase y análisis práctico gratuito en RadFlix Free: Radiología, Inteligencia Artificial y Ciencia de Datos en Salud."}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onPlayItem?.(featuredVideo)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#e50914] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-950/60 transition hover:brightness-110 sm:text-base"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Reproducir ahora</span>
            </button>

            <button
              type="button"
              onClick={() => onExploreCatalog?.()}
              className="inline-flex items-center gap-2 rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-4 py-3 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/20 sm:text-base"
            >
              <Tv className="h-4 w-4" />
              <span>
                {videoCount > 0
                  ? `Explorar Catálogo (${videoCount})`
                  : "Explorar Catálogo"}
              </span>
            </button>

            {!user && requireAuth && (
              <button
                type="button"
                onClick={onSignIn}
                disabled={authLoading}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/85 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-cyan-400/60 hover:text-white disabled:opacity-50"
              >
                <LogIn className="h-4 w-4 text-cyan-400" />
                <span>Ingresar gratis con Gmail</span>
              </button>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onPlayItem?.(featuredVideo)}
          aria-label={`Reproducir ${featuredVideo.title}`}
          className="group relative aspect-video w-full max-w-md overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900 shadow-2xl shadow-black/70 transition hover:border-cyan-400/60"
        >
          {featuredVideo.thumbnailUrl && !thumbError ? (
            <img
              src={featuredVideo.thumbnailUrl}
              alt={featuredVideo.title}
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setThumbError(true)}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-rose-600/25 via-slate-900 to-cyan-950/40 p-5 text-left">
              <span className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-rose-300">
                YouTube
              </span>
              <p className="line-clamp-2 font-display text-lg font-bold text-white">
                {featuredVideo.title}
              </p>
            </div>
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-black/35 transition group-hover:bg-black/20">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e50914]/95 text-white shadow-xl transition group-hover:scale-110">
              <Play className="ml-0.5 h-6 w-6 fill-current" />
            </span>
          </div>
        </button>
      </div>
    </section>
  );
}
