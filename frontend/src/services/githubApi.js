import axios from "axios";

/**
 * GitHub Analysis API
 *
 * Backend endpoints:
 * GET  /api/github/branches?github_url=<url>
 * POST /api/github/analyze
 * GET  /api/github/analysis/:analysisId
 * GET  /api/github/project/:projectId/analyses
 * DELETE /api/github/analysis/:analysisId
 */

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8000";

const githubApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 120000,
});

/* =========================================================
   AUTH INTERCEPTOR
   ========================================================= */

githubApi.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("access_token") ||
      localStorage.getItem("token") ||
      localStorage.getItem("jwt");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/* =========================================================
   ERROR HELPER
   ========================================================= */

const getErrorMessage = (error) => {
  if (error?.response?.data?.detail) {
    if (Array.isArray(error.response.data.detail)) {
      return error.response.data.detail
        .map((item) => item?.msg || String(item))
        .join(", ");
    }

    return String(error.response.data.detail);
  }

  if (error?.response?.data?.message) {
    return String(error.response.data.message);
  }

  if (error?.message) {
    return error.message;
  }

  return "Something went wrong while connecting to the GitHub API.";
};

/* =========================================================
   GET GITHUB BRANCHES
   ========================================================= */

export const getGithubBranches = async (githubUrl) => {
  if (!githubUrl?.trim()) {
    throw new Error("Please enter a GitHub repository URL.");
  }

  try {
    const response = await githubApi.get(
      "/api/github/branches",
      {
        params: {
          github_url: githubUrl.trim(),
        },
      }
    );

    return {
      success: true,
      branches: Array.isArray(response.data?.branches)
        ? response.data.branches
        : [],
      data: response.data,
    };
  } catch (error) {
    const message = getErrorMessage(error);

    const normalizedError = new Error(message);

    normalizedError.status =
      error?.response?.status;

    normalizedError.response =
      error?.response;

    throw normalizedError;
  }
};

/* =========================================================
   ANALYZE GITHUB REPOSITORY
   ========================================================= */

export const analyzeGithubRepository = async ({
  projectId,
  githubUrl,
  branch = null,
}) => {
  if (!projectId) {
    throw new Error("Project ID is required.");
  }

  if (!githubUrl?.trim()) {
    throw new Error(
      "Please enter a GitHub repository URL."
    );
  }

  const payload = {
    project_id: Number(projectId),
    github_url: githubUrl.trim(),
  };

  if (branch?.trim()) {
    payload.branch = branch.trim();
  }

  try {
    const response = await githubApi.post(
      "/api/github/analyze",
      payload
    );

    return response.data;
  } catch (error) {
    const message = getErrorMessage(error);

    const normalizedError = new Error(message);

    normalizedError.status =
      error?.response?.status;

    normalizedError.response =
      error?.response;

    throw normalizedError;
  }
};

/* =========================================================
   GET SINGLE ANALYSIS
   ========================================================= */

export const getGithubAnalysis = async (
  analysisId
) => {
  if (!analysisId) {
    throw new Error(
      "Analysis ID is required."
    );
  }

  try {
    const response = await githubApi.get(
      `/api/github/analysis/${analysisId}`
    );

    return response.data;
  } catch (error) {
    const message = getErrorMessage(error);

    const normalizedError = new Error(message);

    normalizedError.status =
      error?.response?.status;

    normalizedError.response =
      error?.response;

    throw normalizedError;
  }
};

/* =========================================================
   GET PROJECT ANALYSES
   ========================================================= */

export const getProjectGithubAnalyses = async (
  projectId
) => {
  if (!projectId) {
    throw new Error(
      "Project ID is required."
    );
  }

  try {
    const response = await githubApi.get(
      `/api/github/project/${projectId}/analyses`
    );

    return response.data;
  } catch (error) {
    const message = getErrorMessage(error);

    const normalizedError = new Error(message);

    normalizedError.status =
      error?.response?.status;

    normalizedError.response =
      error?.response;

    throw normalizedError;
  }
};

/* =========================================================
   DELETE ANALYSIS
   ========================================================= */

export const deleteGithubAnalysis = async (
  analysisId
) => {
  if (!analysisId) {
    throw new Error(
      "Analysis ID is required."
    );
  }

  try {
    const response = await githubApi.delete(
      `/api/github/analysis/${analysisId}`
    );

    return response.data;
  } catch (error) {
    const message = getErrorMessage(error);

    const normalizedError = new Error(message);

    normalizedError.status =
      error?.response?.status;

    normalizedError.response =
      error?.response;

    throw normalizedError;
  }
};

/* =========================================================
   DEFAULT EXPORT
   ========================================================= */

export default githubApi;