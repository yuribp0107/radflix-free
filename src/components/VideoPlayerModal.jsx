import { useEffect, useState } from "react";
import {
  X,
  ExternalLink,
  Clock,
  Film,
  Share2,
  Check,
  Bookmark,
  CheckCircle2,
} from "lucide-react";
import ModalShell from "./ModalShell";

export default function VideoPlayerModal({
  item,
  onClose,
  isFavorite = false,
  isWatched = false,
  onToggleFavorite,
  onToggleWatched,
  onShareVideo,
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [item?.id]);

  if (!item) return null;

  const handleCopyShareLink = async () => {
    const shareTarget = new URL(window.location.href);
    shareTarget.search = "";
    shareTarget.hash = "";
    shareTarget.searchParams.set("v", item.id);
    const shareUrl = shareTarget.toString();

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = shareUrl;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
    }

    onShareVideo?.(item);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <ModalShell
      isOpen={Boolean(item)}
      onClose={onClose}
      ariaLabel={`Reproductor: ${item.title}`}
      panelClass="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0b1120] shadow-2xl"
    >
      {/* Top Modal Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Film className="h-5 w-5 shrink-0 text-[#e50914]" />
          <div className="min-w-0">
            <h2 className="truncate font-display text-base font-bold text-white sm:text-lg">
              {item.title}
            </h2>
            <p className="truncate text-xs text-slate-400">
              {item.category}
              {item.level ? ` • ${item.level}` : ""}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleCopyShareLink}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              copied
                ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                : "border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400/60 hover:text-cyan-200"
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>¡Copiado!</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Copiar enlace</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar reproductor"
            className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-300 transition hover:border-slate-500 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Media Viewport */}
      <div className="overflow-y-auto">
        <div className="aspect-video w-full bg-black">
          <iframe
            key={item.id}
            src={item.embedUrl}
            title={item.title}
            referrerPolicy="strict-origin-when-cross-origin"
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>

        {/* Details Footer */}
        <div className="space-y-4 p-4 sm:p-6">
          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-800/80 pb-4">
            <button
              type="button"
              onClick={() => onToggleFavorite?.(item)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                isFavorite
                  ? "border-amber-400/60 bg-amber-500/20 text-amber-200"
                  : "border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-400/50 hover:text-amber-200"
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${
                  isFavorite ? "fill-current text-amber-300" : ""
                }`}
              />
              <span>
                {isFavorite ? "En Mi Lista" : "Guardar en Mi Lista"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onToggleWatched?.(item)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                isWatched
                  ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200"
                  : "border-slate-700 bg-slate-900 text-slate-200 hover:border-emerald-400/50 hover:text-emerald-200"
              }`}
            >
              <CheckCircle2
                className={`h-3.5 w-3.5 ${
                  isWatched ? "text-emerald-400" : ""
                }`}
              />
              <span>{isWatched ? "Clase vista" : "Marcar como visto"}</span>
            </button>

            {item.watchUrl && (
              <a
                href={item.watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-100 transition hover:border-cyan-400 hover:text-cyan-200"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Abrir en YouTube</span>
              </a>
            )}
          </div>

          {/* Metadata Badges */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-md border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1 font-mono-tech font-semibold text-emerald-300">
              Gratis • YouTube
            </span>
            {item.category && (
              <span className="rounded-md border border-cyan-400/35 bg-cyan-500/10 px-2.5 py-1 font-mono-tech font-semibold text-cyan-300">
                {item.category}
              </span>
            )}
            {item.duration && (
              <span className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono-tech text-slate-300">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                {item.duration}
              </span>
            )}
            {item.level && (
              <span className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-slate-300">
                {item.level}
              </span>
            )}
          </div>

          {item.description && (
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-300">
              {item.description}
            </p>
          )}
        </div>
      </div>
    </ModalShell>
  );
}
