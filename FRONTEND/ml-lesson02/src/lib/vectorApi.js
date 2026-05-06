// FRONTEND/ml-lesson02/src/lib/vectorApi.js

import { apiClient } from "./apiClient";

export function fetchVectorStatus() {
  console.log("Calling vector status API...");
  return apiClient("/api/vector/status");
}

export function fetchVectorIndexes() {
  console.log("Calling vector indexes API...");
  return apiClient("/api/vector/indexes");
}

export function searchVectorMovies(query, limit = 5) {
  console.log("Calling vector movie search API:", { query, limit });

  const params = new URLSearchParams({
    query,
    limit: String(limit),
  });

  return apiClient(`/api/vector/search?${params.toString()}`);
}

export function recommendVectorMovies(query, limit = 5) {
  console.log("Calling AI movie recommendation API:", { query, limit });

  const params = new URLSearchParams({
    query,
    limit: String(limit),
  });

  return apiClient(`/api/vector/recommend?${params.toString()}`);
}
