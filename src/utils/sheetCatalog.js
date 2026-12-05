import { parseYouTubeUrl } from "./youtube";

const FALSE_VALUES = new Set(["no", "false", "0", "borrador", "oculto", "off", "inactivo"]);
const TRUE_VALUES = new Set(["si", "sí", "yes", "true", "1", "x", "on", "destacado"]);

function normalizeHeaderKey(header) {
  return String(header || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\s-]+/g, "_");
}

function isFalseFlag(value) {
  const normalized = String(value ?? "").trim().toLowerCase();
  return normalized !== "" && FALSE_VALUES.has(normalized);
}

function isTrueFlag(value) {
  const normalized = String(value ?? "").trim().toLowerCase();
  return TRUE_VALUES.has(normalized);
}

/**
 * Normalizes a Google Sheets URL (pubhtml, edit, share, or CSV export)
 * into a direct HTTPS CSV download endpoint.
 */
export function normalizeSheetCsvUrl(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed || !trimmed.startsWith("https://")) {
    return "";
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return "";
  }

  const host = parsed.hostname.toLowerCase();
  if (host !== "docs.google.com") {
    return trimmed;
  }

  // Already a CSV export / published CSV / gviz CSV URL
  const outputParam = parsed.searchParams.get("output");
  const formatParam = parsed.searchParams.get("format");
  const tqxParam = parsed.searchParams.get("tqx");
  if (
    outputParam === "csv" ||
    formatParam === "csv" ||
    (tqxParam && tqxParam.includes("out:csv"))
  ) {
    return parsed.toString();
  }

  // Published sheet: /spreadsheets/d/e/<PUB_ID>/pubhtml -> /pub?output=csv
  const pubMatch = parsed.pathname.match(
    /^\/spreadsheets\/d\/e\/([a-zA-Z0-9_-]+)(?:\/pubhtml|\/pub)?/
  );
  if (pubMatch) {
    const out = new URL(
      `https://docs.google.com/spreadsheets/d/e/${pubMatch[1]}/pub`
    );
    const gid = parsed.searchParams.get("gid");
    if (gid) out.searchParams.set("gid", gid);
    if (parsed.searchParams.get("single")) {
      out.searchParams.set("single", parsed.searchParams.get("single"));
    }
    out.searchParams.set("output", "csv");
    return out.toString();
  }

  // Standard sheet: /spreadsheets/d/<SHEET_ID>/edit#gid=<GID>
  const sheetMatch = parsed.pathname.match(
    /^\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/
  );
  if (sheetMatch) {
    const out = new URL(
      `https://docs.google.com/spreadsheets/d/${sheetMatch[1]}/export`
    );
    out.searchParams.set("format", "csv");
    let gid = parsed.searchParams.get("gid");
    if (!gid && parsed.hash) {
      const hashMatch = parsed.hash.match(/gid=(\d+)/);
      if (hashMatch) gid = hashMatch[1];
    }
    if (gid) {
      out.searchParams.set("gid", gid);
    }
    return out.toString();
  }

  return trimmed;
}

/**
 * RFC 4180 CSV parser supporting UTF-8 BOM, quoted multiline values,
 * escaped quotes (""), and CRLF/LF line endings.
 */
export function parseCsv(text) {
  const input = String(text || "").replace(/^\uFEFF/, "");
  if (!input.trim()) return [];

  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];

    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\r") {
      if (input[i + 1] === "\n") {
        i += 1;
      }
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }

  return rows.filter((r) => r.some((value) => String(value).trim() !== ""));
}

const FIELD_ALIASES = {
  title: ["titulo", "title", "nombre"],
  url: ["url_youtube", "youtube", "youtube_url", "url", "enlace", "link", "video"],
  category: ["categoria", "category", "tema"],
  level: ["nivel", "level"],
  duration: ["duracion", "duration"],
  description: ["descripcion", "description", "resumen"],
  featured: ["destacado", "featured"],
  published: ["publicado", "published", "activo"],
  thumbnail: ["miniatura", "thumbnail", "imagen", "portada"],
  id: ["id", "slug"],
};

function resolveColumnMap(headers) {
  const normalizedHeaders = headers.map(normalizeHeaderKey);
  const map = {};
  Object.entries(FIELD_ALIASES).forEach(([field, aliases]) => {
    const idx = normalizedHeaders.findIndex((h) => aliases.includes(h));
    if (idx !== -1) {
      map[field] = idx;
    }
  });
  return map;
}

/**
 * Parses a Google Sheets CSV catalog into normalized YouTube-only RadFlix videos.
 */
export function parseCatalogFromCsv(csvText) {
  const rows = parseCsv(csvText);
  if (rows.length < 2) {
    return { videos: [], skippedCount: 0 };
  }

  const colMap = resolveColumnMap(rows[0]);
  const videos = [];
  const usedIds = new Map();
  let skippedCount = 0;

  for (let i = 1; i < rows.length; i += 1) {
    const cols = rows[i];
    const readCol = (field) => {
      const idx = colMap[field];
      return idx !== undefined ? String(cols[idx] ?? "").trim() : "";
    };

    const publishedRaw = readCol("published");
    if (publishedRaw && isFalseFlag(publishedRaw)) {
      continue;
    }

    const rawUrl = readCol("url");
    const parsedYt = parseYouTubeUrl(rawUrl);
    if (!parsedYt.valid) {
      skippedCount += 1;
      continue;
    }

    const title = readCol("title");
    if (!title) {
      skippedCount += 1;
      continue;
    }

    const customThumb = readCol("thumbnail");
    const thumbnailUrl = customThumb.startsWith("https://")
      ? customThumb
      : parsedYt.thumbnailUrl;

    const baseId = readCol("id") || parsedYt.youtubeId;
    const count = (usedIds.get(baseId) || 0) + 1;
    usedIds.set(baseId, count);
    const id = count === 1 ? baseId : `${baseId}-${count}`;

    videos.push({
      id,
      youtubeId: parsedYt.youtubeId,
      title,
      watchUrl: parsedYt.watchUrl,
      embedUrl: parsedYt.embedUrl,
      thumbnailUrl,
      category: readCol("category") || "General",
      level: readCol("level"),
      duration: readCol("duration"),
      description: readCol("description"),
      featured: isTrueFlag(readCol("featured")),
      published: true,
    });
  }

  return { videos, skippedCount };
}
