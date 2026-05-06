// FRONTEND/ml-lesson02/src/lib/apiClient.js

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ||
  "http://127.0.0.1:8020";

async function parseErrorResponse(response) {
  const text = await response.text();

  try {
    const body = JSON.parse(text);

    if (typeof body.detail === "string") return body.detail;
    if (Array.isArray(body.detail)) return JSON.stringify(body.detail);
    if (body.message) return body.message;

    return JSON.stringify(body);
  } catch {
    return text || response.statusText;
  }
}

export async function apiClient(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;

  console.log("API Request:", {
    url,
    method: options.method || "GET",
  });

  const response = await fetch(url, {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    cache: options.cache || "no-store",
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    const errorMessage = await parseErrorResponse(response);

    console.log("API Error:", {
      status: response.status,
      errorMessage,
    });

    throw new Error(errorMessage || `Request failed with ${response.status}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}