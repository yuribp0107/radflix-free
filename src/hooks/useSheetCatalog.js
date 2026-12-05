import { useCallback, useEffect, useState } from "react";
import { SAMPLE_CATALOG_VIDEOS } from "../data/sampleCatalog";
import {
  normalizeSheetCsvUrl,
  parseCatalogFromCsv,
} from "../utils/sheetCatalog";

const SHEET_CACHE_KEY = "radflix_free_sheet_cache_v1";
const FETCH_TIMEOUT_MS = 10000;

function readCachedSheetVideos() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SHEET_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.videos) && parsed.videos.length > 0) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function saveCachedSheetVideos(videos) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      SHEET_CACHE_KEY,
      JSON.stringify({
        videos,
        savedAt: new Date().toISOString(),
      })
    );
  } catch {
    // ignore storage errors
  }
}

export function useSheetCatalog() {
  const rawSheetUrl = (import.meta.env.VITE_SHEET_CSV_URL || "").trim();
  const csvUrl = normalizeSheetCsvUrl(rawSheetUrl);

  const [videos, setVideos] = useState(() =>
    csvUrl ? readCachedSheetVideos()?.videos || [] : SAMPLE_CATALOG_VIDEOS
  );
  const [loading, setLoading] = useState(Boolean(csvUrl));
  const [error, setError] = useState(null);
  const [skippedCount, setSkippedCount] = useState(0);
  const [sourceMode, setSourceMode] = useState(() =>
    csvUrl
      ? readCachedSheetVideos()
        ? "cache"
        : "sheet"
      : "demo"
  );
  const [lastUpdated, setLastUpdated] = useState(
    () => readCachedSheetVideos()?.savedAt || null
  );
  const [refreshNonce, setRefreshNonce] = useState(0);

  const refresh = useCallback(() => {
    setRefreshNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!csvUrl) {
      setVideos(SAMPLE_CATALOG_VIDEOS);
      setLoading(false);
      setError(
        rawSheetUrl
          ? "La URL configurada en VITE_SHEET_CSV_URL no es un enlace HTTPS válido. Mostrando catálogo de ejemplo."
          : null
      );
      setSkippedCount(0);
      setSourceMode("demo");
      return undefined;
    }

    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    setLoading(true);
    setError(null);

    fetch(csvUrl, {
      cache: "no-cache",
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.text();
      })
      .then((csvText) => {
        if (cancelled) return;
        const parsed = parseCatalogFromCsv(csvText);
        if (parsed.videos.length === 0) {
          throw new Error("El Google Sheet no devolvió videos de YouTube publicados.");
        }
        saveCachedSheetVideos(parsed.videos);
        setVideos(parsed.videos);
        setSkippedCount(parsed.skippedCount);
        setSourceMode("sheet");
        setLastUpdated(new Date().toISOString());
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        const cached = readCachedSheetVideos();
        if (cached) {
          setVideos(cached.videos);
          setSourceMode("cache");
          setLastUpdated(cached.savedAt || null);
          setError(
            `No se pudo actualizar el catálogo en vivo (${err?.message || "red"}). Mostrando copia guardada.`
          );
        } else {
          setVideos(SAMPLE_CATALOG_VIDEOS);
          setSourceMode("demo");
          setError(
            `No se pudo cargar el Google Sheet (${err?.message || "red"}). Verifica que esté publicado en la web como CSV.`
          );
        }
        setLoading(false);
      })
      .finally(() => {
        clearTimeout(timeoutId);
      });

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [csvUrl, rawSheetUrl, refreshNonce]);

  return {
    videos,
    loading,
    error,
    skippedCount,
    sourceMode,
    lastUpdated,
    hasSheetConfigured: Boolean(csvUrl),
    refresh,
  };
}
