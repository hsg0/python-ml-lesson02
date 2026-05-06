// FRONTEND/ml-lesson02/src/app/mlLesson02/page.jsx

"use client";

import Link from "next/link";
import { useState } from "react";
import { fetchMLStatus, runMLGpuTest } from "@/lib/mlApi";

export default function MLLesson02Page() {
  const [status, setStatus] = useState(null);
  const [gpuTest, setGpuTest] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleCheckStatus() {
    try {
      console.log("Checking ML backend status...");
      setLoading(true);
      setErrorMessage("");

      const data = await fetchMLStatus();
      console.log("ML status response:", data);

      setStatus(data);
    } catch (error) {
      console.log("ML status error:", error);
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRunGpuTest() {
    try {
      console.log("Running GPU test...");
      setLoading(true);
      setErrorMessage("");

      const data = await runMLGpuTest();
      console.log("GPU test response:", data);

      setGpuTest(data);
    } catch (error) {
      console.log("GPU test error:", error);
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-10 text-white">
      <section className="mx-auto max-w-5xl">
        <Link href="/" className="text-sm text-emerald-400 hover:text-emerald-300">
          ← Back to ML Home
        </Link>

        <div className="mt-6 rounded-3xl border border-zinc-800 bg-zinc-900 p-8 shadow-xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">
            ML Lesson 02
          </p>

          <h1 className="mt-4 text-4xl font-bold">
            CPU, GPU, CUDA, and PyTorch Check
          </h1>

          <p className="mt-4 max-w-3xl text-zinc-300">
            This page connects the Next.js frontend to the FastAPI backend.
            The backend uses PyTorch to check whether your Legion RTX GPU is
            available for machine learning.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <button
              onClick={handleCheckStatus}
              className="rounded-xl bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500"
            >
              Check CPU / GPU Info
            </button>

            <button
              onClick={handleRunGpuTest}
              className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold hover:bg-emerald-500"
            >
              Run GPU Matrix Test
            </button>
          </div>

          {loading && <p className="mt-6 text-yellow-400">Loading...</p>}

          {errorMessage && (
            <div className="mt-6 rounded-xl border border-red-800 bg-red-950 p-4 text-red-300">
              {errorMessage}
            </div>
          )}

          {status && (
            <div className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
              <h2 className="text-2xl font-bold">Machine / PyTorch Status</h2>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <InfoCard label="Success" value={String(status.success)} />
                <InfoCard label="Message" value={status.message} />
                <InfoCard label="PyTorch Version" value={status.data.torchVersion} />
                <InfoCard label="CUDA Available" value={String(status.data.cudaAvailable)} />
                <InfoCard label="PyTorch CUDA Version" value={status.data.torchCudaVersion} />
                <InfoCard label="Device" value={status.data.device} />
                <InfoCard label="GPU Name" value={status.data.gpuName || "No GPU detected"} />
                <InfoCard label="GPU Count" value={String(status.data.gpuCount)} />
              </div>
            </div>
          )}

          {gpuTest && (
            <div className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
              <h2 className="text-2xl font-bold">GPU Matrix Test Result</h2>

              <p className="mt-4 text-zinc-300">
                Tensor device:{" "}
                <span className="font-semibold text-emerald-400">
                  {gpuTest.data.device}
                </span>
              </p>

              <pre className="mt-4 overflow-x-auto rounded-xl bg-black p-4 text-sm text-green-400">
                {JSON.stringify(gpuTest.data.result, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function InfoCard({ label, value }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
      <p className="text-sm text-zinc-500">{label}</p>
      <p className="mt-1 break-words font-semibold text-zinc-100">{value}</p>
    </div>
  );
}