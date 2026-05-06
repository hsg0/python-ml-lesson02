// FRONTEND/ml-lesson02/src/lib/mlApi.js

import { apiClient } from "./apiClient";

export function fetchMLStatus() {
  return apiClient("/api/ml/status");
}

export function runMLGpuTest() {
  return apiClient("/api/ml/gpu-test");
}