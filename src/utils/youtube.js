const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{6,20}$/;
const BARE_YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Extracts a YouTube video ID from standard HTTPS YouTube URLs
 * (watch, youtu.be, shorts, live, embed, v, youtube-nocookie)
 * or a bare 11-character YouTube ID.
 * Rejects non-HTTPS URLs and non-YouTube domains.
 */
export function extractYouTubeId(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) return null;

  if (BARE_YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  if (!trimmed.startsWith("https://")) {
    return null;
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

  if (host === "youtu.be") {
    const id = parsed.pathname.split("/").filter(Boolean)[0];
    return id && YOUTUBE_ID_REGEX.test(id) ? id : null;
  }

  if (
    host === "youtube.com" ||
    host === "m.youtube.com" ||
    host === "youtube-nocookie.com"
  ) {
    if (parsed.pathname === "/watch") {
      const id = parsed.searchParams.get("v");
      return id && YOUTUBE_ID_REGEX.test(id) ? id : null;
    }

    const parts = parsed.pathname.split("/").filter(Boolean);
    if (
      parts.length >= 2 &&
      ["embed", "shorts", "live", "v"].includes(parts[0])
    ) {
      const id = parts[1];
      return id && YOUTUBE_ID_REGEX.test(id) ? id : null;
    }
  }

  return null;
}

/**
 * Parses a YouTube URL into normalized privacy-enhanced embed and thumbnail metadata.
 */
export function parseYouTubeUrl(rawUrl) {
  const youtubeId = extractYouTubeId(rawUrl);
  if (!youtubeId) {
    return {
      valid: false,
      error: "Solo se admiten enlaces HTTPS válidos de YouTube.",
    };
  }

  return {
    valid: true,
    youtubeId,
    watchUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&modestbranding=1&autoplay=1`,
    thumbnailUrl: `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
  };
}
