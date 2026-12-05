import {
  X,
  LogIn,
  Play,
  CheckCircle2,
  Sparkles,
  AlertTriangle,
  Settings,
} from "lucide-react";
import ModalShell from "./ModalShell";

export default function LoginGateModal({
  video,
  authLoading = false,
  authError = null,
  isFirebaseAuthConfigured = false,
  onSignIn,
  onDemoUnlock,
  onClose,
}) {
  if (!video) return null;

  return (
    <ModalShell
      isOpen={Boolean(video)}
      onClose={onClose}
      ariaLabel="Iniciar sesión para reproducir"
      backdropClass="bg-black/85 p-4 backdrop-blur-md"
      panelClass="relative w-full max-w-lg overflow-hidden rounded-2xl border border-slate-700/80 bg-[#0b1120] shadow-2xl"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar"
        className="absolute right-3.5 top-3.5 z-10 rounded-lg border border-slate-700/80 bg-slate-950/80 p-1.5 text-slate-300 backdrop-blur hover:text-white"
      >
        <X className="h-4 w-4" />
      </button>

      {/* Queued Video Preview Banner */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
        {video.thumbnailUrl ? (
          <img
            src={video.thumbnailUrl}
            alt={video.title}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-55"
          />
        ) : (
          <div className="radflix-grid-bg h-full w-full" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1120] via-[#0b1120]/55 to-black/30" />

        <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-cyan-400/50 bg-cyan-500/20 text-cyan-300 shadow-lg backdrop-blur">
            <Play className="ml-0.5 h-6 w-6 fill-current" />
          </span>
          <p className="mt-3 line-clamp-2 max-w-md font-display text-base font-bold text-white sm:text-lg">
            {video.title}
          </p>
          {video.category && (
            <span className="mt-1 rounded-full border border-slate-700 bg-slate-950/80 px-2.5 py-0.5 text-[11px] text-cyan-300">
              {video.category}
            </span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="space-y-5 p-6">
        <div className="space-y-1.5 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-0.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
            <Sparkles className="h-3 w-3" />
            Cuenta Gratuita con Gmail
          </span>
          <h2 className="font-display text-xl font-bold text-white">
            Inicia sesión con Google para ver este video
          </h2>
          <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">
            Acceder con tu cuenta de Gmail es <strong>100% gratis</strong> y
            desbloquea al instante todas las clases gratuitas de YouTube.
          </p>
        </div>

        <div className="grid gap-2 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              Reproduce gratis todas las clases del catálogo, guarda en Mi Lista
              y marca videos como vistos.
            </span>
          </div>
        </div>

        {authError && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-left text-xs leading-relaxed text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>{authError}</span>
          </div>
        )}

        {isFirebaseAuthConfigured ? (
          <button
            type="button"
            disabled={authLoading}
            onClick={onSignIn}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-slate-100 disabled:opacity-50"
          >
            <LogIn className="h-4 w-4 text-[#e50914]" />
            <span>
              {authLoading
                ? "Conectando con Google..."
                : "Continuar gratis con Google (Gmail)"}
            </span>
          </button>
        ) : (
          <div className="space-y-3">
            <div className="flex items-start gap-2.5 rounded-xl border border-cyan-500/35 bg-cyan-950/30 p-3.5 text-left text-xs leading-relaxed text-cyan-100">
              <Settings className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
              <div className="space-y-1">
                <p className="font-semibold text-white">
                  Falta conectar Firebase Auth (Variables en GitHub)
                </p>
                <p className="text-cyan-200/85">
                  Para activar el login real con Gmail, agrega{" "}
                  <code className="font-mono-tech text-cyan-300">
                    VITE_FIREBASE_API_KEY
                  </code>
                  ,{" "}
                  <code className="font-mono-tech text-cyan-300">
                    VITE_FIREBASE_AUTH_DOMAIN
                  </code>{" "}
                  y{" "}
                  <code className="font-mono-tech text-cyan-300">
                    VITE_FIREBASE_PROJECT_ID
                  </code>{" "}
                  en Settings → Variables → Actions de tu repositorio en GitHub.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onDemoUnlock}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#e50914] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-rose-950/50 transition hover:brightness-110"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Probar video en modo demostración</span>
            </button>
          </div>
        )}
      </div>
    </ModalShell>
  );
}
