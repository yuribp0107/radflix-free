const STORAGE_PREFIX = "radflix_free_lists_v1_";

function getStorageKey(scopeKey) {
  return `${STORAGE_PREFIX}${scopeKey || "guest"}`;
}

export function loadUserLists(scopeKey = "guest") {
  if (typeof window === "undefined") {
    return { favorites: [], watched: [] };
  }
  try {
    const raw = window.localStorage.getItem(getStorageKey(scopeKey));
    if (!raw) return { favorites: [], watched: [] };
    const parsed = JSON.parse(raw);
    return {
      favorites: Array.isArray(parsed?.favorites) ? parsed.favorites : [],
      watched: Array.isArray(parsed?.watched) ? parsed.watched : [],
    };
  } catch {
    return { favorites: [], watched: [] };
  }
}

export function saveUserLists(scopeKey = "guest", lists = {}) {
  if (typeof window === "undefined") return;
  try {
    const payload = {
      favorites: Array.isArray(lists.favorites) ? lists.favorites : [],
      watched: Array.isArray(lists.watched) ? lists.watched : [],
    };
    window.localStorage.setItem(getStorageKey(scopeKey), JSON.stringify(payload));
  } catch {
    // ignore quota or strict private browsing storage errors
  }
}

export function toggleIdInList(list, id) {
  if (!id) return Array.isArray(list) ? list : [];
  const current = Array.isArray(list) ? list : [];
  return current.includes(id)
    ? current.filter((item) => item !== id)
    : [id, ...current];
}
