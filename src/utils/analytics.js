const GA_ID_REGEX = /^G-[A-Z0-9]{4,}$/i;
const PII_KEYS = new Set(["email", "uid", "name", "displayName", "user_email"]);

let activeMeasurementId = "";

/**
 * Checks whether a string looks like a valid GA4 Measurement ID (G-XXXXXXXXXX).
 */
export function isValidMeasurementId(id) {
  return GA_ID_REGEX.test(String(id || "").trim());
}

/**
 * Returns the configured GA4 Measurement ID if valid, or empty string.
 */
export function getConfiguredMeasurementId() {
  const raw = (import.meta.env?.VITE_GA_MEASUREMENT_ID || "").trim();
  return isValidMeasurementId(raw) ? raw : "";
}

/**
 * Idempotently injects Google Analytics 4 (gtag.js) in browser environments.
 */
export function initAnalytics(
  measurementId = import.meta.env?.VITE_GA_MEASUREMENT_ID
) {
  const cleanId = String(measurementId || "").trim();
  if (!isValidMeasurementId(cleanId)) {
    return false;
  }

  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  if (activeMeasurementId === cleanId && typeof window.gtag === "function") {
    return true;
  }

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }

  const existingScript = document.querySelector(
    `script[data-ga-id="${cleanId}"]`
  );
  if (!existingScript) {
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
      cleanId
    )}`;
    script.setAttribute("data-ga-id", cleanId);
    document.head.appendChild(script);
  }

  window.gtag("js", new Date());
  window.gtag("config", cleanId, { anonymize_ip: true });
  activeMeasurementId = cleanId;
  return true;
}

/**
 * Safely sends a GA4 event without ever forwarding PII fields.
 */
export function trackEvent(eventName, params = {}) {
  if (
    !eventName ||
    typeof window === "undefined" ||
    typeof window.gtag !== "function"
  ) {
    return false;
  }

  const cleanParams = {};
  Object.entries(params || {}).forEach(([key, value]) => {
    if (!PII_KEYS.has(key) && value !== undefined && value !== null) {
      cleanParams[key] = value;
    }
  });

  window.gtag("event", eventName, cleanParams);
  return true;
}

export function trackPageView(pagePath, pageTitle) {
  return trackEvent("page_view", {
    page_path: pagePath,
    page_title: pageTitle,
  });
}

export function trackVideoPlay(video) {
  if (!video) return false;
  return trackEvent("video_play", {
    video_id: video.id,
    youtube_id: video.youtubeId,
    video_title: video.title,
    video_category: video.category || "General",
  });
}

export function trackLoginGateShown(video) {
  return trackEvent("login_gate_shown", {
    video_id: video?.id || "direct",
    video_title: video?.title || "",
  });
}

export function trackLogin() {
  return trackEvent("login", { method: "google" });
}

export function trackSearch(searchTerm) {
  const term = String(searchTerm || "").trim();
  if (!term) return false;
  return trackEvent("search", { search_term: term.slice(0, 100) });
}

export function trackCategoryFilter(category) {
  return trackEvent("filter_category", {
    category: category || "Todas",
  });
}

export function trackShareVideo(video) {
  if (!video) return false;
  return trackEvent("share", {
    method: "copy_link",
    content_type: "video",
    item_id: video.id,
  });
}
