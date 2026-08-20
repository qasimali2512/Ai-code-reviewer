import axios from "axios";


const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8000";


const cleanerApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
});


const getErrorMessage = (error) => {

  const detail =
    error?.response?.data?.detail;

  if (Array.isArray(detail)) {

    return detail
      .map(
        (item) =>
          item?.msg ||
          String(item)
      )
      .join(", ");
  }

  if (detail) {
    return String(detail);
  }

  if (error?.response?.data?.message) {
    return String(
      error.response.data.message
    );
  }

  if (error?.message) {
    return error.message;
  }

  return (
    "Something went wrong while cleaning the code."
  );
};


const getBlobErrorMessage = async (
  error,
  fallback
) => {

  if (
    error?.response?.data instanceof Blob
  ) {

    try {

      const text =
        await error.response.data.text();

      if (!text) {
        return fallback;
      }

      try {

        const data =
          JSON.parse(text);

        return (
          data?.detail ||
          data?.message ||
          fallback
        );

      } catch {

        return text || fallback;
      }

    } catch {

      return fallback;
    }
  }

  return getErrorMessage(error);
};


// =========================================================
// CLEAN TEXT
// =========================================================

export const cleanText = async (
  code,
  language = "python"
) => {

  if (!code?.trim()) {

    throw new Error(
      "Please enter some code first."
    );
  }

  try {

    const response =
      await cleanerApi.post(
        "/api/clean/text",
        {
          code,
          language,
        },
        {
          params: {
            _t: Date.now(),
          },
          headers: {
            "Cache-Control":
              "no-cache",
            Pragma:
              "no-cache",
          },
        }
      );

    return response.data;

  } catch (error) {

    throw new Error(
      getErrorMessage(error)
    );
  }
};


// =========================================================
// CLEAN FILE
// =========================================================

export const cleanFile = async (
  file
) => {

  if (!file) {

    throw new Error(
      "Please select a source file."
    );
  }

  const formData =
    new FormData();

  formData.append(
    "file",
    file
  );

  try {

    const response =
      await cleanerApi.post(
        "/api/clean/file",
        formData,
        {
          params: {
            _t: Date.now(),
          },
          headers: {
            "Content-Type":
              "multipart/form-data",
            "Cache-Control":
              "no-cache",
          },
        }
      );

    return response.data;

  } catch (error) {

    throw new Error(
      getErrorMessage(error)
    );
  }
};


// =========================================================
// CLEAN ZIP
// =========================================================

export const downloadCleanedZip =
  async (file) => {

    if (!file) {

      throw new Error(
        "Please select a ZIP project."
      );
    }

    const formData =
      new FormData();

    formData.append(
      "file",
      file
    );

    try {

      const response =
        await cleanerApi.post(
          "/api/clean/zip",
          formData,
          {
            params: {
              _t: Date.now(),
            },
            headers: {
              "Content-Type":
                "multipart/form-data",
              "Cache-Control":
                "no-cache",
              Pragma:
                "no-cache",
            },
            responseType:
              "blob",
          }
        );

      return response.data;

    } catch (error) {

      throw new Error(
        await getBlobErrorMessage(
          error,
          "ZIP cleaning failed."
        )
      );
    }
  };


// =========================================================
// CLEAN GITHUB
// =========================================================

export const downloadCleanedGithub =
  async (
    githubUrl,
    branch = ""
  ) => {

    if (!githubUrl?.trim()) {

      throw new Error(
        "Please enter a GitHub repository URL."
      );
    }

    const formData =
      new FormData();

    formData.append(
      "github_url",
      githubUrl.trim()
    );

    if (branch?.trim()) {

      formData.append(
        "branch",
        branch.trim()
      );
    }

    try {

      const response =
        await cleanerApi.post(
          "/api/clean/github",
          formData,
          {
            params: {
              _t: Date.now(),
            },
            headers: {
              "Content-Type":
                "multipart/form-data",
              "Cache-Control":
                "no-cache",
              Pragma:
                "no-cache",
            },
            responseType:
              "blob",
          }
        );

      return response.data;

    } catch (error) {

      throw new Error(
        await getBlobErrorMessage(
          error,
          "GitHub cleaning failed."
        )
      );
    }
  };


// =========================================================
// GITHUB BRANCHES
// =========================================================

export const getCleanerGithubBranches =
  async (
    githubUrl
  ) => {

    if (!githubUrl?.trim()) {

      throw new Error(
        "Please enter a GitHub repository URL."
      );
    }

    try {

      const response =
        await cleanerApi.get(
          "/api/clean/github/branches",
          {
            params: {
              github_url:
                githubUrl.trim(),
              _t: Date.now(),
            },
            headers: {
              "Cache-Control":
                "no-cache",
              Pragma:
                "no-cache",
            },
          }
        );

      return response.data;

    } catch (error) {

      throw new Error(
        getErrorMessage(error)
      );
    }
  };


// =========================================================
// DOWNLOAD BLOB
// =========================================================

export const downloadBlob = (
  blob,
  filename = "download"
) => {

  if (!blob) {

    throw new Error(
      "No file was returned by the server."
    );
  }

  const url =
    window.URL.createObjectURL(
      blob
    );

  const anchor =
    document.createElement(
      "a"
    );

  anchor.href = url;

  anchor.download =
    filename;

  anchor.style.display =
    "none";

  document.body.appendChild(
    anchor
  );

  anchor.click();

  window.setTimeout(() => {

    anchor.remove();

    window.URL.revokeObjectURL(
      url
    );

  }, 1500);
};


export default cleanerApi;