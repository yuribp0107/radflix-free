import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from "firebase/auth";
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Eye,
  FileSpreadsheet,
  Info,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import {
  auth,
  googleProvider,
  isFirebaseAuthConfigured,
  requireAuth,
} from "./firebase";
import { LEVEL_OPTIONS } from "./data/sampleCatalog";
import { useSheetCatalog } from "./hooks/useSheetCatalog";
import {
  IN_APP_BROWSER_MESSAGE,
  formatAuthSignInError,
  isEmbeddedInAppBrowser,
  shouldUseAuthRedirectFallback,
} from "./utils/authHelpers";
import {
  getConfiguredMeasurementId,
  initAnalytics,
  trackCategoryFilter,
  trackLogin,
  trackLoginGateShown,
  trackPageView,
  trackSearch,
  trackShareVideo,
  trackVideoPlay,
} from "./utils/analytics";
import {
  loadUserLists,
  saveUserLists,
  toggleIdInList,
} from "./utils/localLists";
import Navbar from "./components/Navbar";
import HeroBanner from "./components/HeroBanner";
import CarouselRow, { VideoCard } from "./components/CarouselRow";
import VideoPlayerModal from "./components/VideoPlayerModal";
import LoginGateModal from "./components/LoginGateModal";

const SITE_TITLE_PREFIX = (import.meta.env.VITE_SITE_TITLE || "").trim();
const DEFAULT_PAGE_TITLE = SITE_TITLE_PREFIX
  ? `${SITE_TITLE_PREFIX} | Videos Gratuitos de YouTube`
  : "RadFlix Free | Videos Gratuitos de Radiología, IA y Ciencia de Datos";

const QUEUED_VIDEO_STORAGE_KEY = "radflix_free_queued_video_id";

function groupByCategory(list) {
  const groups = new Map();
  list.forEach((v) => {
    const cat = v.category || "General";
    if (!groups.has(cat)) groups.set(cat, []);
    groups.get(cat).push(v);
  });
  return Array.from(groups.entries());
}

function readUrlParam(key) {
  try {
    const params = new URLSearchParams(window.location.search);
    const val = params.get(key);
    return val ? val.trim() : null;
  } catch {
    return null;
  }
}

