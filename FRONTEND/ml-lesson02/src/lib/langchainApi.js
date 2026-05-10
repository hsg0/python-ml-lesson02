// FRONTEND/ml-lesson02/src/lib/langchainApi.js

import { apiClient } from "./apiClient";

export function recommendMoviesWithLangChain(query, limit = 5) {
  console.log("Calling LangChain recommendation API:", { query, limit });

  const params = new URLSearchParams({
    query,
    limit: String(limit),
  });

  return apiClient(`/api/langchain/recommend?${params.toString()}`);
}
