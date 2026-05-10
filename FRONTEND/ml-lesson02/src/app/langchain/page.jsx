"use client";

import Link from "next/link";
import { useState } from "react";
import { recommendMoviesWithLangChain } from "@/lib/langchainApi";

export default function LangChainPage() {
  const [query, setQuery] = useState("space adventure");
  const [limit, setLimit] = useState(5);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleLangChainRecommend(event) {
    event.preventDefault();

    try {
      console.log("Starting LangChain frontend request:", { query, limit });

      setLoading(true);
      setErrorMessage("");
      setResult(null);

      const data = await recommendMoviesWithLangChain(query, limit);

      console.log("LangChain response:", data);

      setResult(data);
    } catch (error) {
      console.log("LangChain frontend error:", error);
      setErrorMessage(error.message || "LangChain request failed");
    } finally {
      setLoading(false);
    }
  }

  const movies = result?.data?.search?.results || [];
  const learningNotes = result?.data?.learningNotes;

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-10 text-white">
      <section className="mx-auto max-w-6xl">
        <Link href="/" className="text-sm text-emerald-400 hover:text-emerald-300">
          ← Back to Home
        </Link>

        <div className="mt-6 rounded-3xl border border-zinc-800 bg-zinc-900 p-8 shadow-xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-purple-400">
            LangChain RAG Section
          </p>

          <h1 className="mt-4 text-4xl font-bold">
            Movie Recommendations with LangChain
          </h1>

          <p className="mt-4 max-w-3xl text-zinc-300">
            This page uses the same MongoDB Vector Search retrieval as the manual
            RAG page, but the LLM step is organized with LangChain:
            prompt → model → parser.
          </p>

          <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
            <h2 className="text-xl font-bold">What LangChain is doing here</h2>

            <div className="mt-4 grid gap-3 text-sm text-zinc-300 md:grid-cols-3">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                <p className="font-semibold text-white">1. Prompt</p>
                <p className="mt-2 text-zinc-400">
                  ChatPromptTemplate creates the system and human messages.
                </p>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                <p className="font-semibold text-white">2. Model</p>
                <p className="mt-2 text-zinc-400">
                  ChatOpenAI sends the prompt to the OpenAI model.
                </p>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                <p className="font-semibold text-white">3. Parser</p>
                <p className="mt-2 text-zinc-400">
                  StrOutputParser converts the model response into plain text.
                </p>
              </div>
            </div>

            <pre className="mt-4 overflow-x-auto rounded-xl bg-black p-4 text-sm text-emerald-400">
{`chain = prompt | model | parser`}
            </pre>
          </div>

          <form
            onSubmit={handleLangChainRecommend}
            className="mt-8 flex flex-col gap-4 md:flex-row"
          >
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-purple-500"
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
              disabled={loading}
              className="rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white hover:bg-purple-500 disabled:opacity-50"
            >
              {loading ? "Running LangChain..." : "Run LangChain RAG"}
            </button>
          </form>

          {errorMessage && (
            <div className="mt-6 rounded-xl border border-red-800 bg-red-950 p-4 text-red-300">
              {errorMessage}
            </div>
          )}

          {result?.data?.aiExplanation && (
            <div className="mt-8 rounded-2xl border border-purple-800 bg-purple-950/40 p-6">
              <h2 className="text-2xl font-bold">LangChain AI Explanation</h2>

              <div className="mt-4 whitespace-pre-wrap leading-7 text-zinc-200">
                {result.data.aiExplanation}
              </div>
            </div>
          )}

          {learningNotes && (
            <div className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
              <h2 className="text-2xl font-bold">Learning Notes</h2>

              <div className="mt-4 grid gap-3 text-sm text-zinc-300 md:grid-cols-2">
                {Object.entries(learningNotes).map(([key, value]) => (
                  <div
                    key={key}
                    className="rounded-xl border border-zinc-800 bg-zinc-900 p-4"
                  >
                    <p className="font-semibold text-purple-300">{key}</p>
                    <p className="mt-2 text-zinc-300">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {movies.length > 0 && (
            <div className="mt-8">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
                <p className="text-sm text-zinc-400">Query</p>
                <p className="mt-1 font-semibold text-white">
                  {result.data.query}
                </p>

                <div className="mt-4 grid gap-3 text-sm text-zinc-300 md:grid-cols-3">
                  <p>Method: {result.data.method}</p>
                  <p>Model: {result.data.model}</p>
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

                        <p className="mt-2 text-sm text-purple-400">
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