function clearVideoUrlParam() {
  try {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("v")) return;
    url.searchParams.delete("v");
    const nextUrl = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState({}, "", nextUrl);
  } catch {
    // ignore history errors
  }
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(!isFirebaseAuthConfigured);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [demoUnlocked, setDemoUnlocked] = useState(false);

  const [activeView, setActiveView] = useState("all"); // 'all' | 'catalog' | 'favorites'
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [selectedLevel, setSelectedLevel] = useState("Todos");
  const [progressFilter, setProgressFilter] = useState("all"); // 'all' | 'unwatched' | 'watched'

  const [selectedItem, setSelectedItem] = useState(null);
  const [queuedForLogin, setQueuedForLogin] = useState(null);
  const [pendingDeepLinkId, setPendingDeepLinkId] = useState(() =>
    readUrlParam("v")
  );
  const [deepLinkNotice, setDeepLinkNotice] = useState(null);
  const [setupBannerDismissed, setSetupBannerDismissed] = useState(false);

  const {
    videos,
    loading: catalogLoading,
    error: catalogError,
    sourceMode,
    hasSheetConfigured,
    refresh: refreshCatalog,
  } = useSheetCatalog();

  const hasAnalyticsConfigured = Boolean(getConfiguredMeasurementId());
  const listScopeKey = user?.uid || "guest";
  const [userLists, setUserLists] = useState(() => loadUserLists(listScopeKey));

  const queuedRef = useRef(null);
  useEffect(() => {
    queuedRef.current = queuedForLogin;
  }, [queuedForLogin]);

  // Initialize Google Analytics 4 once on mount
  useEffect(() => {
    const initialized = initAnalytics();
    if (initialized) {
      trackPageView(window.location.pathname, DEFAULT_PAGE_TITLE);
    }
  }, []);

  // Update browser tab title dynamically
  useEffect(() => {
    if (selectedItem?.title) {
      document.title = `${selectedItem.title} — ${
        SITE_TITLE_PREFIX || "RadFlix Free"
      }`;
    } else {
      document.title = DEFAULT_PAGE_TITLE;
    }
  }, [selectedItem?.title]);

  // Sync local lists when auth scope changes
  useEffect(() => {
    setUserLists(loadUserLists(listScopeKey));
  }, [listScopeKey]);

  // Firebase Auth listener & redirect completion
  useEffect(() => {
    if (!isFirebaseAuthConfigured || !auth) {
      setAuthReady(true);
      return undefined;
    }

    let isMounted = true;

    getRedirectResult(auth)
      .then((result) => {
        if (result?.user && isMounted) {
          trackLogin();
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("RadFlix Free auth error:", err?.code, err?.message, err);
        const msg = formatAuthSignInError(err);
        if (msg) setAuthError(msg);
      });

    const unsub = onAuthStateChanged(auth, (currentUser) => {
      if (!isMounted) return;
      setUser(currentUser);
      setAuthReady(true);
    });

    return () => {
      isMounted = false;
      unsub();
    };
  }, []);

  const canPlayVideos = !requireAuth || Boolean(user) || demoUnlocked;

  const openVideoPlayer = useCallback((video) => {
    if (!video) return;
    setSelectedItem(video);
    trackVideoPlay(video);
  }, []);

  // Resume queued video after login completes (both popup & redirect flows)
  useEffect(() => {
    if (!user) return;
    const queued = queuedRef.current;
    if (queued) {
      setQueuedForLogin(null);
      try {
        window.sessionStorage.removeItem(QUEUED_VIDEO_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
      openVideoPlayer(queued);
      return;
    }

    try {
      const savedVideoId = window.sessionStorage.getItem(
        QUEUED_VIDEO_STORAGE_KEY
      );
      if (savedVideoId && videos.length > 0) {
        const match = videos.find((v) => v.id === savedVideoId);
        window.sessionStorage.removeItem(QUEUED_VIDEO_STORAGE_KEY);
        if (match) {
          openVideoPlayer(match);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, [user, videos, openVideoPlayer]);

  // Resolve deep-link ?v=<id> once catalog & auth are ready
  useEffect(() => {
    if (!pendingDeepLinkId || catalogLoading || !authReady) return;
    const target = videos.find(
      (v) => v.id === pendingDeepLinkId || v.youtubeId === pendingDeepLinkId
    );
    setPendingDeepLinkId(null);
    clearVideoUrlParam();

    if (!target) {
      setDeepLinkNotice(
        "El enlace del video compartido no se encuentra en el catálogo actual."
      );
      return;
    }

    if (canPlayVideos) {
      openVideoPlayer(target);
    } else {
      setQueuedForLogin(target);
      try {
        window.sessionStorage.setItem(QUEUED_VIDEO_STORAGE_KEY, target.id);
      } catch {
        // ignore storage errors
      }
      trackLoginGateShown(target);
    }
  }, [
    pendingDeepLinkId,
    catalogLoading,
    authReady,
    videos,
    canPlayVideos,
    openVideoPlayer,
  ]);

  // Debounced GA4 search tracking
  useEffect(() => {
    const term = searchQuery.trim();
    if (term.length < 2) return undefined;
    const timer = setTimeout(() => {
      trackSearch(term);
    }, 600);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSignIn = useCallback(async () => {
    if (!isFirebaseAuthConfigured || !auth || !googleProvider) {
      setAuthError(
        "Falta configurar las credenciales de Firebase Auth en GitHub Variables."
      );
      return;
    }

    if (isEmbeddedInAppBrowser()) {
      setAuthError(IN_APP_BROWSER_MESSAGE);
      return;
    }

    setAuthLoading(true);
    setAuthError(null);

    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result?.user) {
        trackLogin();
      }
    } catch (err) {
      console.error("RadFlix Free auth error:", err?.code, err?.message, err);
      if (shouldUseAuthRedirectFallback(err)) {
        try {
          if (queuedRef.current?.id) {
            window.sessionStorage.setItem(
              QUEUED_VIDEO_STORAGE_KEY,
              queuedRef.current.id
            );
          }
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr) {
          console.error(
            "RadFlix Free auth error:",
            redirectErr?.code,
            redirectErr?.message,
            redirectErr
          );
          setAuthError(formatAuthSignInError(redirectErr));
        }
      } else {
        const msg = formatAuthSignInError(err);
        if (msg) setAuthError(msg);
      }
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    if (auth) {
      try {
        await signOut(auth);
      } catch {
        // ignore sign-out errors
      }
    }
    setUser(null);
    setDemoUnlocked(false);
    setSelectedItem(null);
  }, []);

  const handleSelectVideo = useCallback(
    (video) => {
      if (!video) return;
      if (canPlayVideos) {
        openVideoPlayer(video);
        return;
      }
      setAuthError(null);
      setQueuedForLogin(video);
      try {
        window.sessionStorage.setItem(QUEUED_VIDEO_STORAGE_KEY, video.id);
      } catch {
        // ignore storage errors
      }
      trackLoginGateShown(video);
    },
    [canPlayVideos, openVideoPlayer]
  );

  const handleDemoUnlock = useCallback(() => {
    setDemoUnlocked(true);
    const target = queuedRef.current;
    setQueuedForLogin(null);
    if (target) {
      openVideoPlayer(target);
    }
  }, [openVideoPlayer]);

  const handleToggleFavorite = useCallback(
    (video) => {
      if (!video?.id) return;
      setUserLists((prev) => {
        const next = {
          ...prev,
          favorites: toggleIdInList(prev.favorites, video.id),
        };
        saveUserLists(listScopeKey, next);
        return next;
      });
    },
    [listScopeKey]
  );

  const handleToggleWatched = useCallback(
    (video) => {
      if (!video?.id) return;
      setUserLists((prev) => {
        const next = {
          ...prev,
          watched: toggleIdInList(prev.watched, video.id),
        };
        saveUserLists(listScopeKey, next);
        return next;
      });
    },
    [listScopeKey]
  );

  const handleNavigateView = useCallback((view, scrollTargetId) => {
    setActiveView(view);
    if (view === "all") {
      setSelectedCategory("Todas");
      setSelectedLevel("Todos");
      setProgressFilter("all");
      setSearchQuery("");
    }
    requestAnimationFrame(() => {
      if (scrollTargetId) {
        const targetEl = document.getElementById(scrollTargetId);
        targetEl?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }, []);

  const favoriteIds = useMemo(
    () => new Set(userLists.favorites),
    [userLists.favorites]
  );
  const watchedIds = useMemo(
    () => new Set(userLists.watched),
    [userLists.watched]
  );

  const featuredVideo = useMemo(() => {
    return videos.find((v) => v.featured) || videos[0] || null;
  }, [videos]);

  const categories = useMemo(() => {
    const set = new Set();
    videos.forEach((v) => {
      if (v.category) set.add(v.category);
    });
    return ["Todas", ...Array.from(set)];
  }, [videos]);

  const levels = useMemo(() => {
    const present = new Set();
    videos.forEach((v) => {
      if (v.level) present.add(v.level);
    });
    const ordered = LEVEL_OPTIONS.filter((lvl) => present.has(lvl));
    present.forEach((lvl) => {
      if (!ordered.includes(lvl)) ordered.push(lvl);
    });
    return ["Todos", ...ordered];
  }, [videos]);

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return videos.filter((v) => {
      if (activeView === "favorites" && !favoriteIds.has(v.id)) {
        return false;
      }
      if (selectedCategory !== "Todas" && v.category !== selectedCategory) {
        return false;
      }
      if (selectedLevel !== "Todos" && v.level !== selectedLevel) {
        return false;
      }
      if (progressFilter === "watched" && !watchedIds.has(v.id)) {
        return false;
      }
      if (progressFilter === "unwatched" && watchedIds.has(v.id)) {
        return false;
      }
      if (!q) return true;
      const hay = [v.title, v.description, v.category, v.level]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [
    videos,
    activeView,
    favoriteIds,
    watchedIds,
    selectedCategory,
    selectedLevel,
    progressFilter,
    searchQuery,
  ]);

  const categoryRows = useMemo(
    () => groupByCategory(filteredVideos),
    [filteredVideos]
  );

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== "Todas" ||
    selectedLevel !== "Todos" ||
    progressFilter !== "all" ||
    activeView === "favorites";

  const showSetupBanner =
    !setupBannerDismissed &&
    (!hasSheetConfigured ||
      !hasAnalyticsConfigured ||
      (requireAuth && !isFirebaseAuthConfigured));

  const missingSteps = [];
  if (!hasSheetConfigured) missingSteps.push("Google Sheets (catálogo)");
  if (requireAuth && !isFirebaseAuthConfigured)
    missingSteps.push("Firebase Auth (Gmail)");
  if (!hasAnalyticsConfigured) missingSteps.push("Google Analytics 4 (visitas)");

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100">
      <Navbar
        user={user}
        requireAuth={requireAuth}
        activeView={activeView}
        favoritesCount={userLists.favorites.length}
        onNavigateView={handleNavigateView}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        authLoading={authLoading}
      />

      {/* Setup / Status Banner when any free integration is not yet connected */}
      {showSetupBanner && (
        <div className="border-b border-cyan-500/25 bg-cyan-950/35 px-4 py-2.5 text-xs text-cyan-100 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 shrink-0 text-cyan-300" />
              <span>
                <strong>Modo inicial activo:</strong>{" "}
                {sourceMode === "demo"
                  ? "mostrando catálogo de ejemplo. "
                  : ""}
                Pendiente de conectar en GitHub Variables:{" "}
                <span className="font-medium text-white">
                  {missingSteps.join(" • ")}
                </span>
                .
              </span>
            </div>

            <div className="flex items-center gap-2">
              <a
                href="./plantilla-catalogo.csv"
                download="plantilla-catalogo.csv"
                className="inline-flex items-center gap-1 rounded-md border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-1 font-semibold text-cyan-200 transition hover:bg-cyan-500/25"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" />
                <span>Descargar plantilla CSV</span>
              </a>
              <button
                type="button"
                onClick={() => setSetupBannerDismissed(true)}
                aria-label="Ocultar aviso de configuración"
                className="rounded p-1 text-cyan-300/80 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Non-fatal Catalog or Deep Link Warnings */}
      {(catalogError || deepLinkNotice || authError) && !queuedForLogin && (
        <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200 sm:text-sm">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
              <span>{authError || deepLinkNotice || catalogError}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setAuthError(null);
                setDeepLinkNotice(null);
              }}
              aria-label="Cerrar aviso"
              className="text-amber-300 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Hero Banner */}
      {activeView !== "favorites" && !searchQuery.trim() && (
        <HeroBanner
          featuredVideo={featuredVideo}
          videoCount={videos.length}
          user={user}
          requireAuth={requireAuth}
          authLoading={authLoading}
          onSignIn={handleSignIn}
          onPlayItem={handleSelectVideo}
          onExploreCatalog={() => {
            const el = document.getElementById("catalogo-filtros");
            el?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
        />
      )}

      {/* Main Content */}
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Favorites Header */}
        {activeView === "favorites" && (
          <section
            id="mi-lista"
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-500/30 bg-amber-950/20 p-5"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
                <Bookmark className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-display text-xl font-bold text-white">
                  Mi Lista de Videos
                </h1>
                <p className="text-xs text-slate-300 sm:text-sm">
                  {userLists.favorites.length} guardados •{" "}
                  {userLists.watched.length} marcados como vistos
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleNavigateView("all", "inicio")}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-cyan-400/50 hover:text-white"
            >
              Explorar todo el catálogo
            </button>
          </section>
        )}

        {/* Filter Bar */}
        <section
          id="catalogo-filtros"
          className="space-y-4 rounded-2xl border border-slate-800/90 bg-[#0b1120]/80 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      trackCategoryFilter(cat);
                    }}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? "border-cyan-400/60 bg-cyan-500/20 text-cyan-200"
                        : "border-slate-700/80 bg-slate-900/70 text-slate-300 hover:border-slate-600 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setActiveView("all");
                  setSelectedCategory("Todas");
                  setSelectedLevel("Todos");
                  setProgressFilter("all");
                  setSearchQuery("");
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-slate-500 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Limpiar filtros</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3">
            {/* Level Filters */}
            {levels.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs font-medium text-slate-400">
                  Nivel:
                </span>
                {levels.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSelectedLevel(lvl)}
                    className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition ${
                      selectedLevel === lvl
                        ? "border-rose-500/60 bg-rose-500/20 text-rose-200"
                        : "border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            )}

            {/* Progress Filter */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "all", label: "Todos", icon: Eye },
                { id: "unwatched", label: "Pendientes", icon: Search },
                { id: "watched", label: "Vistos", icon: CheckCircle2 },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = progressFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setProgressFilter(opt.id)}
                    className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-medium transition ${
                      active
                        ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                        : "border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Catalog Body */}
        {catalogLoading && videos.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-800 bg-[#0b1120]/60 py-16 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
            <p className="text-sm text-slate-300">
              Cargando catálogo de videos...
            </p>
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-slate-800 bg-[#0b1120]/60 px-4 py-16 text-center">
            <Search className="h-8 w-8 text-slate-500" />
            <h2 className="font-display text-lg font-bold text-white">
              {activeView === "favorites"
                ? "Tu lista aún está vacía"
                : "No hay videos que coincidan con tu búsqueda"}
            </h2>
            <p className="max-w-md text-xs text-slate-400 sm:text-sm">
              {activeView === "favorites"
                ? "Toca el ícono de marcador en cualquier video para guardarlo aquí."
                : "Prueba con otros términos o limpia los filtros activos."}
            </p>
          </div>
        ) : hasActiveFilters ? (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-white">
                Resultados ({filteredVideos.length})
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredVideos.map((item) => (
                <VideoCard
                  key={item.id}
                  item={item}
                  onSelectItem={handleSelectVideo}
                  isFavorite={favoriteIds.has(item.id)}
                  isWatched={watchedIds.has(item.id)}
                  onToggleFavorite={handleToggleFavorite}
                  className="w-full"
                />
              ))}
            </div>
          </section>
        ) : (
          <div className="space-y-10">
            {categoryRows.map(([categoryName, categoryVideos]) => (
              <CarouselRow
                key={categoryName}
                title={categoryName}
                subtitle={`${categoryVideos.length} ${
                  categoryVideos.length === 1 ? "video gratuito" : "videos gratuitos"
                } en YouTube`}
                items={categoryVideos}
                onSelectItem={handleSelectVideo}
                favoriteIds={favoriteIds}
                watchedIds={watchedIds}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-800/80 bg-[#050810] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-sm font-bold text-[#e50914]">
              RADFLIX FREE
            </span>
            <span>•</span>
            <span>Solo videos gratuitos de YouTube</span>
            {sourceMode === "sheet" && (
              <>
                <span>•</span>
                <span className="text-emerald-400">Conectado a Google Sheets</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={refreshCatalog}
            disabled={catalogLoading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-400/50 hover:text-white disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${catalogLoading ? "animate-spin" : ""}`}
            />
            <span>Actualizar catálogo</span>
          </button>
        </div>
      </footer>

      {/* Video Player Modal */}
      <VideoPlayerModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        isFavorite={Boolean(selectedItem && favoriteIds.has(selectedItem.id))}
        isWatched={Boolean(selectedItem && watchedIds.has(selectedItem.id))}
        onToggleFavorite={handleToggleFavorite}
        onToggleWatched={handleToggleWatched}
        onShareVideo={trackShareVideo}
      />

      {/* Gmail Login Gate Modal */}
      <LoginGateModal
        video={queuedForLogin}
        authLoading={authLoading}
        authError={authError}
        isFirebaseAuthConfigured={isFirebaseAuthConfigured}
        onSignIn={handleSignIn}
        onDemoUnlock={handleDemoUnlock}
        onClose={() => {
          setQueuedForLogin(null);
          setAuthError(null);
          try {
            window.sessionStorage.removeItem(QUEUED_VIDEO_STORAGE_KEY);
          } catch {
            // ignore
          }
        }}
      />
    </div>
  );
}
