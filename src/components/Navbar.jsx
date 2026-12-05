import { useState } from "react";
import {
  Search,
  X,
  LogIn,
  LogOut,
  Bookmark,
  Menu,
  Home,
  Tv,
} from "lucide-react";

export default function Navbar({
  user,
  requireAuth = true,
  activeView = "all",
  favoritesCount = 0,
  onNavigateView,
  searchQuery,
  onSearchChange,
  onSignIn,
  onSignOut,
  authLoading,
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (view, scrollTargetId = "inicio") => {
    setMobileMenuOpen(false);
    onNavigateView?.(view, scrollTargetId);
  };

  const showSignInButton = !user && requireAuth;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070b14]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand + Desktop Nav */}
        <div className="flex items-center gap-4 lg:gap-7">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú de navegación"}
            aria-expanded={mobileMenuOpen}
            className="inline-flex rounded-lg border border-slate-800 bg-slate-900/80 p-2 text-slate-300 transition hover:border-slate-700 hover:text-white md:hidden"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleNavClick("all", "inicio")}
            className="group flex items-center gap-2 text-left"
          >
            <span className="font-display text-xl font-bold tracking-tight text-[#e50914] transition group-hover:brightness-110 sm:text-[26px]">
              RADFLIX
            </span>
            <span className="hidden rounded-md border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-emerald-300 sm:inline-block">
              Free
            </span>
          </button>

          <nav
            aria-label="Navegación principal"
            className="hidden items-center gap-5 text-sm font-medium text-slate-300 md:flex"
          >
            <button
              type="button"
              onClick={() => handleNavClick("all", "inicio")}
              className={`transition hover:text-white ${
                activeView === "all" ? "font-semibold text-white" : ""
              }`}
            >
              Inicio
            </button>

            <button
              type="button"
              onClick={() => handleNavClick("catalog", "catalogo-filtros")}
              className={`flex items-center gap-1.5 transition hover:text-cyan-300 ${
                activeView === "catalog" ? "font-semibold text-cyan-300" : ""
              }`}
            >
              <Tv className="h-3.5 w-3.5 text-cyan-400" />
              <span>Catálogo</span>
            </button>

            <button
              type="button"
              onClick={() => handleNavClick("favorites", "mi-lista")}
              className={`flex items-center gap-1.5 transition hover:text-amber-300 ${
                activeView === "favorites" ? "font-semibold text-amber-300" : ""
              }`}
            >
              <Bookmark className="h-3.5 w-3.5 text-amber-400" />
              <span>Mi Lista</span>
              {favoritesCount > 0 && (
                <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 font-mono-tech text-[10px] font-semibold text-amber-300">
                  {favoritesCount}
                </span>
              )}
            </button>
          </nav>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Expandable Search */}
          <div className="relative flex items-center">
            {searchOpen || searchQuery ? (
              <div className="flex items-center rounded-lg border border-slate-700/80 bg-slate-900/90 px-2.5 py-1.5 shadow-inner focus-within:border-cyan-400/70">
                <Search className="mr-1.5 h-4 w-4 shrink-0 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Buscar videos, temas, IA..."
                  aria-label="Buscar en RadFlix Free"
                  autoFocus
                  className="w-28 bg-transparent text-xs text-slate-100 placeholder-slate-500 focus:outline-none sm:w-48 sm:text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    onSearchChange("");
                    setSearchOpen(false);
                  }}
                  aria-label="Limpiar búsqueda"
                  className="ml-1 text-slate-400 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Abrir buscador"
                className="rounded-lg border border-slate-800 bg-slate-900/70 p-2 text-slate-300 transition hover:border-slate-700 hover:text-white"
              >
                <Search className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Auth Controls */}
          {user ? (
            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-2 rounded-lg border border-cyan-500/30 bg-slate-900/80 px-2.5 py-1 text-xs text-slate-200 sm:flex">
                {user.photoURL && (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || "Usuario"}
                    referrerPolicy="no-referrer"
                    className="h-5 w-5 rounded-full"
                  />
                )}
                <span className="max-w-[130px] truncate">
                  {user.displayName || user.email}
                </span>
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                  Gmail
                </span>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Cerrar sesión"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-300 transition hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </div>
          ) : showSignInButton ? (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/10 px-2.5 py-1.5 text-xs font-semibold text-cyan-200 transition hover:border-cyan-400/70 hover:bg-cyan-500/20 hover:text-white disabled:opacity-50 sm:px-3.5 sm:py-2 sm:text-sm"
            >
              <LogIn className="h-4 w-4 text-cyan-300" />
              <span className="hidden sm:inline">
                {authLoading ? "Conectando..." : "Ingresar con Gmail"}
              </span>
              <span className="sm:hidden">
                {authLoading ? "..." : "Ingresar"}
              </span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Mobile Navigation Drawer (< md) */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-800/80 bg-[#080d1a] px-4 py-3 md:hidden">
          <nav className="grid gap-1.5 text-sm font-medium text-slate-200">
            <button
              type="button"
              onClick={() => handleNavClick("all", "inicio")}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-left transition ${
                activeView === "all"
                  ? "bg-white/10 font-semibold text-white"
                  : "hover:bg-slate-900"
              }`}
            >
              <Home className="h-4 w-4 text-slate-400" />
              <span>Inicio</span>
            </button>

            <button
              type="button"
              onClick={() => handleNavClick("catalog", "catalogo-filtros")}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-left transition ${
                activeView === "catalog"
                  ? "bg-cyan-500/15 font-semibold text-cyan-300"
                  : "hover:bg-slate-900"
              }`}
            >
              <Tv className="h-4 w-4 text-cyan-400" />
              <span>Catálogo</span>
            </button>

            <button
              type="button"
              onClick={() => handleNavClick("favorites", "mi-lista")}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-left transition ${
                activeView === "favorites"
                  ? "bg-amber-500/15 font-semibold text-amber-300"
                  : "hover:bg-slate-900"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Bookmark className="h-4 w-4 text-amber-400" />
                <span>Mi Lista</span>
              </span>
              {favoritesCount > 0 && (
                <span className="rounded-full bg-amber-500/20 px-2 py-0.5 font-mono-tech text-xs text-amber-300">
                  {favoritesCount}
                </span>
              )}
            </button>
          </nav>

          {user && (
            <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-2 text-xs text-slate-200">
              {user.photoURL && (
                <img
                  src={user.photoURL}
                  alt={user.displayName || "Usuario"}
                  referrerPolicy="no-referrer"
                  className="h-7 w-7 rounded-full"
                />
              )}
              <div className="min-w-0">
                <p className="truncate font-semibold text-white">
                  {user.displayName || user.email}
                </p>
                <p className="truncate text-[11px] text-emerald-300">
                  Sesión activa con Google
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
