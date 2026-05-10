"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  fetchHealth,
  fetchMovieByTitle,
  fetchMoviesByGenre,
  fetchMoviesByType,
  fetchMoviesList,
  getApiBaseUrl,
} from "@/lib/moviesApi";

const PAGE_SIZE = 12;

const modes = [
  { id: "all", label: "All movies" },
  { id: "genre", label: "By genre" },
  { id: "type", label: "By type" },
  { id: "title", label: "By title" },
];

function MovieCard({ movie }) {
  const title = movie.title ?? "Untitled";
  const year = movie.year != null ? String(movie.year) : "—";
  const genres = Array.isArray(movie.genres) ? movie.genres.join(", ") : "";
  const poster = movie.poster;

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="relative aspect-[2/3] w-full bg-zinc-100 dark:bg-zinc-900">
        {poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={poster}
            alt=""
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-zinc-400">
            No poster
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="font-semibold leading-snug text-zinc-900 dark:text-zinc-50">
          {title}
        </h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">{year}</p>
        {genres ? (
          <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            {genres}
          </p>
        ) : null}
      </div>
    </article>
  );
}

export default function HomePage() {
  const [mode, setMode] = useState("all");
  const [genre, setGenre] = useState("Drama");
  const [movieType, setMovieType] = useState("movie");
  const [titleQuery, setTitleQuery] = useState("The Great Train Robbery");
  const [skip, setSkip] = useState(0);

  const [items, setItems] = useState([]);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [apiOk, setApiOk] = useState(null);

  const baseUrl = getApiBaseUrl();

  useEffect(() => {
    let cancelled = false;

    fetchHealth()
      .then(() => {
        if (!cancelled) setApiOk(true);
      })
      .catch(() => {
        if (!cancelled) setApiOk(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const loadList = useCallback(async () => {
    setLoading(true);
    setError(null);
    setDetail(null);

    try {
      let data;

      if (mode === "all") {
        data = await fetchMoviesList(PAGE_SIZE, skip);
      } else if (mode === "genre") {
        if (!genre.trim()) {
          setItems([]);
          setError("Enter a genre, for example Drama.");
          return;
        }

        data = await fetchMoviesByGenre(genre.trim(), PAGE_SIZE, skip);
      } else if (mode === "type") {
        if (!movieType.trim()) {
          setItems([]);
          setError("Enter a type, for example movie or series.");
          return;
        }

        data = await fetchMoviesByType(movieType.trim(), PAGE_SIZE, skip);
      } else {
        return;
      }

      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      console.log("Movie list error:", e);
      setItems([]);
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  }, [mode, genre, movieType, skip]);

  const loadTitle = useCallback(async () => {
    setLoading(true);
    setError(null);
    setItems([]);

    try {
      if (!titleQuery.trim()) {
        setDetail(null);
        setError("Enter a movie title.");
        return;
      }

      const data = await fetchMovieByTitle(titleQuery.trim());
      setDetail(data);
    } catch (e) {
      console.log("Movie title error:", e);
      setDetail(null);
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  }, [titleQuery]);

  function selectMode(next) {
    setMode(next);
    setSkip(0);
    setError(null);

    if (next === "title") {
      setItems([]);
    } else {
      setDetail(null);
    }
  }

  useEffect(() => {
    if (mode === "title") return;
    void loadList();
  }, [mode, loadList]);

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <main className="mx-auto max-w-6xl px-4 py-10">
        {/* ML LAB ENTRY SECTION */}
        <section className="rounded-3xl border border-zinc-800 bg-zinc-900 p-8 shadow-xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">
            Sunny&apos;s Machine Learning Lab
          </p>

          <h1 className="mt-4 text-4xl font-bold md:text-6xl">
            Python, PyTorch, CUDA, and AI Lessons
          </h1>

          <p className="mt-5 max-w-3xl text-lg leading-8 text-zinc-300">
            This section is where we will learn machine learning step by step.
            We will start by checking the machine setup, CPU, GPU, CUDA, and
            PyTorch. Then we will move into tensors, neural networks, training,
            computer vision, and real AI backend APIs.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
              <h2 className="text-xl font-bold">Step 1</h2>
              <p className="mt-2 text-zinc-400">
                Verify Python, PyTorch, CUDA, and GPU acceleration.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
              <h2 className="text-xl font-bold">Step 2</h2>
              <p className="mt-2 text-zinc-400">
                Learn tensors, matrix math, and GPU-powered operations.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
              <h2 className="text-xl font-bold">Step 3</h2>
              <p className="mt-2 text-zinc-400">
                Build ML APIs that connect FastAPI, PyTorch, and the frontend.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/mlLesson02"
              className="inline-flex rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-500"
            >
              Open ML Lesson 02 Dashboard
            </Link>

            <a
              href="#movies"
              className="inline-flex rounded-xl border border-zinc-700 px-6 py-3 font-semibold text-zinc-200 hover:bg-zinc-800"
            >
              View Movie API Explorer
            </a>

            <Link
              href="/vectorSearch"
              className="inline-flex rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white hover:bg-purple-500"
            >
              Open Vector Search + AI
            </Link>

            <Link
              href="/langchain"
              className="inline-flex rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white hover:bg-purple-500"
            >
              Open LangChain RAG
            </Link>
          </div>
        </section>

        {/* MOVIE EXPLORER SECTION */}
        <section
          id="movies"
          className="mt-10 overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 shadow-xl"
        >
          <header className="border-b border-zinc-800 bg-zinc-950 px-6 py-6">
            <h2 className="text-2xl font-semibold tracking-tight">
              sample_mflix explorer
            </h2>

            <p className="mt-1 text-sm text-zinc-400">
              Frontend for{" "}
              <code className="rounded bg-zinc-900 px-1 text-zinc-200">
                {baseUrl}
              </code>
              {" · "}
              Run backend on port{" "}
              <code className="rounded bg-zinc-900 px-1 text-zinc-200">
                8020
              </code>
            </p>

            <p className="mt-2 text-xs text-zinc-500">
              API health:{" "}
              {apiOk === null && "checking…"}
              {apiOk === true && (
                <span className="text-emerald-400">reachable</span>
              )}
              {apiOk === false && (
                <span className="text-red-400">
                  unreachable — start backend and check CORS
                </span>
              )}
            </p>
          </header>

          <div className="px-6 py-8">
            <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-4">
              {modes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => selectMode(m.id)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    mode === m.id
                      ? "bg-zinc-100 text-zinc-900"
                      : "bg-zinc-800 text-zinc-200 hover:bg-zinc-700"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-4">
              {mode === "genre" && (
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-zinc-300">
                    Genre exact match
                  </span>
                  <input
                    value={genre}
                    onChange={(e) => {
                      setGenre(e.target.value);
                      setSkip(0);
                    }}
                    className="max-w-md rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
                    placeholder="e.g. Drama"
                  />
                </label>
              )}

              {mode === "type" && (
                <label className="flex flex-col gap-1 text-sm">
                  <span className="font-medium text-zinc-300">Type</span>
                  <input
                    value={movieType}
                    onChange={(e) => {
                      setMovieType(e.target.value);
                      setSkip(0);
                    }}
                    className="max-w-md rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
                    placeholder="movie or series"
                  />
                </label>
              )}

              {mode === "title" && (
                <div className="flex flex-wrap items-end gap-3">
                  <label className="flex min-w-[240px] flex-1 flex-col gap-1 text-sm">
                    <span className="font-medium text-zinc-300">Title</span>
                    <input
                      value={titleQuery}
                      onChange={(e) => setTitleQuery(e.target.value)}
                      className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
                      placeholder="Exact title from Atlas"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => loadTitle()}
                    disabled={loading}
                    className="rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 disabled:opacity-50"
                  >
                    Load movie
                  </button>
                </div>
              )}

              {mode !== "title" && (
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <button
                    type="button"
                    disabled={loading || skip < PAGE_SIZE}
                    onClick={() => setSkip((s) => Math.max(0, s - PAGE_SIZE))}
                    className="rounded-lg border border-zinc-700 px-3 py-2 font-medium disabled:opacity-40"
                  >
                    Previous page
                  </button>

                  <span className="text-zinc-400">
                    Skip {skip} · {PAGE_SIZE} per page
                  </span>

                  <button
                    type="button"
                    disabled={loading || items.length < PAGE_SIZE}
                    onClick={() => setSkip((s) => s + PAGE_SIZE)}
                    className="rounded-lg border border-zinc-700 px-3 py-2 font-medium disabled:opacity-40"
                  >
                    Next page
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div
                className="mt-6 rounded-lg border border-red-900 bg-red-950 px-4 py-3 text-sm text-red-200"
                role="alert"
              >
                {error}
              </div>
            )}

            {loading && <p className="mt-6 text-sm text-zinc-500">Loading…</p>}

            {mode === "title" && detail && !loading && (
              <div className="mt-8 grid gap-6 md:grid-cols-[minmax(0,240px)_1fr]">
                <div className="overflow-hidden rounded-xl border border-zinc-800">
                  {detail.poster ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={detail.poster}
                      alt=""
                      className="w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[2/3] items-center justify-center bg-zinc-900 text-sm text-zinc-400">
                      No poster
                    </div>
                  )}
                </div>

                <div>
                  <h2 className="text-xl font-semibold">{detail.title}</h2>
                  <p className="mt-1 text-sm text-zinc-500">
                    {detail.year != null ? detail.year : "—"} ·{" "}
                    {detail.rated ?? "—"} ·{" "}
                    {detail.type ?? detail.movie_type ?? "—"}
                  </p>

                  {detail.plot && (
                    <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                      {detail.plot}
                    </p>
                  )}

                  {detail.fullplot && detail.fullplot !== detail.plot && (
                    <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                      {detail.fullplot}
                    </p>
                  )}

                  {Array.isArray(detail.genres) &&
                    detail.genres.length > 0 && (
                      <p className="mt-4 text-sm">
                        <span className="font-medium">Genres:</span>{" "}
                        {detail.genres.join(", ")}
                      </p>
                    )}
                </div>
              </div>
            )}

            {mode !== "title" && !loading && items.length > 0 && (
              <ul className="mt-8 grid list-none grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {items.map((movie, i) => (
                  <li key={`${movie.title ?? "x"}-${skip}-${i}`}>
                    <MovieCard movie={movie} />
                  </li>
                ))}
              </ul>
            )}

            {mode !== "title" && !loading && !error && items.length === 0 && (
              <p className="mt-8 text-sm text-zinc-500">
                No movies in this view.
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}