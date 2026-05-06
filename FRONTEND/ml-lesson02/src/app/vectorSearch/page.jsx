"use client";

import Link from "next/link";
import { useState } from "react";
import {
  searchVectorMovies,
  recommendVectorMovies,
} from "@/lib/vectorApi";

export default function VectorSearchPage() {
  const [query, setQuery] = useState("space adventure");
  const [limit, setLimit] = useState(5);

  const [searchResults, setSearchResults] = useState(null);
  const [recommendation, setRecommendation] = useState(null);

  const [loadingSearch, setLoadingSearch] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSearch(event) {
    event.preventDefault();

    try {
      console.log("Starting frontend vector search:", { query, limit });

      setLoadingSearch(true);
      setErrorMessage("");
      setSearchResults(null);
      setRecommendation(null);

      const data = await searchVectorMovies(query, limit);

      console.log("Vector search response:", data);

      setSearchResults(data);
    } catch (error) {
      console.log("Vector search frontend error:", error);
      setErrorMessage(error.message || "Vector search failed");
    } finally {
      setLoadingSearch(false);
    }
  }

  async function handleAIRecommendation() {
    try {
      console.log("Starting AI recommendation:", { query, limit });

      setLoadingAI(true);
      setErrorMessage("");
      setRecommendation(null);

      const data = await recommendVectorMovies(query, limit);

      console.log("AI recommendation response:", data);

      setRecommendation(data);
      setSearchResults({
        success: true,
        message: "Vector search completed",
        data: data.data.search,
      });
    } catch (error) {
      console.log("AI recommendation frontend error:", error);
      setErrorMessage(error.message || "AI recommendation failed");
    } finally {
      setLoadingAI(false);
    }
  }

  const movies =
    recommendation?.data?.search?.results ||
    searchResults?.data?.results ||
    [];

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-10 text-white">
      <section className="mx-auto max-w-6xl">
        <Link href="/" className="text-sm text-emerald-400 hover:text-emerald-300">
          ← Back to ML Home
        </Link>

        <div className="mt-6 rounded-3xl border border-zinc-800 bg-zinc-900 p-8 shadow-xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">
            MongoDB Vector Search + OpenAI RAG
          </p>

          <h1 className="mt-4 text-4xl font-bold">
            Semantic Movie Search
          </h1>

          <p className="mt-4 max-w-3xl text-zinc-300">
            Search by meaning. Your query is embedded with Voyage AI, MongoDB
            Vector Search finds similar movies, and OpenAI explains the results.
          </p>

          <form onSubmit={handleSearch} className="mt-8 flex flex-col gap-4 md:flex-row">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-emerald-500"
              placeholder="Try: space adventure, gangster crime drama, romantic comedy"
            />

            <select
              value={limit}
              onChange={(event) => setLimit(Number(event.target.value))}
              className="rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white"
            >
              <option value={3}>3 results</option>
              <option value={5}>5 results</option>
              <option value={10}>10 results</option>
            </select>

            <button
              type="submit"
              disabled={loadingSearch || loadingAI}
              className="rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              {loadingSearch ? "Searching..." : "Search"}
            </button>

            <button
              type="button"
              onClick={handleAIRecommendation}
              disabled={loadingSearch || loadingAI}
              className="rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white hover:bg-purple-500 disabled:opacity-50"
            >
              {loadingAI ? "Thinking..." : "Ask AI"}
            </button>
          </form>

          {errorMessage && (
            <div className="mt-6 rounded-xl border border-red-800 bg-red-950 p-4 text-red-300">
              {errorMessage}
            </div>
          )}

          {recommendation?.data?.aiExplanation && (
            <div className="mt-8 rounded-2xl border border-purple-800 bg-purple-950/40 p-6">
              <h2 className="text-2xl font-bold">AI Recommendation</h2>

              <div className="mt-4 whitespace-pre-wrap leading-7 text-zinc-200">
                {recommendation.data.aiExplanation}
              </div>
            </div>
          )}

          {(searchResults || recommendation) && (
            <div className="mt-8">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
                <p className="text-sm text-zinc-400">Query</p>
                <p className="mt-1 font-semibold text-white">
                  {query}
                </p>

                <div className="mt-4 grid gap-3 text-sm text-zinc-300 md:grid-cols-3">
                  <p>
                    Index:{" "}
                    {recommendation?.data?.search?.index ||
                      searchResults?.data?.index}
                  </p>
                  <p>
                    Path:{" "}
                    {recommendation?.data?.search?.path ||
                      searchResults?.data?.path}
                  </p>
                  <p>Results: {movies.length}</p>
                </div>
              </div>

              <ul className="mt-6 grid list-none gap-5 md:grid-cols-2">
                {movies.map((movie, index) => (
                  <li
                    key={`${movie.title}-${movie.year}-${index}`}
                    className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950"
                  >
                    <div className="grid gap-4 p-5 sm:grid-cols-[120px_1fr]">
                      <div className="overflow-hidden rounded-xl bg-zinc-900">
                        {movie.poster ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={movie.poster}
                            alt=""
                            className="h-full min-h-[170px] w-full object-cover"
                          />
                        ) : (
                          <div className="flex min-h-[170px] items-center justify-center text-sm text-zinc-500">
                            No poster
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-xl font-bold">{movie.title}</h2>
                          {movie.year && (
                            <span className="text-sm text-zinc-500">
                              {movie.year}
                            </span>
                          )}
                        </div>

                        <p className="mt-2 text-sm text-emerald-400">
                          Score: {movie.score?.toFixed?.(4) ?? movie.score}
                        </p>

                        {Array.isArray(movie.genres) && (
                          <p className="mt-2 text-sm text-zinc-400">
                            {movie.genres.join(", ")}
                          </p>
                        )}

                        <p className="mt-3 line-clamp-5 text-sm leading-6 text-zinc-300">
                          {movie.plot || movie.fullplot || "No plot available."}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
