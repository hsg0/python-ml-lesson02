/**
 * FastAPI movie routes (prefix /movies).
 * Base URL: NEXT_PUBLIC_API_BASE_URL or http://127.0.0.1:8020
 */

export function getApiBaseUrl() {
  return (
    process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
    "http://127.0.0.1:8020"
  );
}

async function parseError(res) {
  const text = await res.text();
  try {
    const body = JSON.parse(text);
    if (typeof body.detail === "string") return body.detail;
    if (Array.isArray(body.detail)) return JSON.stringify(body.detail);
    return text || res.statusText;
  } catch {
    return text || res.statusText;
  }
}

export async function apiFetch(path) {
  const url = `${getApiBaseUrl()}${path}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    const detail = await parseError(res);
    throw new Error(`${res.status} ${detail}`);
  }
  return res.json();
}

export function fetchMoviesList(limit, skip) {
  const q = new URLSearchParams({
    limit: String(limit),
    skip: String(skip),
  });
  return apiFetch(`/movies/?${q}`);
}

export function fetchMoviesByGenre(genre, limit, skip) {
  const q = new URLSearchParams({
    limit: String(limit),
    skip: String(skip),
  });
  const path = `/movies/genre/${encodeURIComponent(genre)}?${q}`;
  return apiFetch(path);
}

export function fetchMoviesByType(movieType, limit, skip) {
  const q = new URLSearchParams({
    limit: String(limit),
    skip: String(skip),
  });
  const path = `/movies/type/${encodeURIComponent(movieType)}?${q}`;
  return apiFetch(path);
}

export function fetchMovieByTitle(title) {
  const path = `/movies/${encodeURIComponent(title)}`;
  return apiFetch(path);
}

export async function fetchHealth() {
  return apiFetch("/health");
}
