import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useNavigate,
  useParams,
} from "react-router-dom";

import Sidebar from "../../components/Sidebar/Sidebar";
import "./Refactoring.css";

const API_BASE =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000";

/* ========================================================
   ICONS
======================================================== */

function Icon({ name, size = 18 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  if (name === "sparkles") {
    return (
      <svg {...common}>
        <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
      </svg>
    );
  }

  if (name === "refresh") {
    return (
      <svg {...common}>
        <path d="M21.5 2v6h-6" />
        <path d="M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
      </svg>
    );
  }

  if (name === "download") {
    return (
      <svg {...common}>
        <path d="M12 3v12" />
        <path d="m7 10 5 5 5-5" />
        <path d="M5 21h14" />
      </svg>
    );
  }

  if (name === "check") {
    return (
      <svg {...common}>
        <path d="m5 12 4 4L19 6" />
      </svg>
    );
  }

  if (name === "arrow") {
    return (
      <svg {...common}>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </svg>
    );
  }

  if (name === "alert") {
    return (
      <svg {...common}>
        <path d="M10.3 4.1 2.5 18a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 4.1a2 2 0 0 0-3.4 0Z" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
      </svg>
    );
  }

  if (name === "close") {
    return (
      <svg {...common}>
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </svg>
    );
  }

  if (name === "clock") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    );
  }

  if (name === "empty") {
    return (
      <svg {...common}>
        <rect x="6" y="6" width="12" height="12" rx="2" />
        <path d="M9 9h6v6H9z" />
      </svg>
    );
  }

  return null;
}


/* ========================================================
   HELPERS
======================================================== */

function splitIntoPoints(text) {
  if (!text) {
    return [];
  }

  return text
    .split(/\n+|(?<=[.!?])\s+(?=[A-Z])/)
    .map((line) => line.trim())
    .filter(
      (line) => line.length > 3
    )
    .slice(0, 6);
}

function severityClass(severity) {
  const value = String(
    severity || ""
  ).toLowerCase();

  if (value === "critical" || value === "high") {
    return "high";
  }

  if (value === "medium") {
    return "medium";
  }

  return "low";
}

function buildParams(fields) {
  const params = new URLSearchParams();

  Object.entries(fields).forEach(
    ([key, value]) => {
      if (
        value !== null &&
        value !== undefined &&
        value !== ""
      ) {
        params.set(key, value);
      }
    }
  );

  return params;
}


function normalizeFilePath(value) {
  return String(value || "")
    .replace(/\\/g, "/")
    .replace(/^\.\//, "")
    .trim();
}


/* ========================================================
   REFACTORING PAGE
======================================================== */

export default function Refactoring() {
  const navigate = useNavigate();
  const { analysisId } = useParams();

  const [issues, setIssues] = useState([]);
  const [activeId, setActiveId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [rescanning, setRescanning] = useState(false);
  const [error, setError] = useState("");

  const [uploadId, setUploadId] = useState("");
  const [projectId, setProjectId] = useState(null);

  const [applying, setApplying] = useState(false);
  const [explanationOpen, setExplanationOpen] =
    useState(false);

  const [downloadsHistory, setDownloadsHistory] =
    useState([]);

  // Original project file explorer
  const [projectFiles, setProjectFiles] = useState([]);
  const [selectedFilePath, setSelectedFilePath] = useState("");
  const [selectedFileContent, setSelectedFileContent] = useState("");
  const [filesLoading, setFilesLoading] = useState(false);
  const [fileContentLoading, setFileContentLoading] = useState(false);
  const [fileTreeOpen, setFileTreeOpen] = useState(true);

  /* ======================================================
     LOAD ORIGINAL PROJECT FILES
     ====================================================== */

  const loadProjectFiles = async () => {
    if (!analysisId) {
      return;
    }

    try {
      setFilesLoading(true);

      const params = buildParams({
        analysis_id: analysisId,
        upload_id: uploadId || null,
        project_id: projectId,
      });

      const response = await fetch(
        `${API_BASE}/api/download/files?${params.toString()}`
      );

      const data = await response
        .json()
        .catch(() => ({}));

      if (!response.ok || data.success !== true) {
        throw new Error(
          data.detail ||
            `Unable to load project files (HTTP ${response.status}).`
        );
      }

      const files = Array.isArray(data.files)
        ? data.files
        : [];

      setProjectFiles(files);

      // Automatically open the file connected to the first
      // refactoring issue. Otherwise open the first project file.
      setSelectedFilePath((current) => {
        if (
          current &&
          files.some((file) => file.path === current)
        ) {
          return current;
        }

        const issueFile = issues.find(
          (issue) =>
            issue.file_path &&
            files.some(
              (file) => file.path === issue.file_path
            )
        );

        return (
          issueFile?.file_path ||
          files[0]?.path ||
          ""
        );
      });
    } catch (err) {
      console.error(
        "Project files load error:",
        err
      );
      setError(
        err.message ||
          "Unable to load the project's files."
      );
    } finally {
      setFilesLoading(false);
    }
  };

  const loadFileContent = async (relativePath) => {
    if (!relativePath || !analysisId) {
      return;
    }

    try {
      setFileContentLoading(true);

      const params = buildParams({
        analysis_id: analysisId,
        upload_id: uploadId || null,
        project_id: projectId,
        relative_path: relativePath,
      });

      const response = await fetch(
        `${API_BASE}/api/download/file-content?${params.toString()}`
      );

      const data = await response
        .json()
        .catch(() => ({}));

      if (!response.ok || data.success !== true) {
        throw new Error(
          data.detail ||
            `Unable to read ${relativePath} (HTTP ${response.status}).`
        );
      }

      setSelectedFileContent(
        typeof data.content === "string"
          ? data.content
          : ""
      );
    } catch (err) {
      console.error(
        "Project file content error:",
        err
      );
      setSelectedFileContent(
        `Unable to load this file.\n\n${err.message || "Unknown error."}`
      );
    } finally {
      setFileContentLoading(false);
    }
  };

  useEffect(() => {
    if (analysisId && (uploadId || projectId)) {
      loadProjectFiles();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysisId, uploadId, projectId]);

  useEffect(() => {
    if (selectedFilePath) {
      loadFileContent(selectedFilePath);
    } else {
      setSelectedFileContent("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFilePath, analysisId, uploadId, projectId]);

  /* ======================================================
     KEEP THE ACTIVE ISSUE INSIDE THE SELECTED FILE
     Every file owns its own refactoring issues.
  ====================================================== */

  useEffect(() => {
    const selected = normalizeFilePath(selectedFilePath);

    if (!selected) {
      setActiveId(null);
      return;
    }

    const fileIssues = issues.filter(
      (issue) =>
        normalizeFilePath(issue.file_path) === selected
    );

    setActiveId((current) => {
      if (
        current &&
        fileIssues.some((issue) => issue.id === current)
      ) {
        return current;
      }

      return fileIssues[0]?.id || null;
    });

    setExplanationOpen(false);
  }, [selectedFilePath, issues]);

  /* ======================================================
     LOAD AI REVIEW ISSUES
     (only ones with a real before/after diff qualify
     as a "refactor" -- everything else is a one-liner)
  ====================================================== */

  const loadIssues = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE}/api/analyses/${analysisId}/ai-review`
      );

      if (!response.ok) {
        throw new Error(
          `Server returned ${response.status}`
        );
      }

      const data = await response.json();

      if (!data || data.success !== true) {
        throw new Error(
          "Invalid AI review response."
        );
      }

      const structural = (
        Array.isArray(data.issues)
          ? data.issues
          : []
      ).filter(
        (issue) =>
          issue.current_code &&
          issue.suggested_code
      );

      setIssues(structural);

      setActiveId(
        (current) =>
          current ||
          (structural[0] &&
            structural[0].id) ||
          null
      );

      if (structural[0]?.file_path) {
        setSelectedFilePath(
          structural[0].file_path
        );
      }

      if (data.project_id) {
        setProjectId(data.project_id);
      }

      if (data.upload_id) {
        setUploadId(data.upload_id);
      }
    } catch (err) {
      console.error(
        "Refactoring load error:",
        err
      );

      setError(
        err.message ||
        "Unable to load refactoring suggestions."
      );
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    if (analysisId) {
      loadIssues();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysisId]);


  /* ======================================================
     RESCAN
  ====================================================== */

  const handleRescan = async () => {
    try {
      setRescanning(true);
      setError("");

      const response = await fetch(
        `${API_BASE}/api/analyses/${analysisId}/ai-review/rescan`,
        { method: "POST" }
      );

      if (!response.ok) {
        throw new Error(
          `Server returned ${response.status}`
        );
      }

      const data = await response.json();

      const structural = (
        Array.isArray(data.issues)
          ? data.issues
          : []
      ).filter(
        (issue) =>
          issue.current_code &&
          issue.suggested_code
      );

      setIssues(structural);

      setActiveId(
        (structural[0] &&
          structural[0].id) ||
        null
      );

      if (structural[0]?.file_path) {
        setSelectedFilePath(
          structural[0].file_path
        );
      }

      // Refresh the explorer after a rescan because the
      // current project may have changed after an applied fix.
      loadProjectFiles();
    } catch (err) {
      console.error(
        "Rescan error:",
        err
      );

      setError(
        err.message ||
        "Could not rescan the project."
      );
    } finally {
      setRescanning(false);
    }
  };


  /* ======================================================
     FETCH RECENT DOWNLOADS
  ====================================================== */

  const fetchDownloadsHistory = async () => {
    try {
      const params = buildParams({
        project_id: projectId,
        analysis_id: !projectId
          ? analysisId
          : null,
      });

      const response = await fetch(
        `${API_BASE}/api/download/history?${params.toString()}`
      );

      const data = await response
        .json()
        .catch(() => ({}));

      if (data && data.success) {
        setDownloadsHistory(
          Array.isArray(data.downloads)
            ? data.downloads
            : []
        );
      }
    } catch (err) {
      console.error(
        "Downloads history error:",
        err
      );
    }
  };

  useEffect(() => {
    if (analysisId) {
      fetchDownloadsHistory();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysisId, projectId]);


  /* ======================================================
     ACTIVE ISSUE
  ====================================================== */

  const activeIssue = useMemo(
    () =>
      issues.find(
        (issue) => issue.id === activeId
      ) || null,
    [issues, activeId]
  );


  /* ======================================================
     APPLY REFACTOR
  ====================================================== */

  const handleApply = async () => {
    if (!activeIssue) {
      return;
    }

    try {
      setApplying(true);
      setError("");

      const response = await fetch(
        `${API_BASE}/api/review/apply-file`,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            review_issue_id:
              activeIssue.id,

            upload_id: uploadId || null,

            file_path:
              activeIssue.file_path,

            issue: {
              line_number:
                activeIssue.line,
              line: activeIssue.line,
              category:
                activeIssue.category,
              severity:
                activeIssue.severity,
              title: activeIssue.title,
              message: activeIssue.title,
              problem:
                activeIssue.problem,
              reason: activeIssue.reason,
              recommendation:
                activeIssue.why_better ||
                activeIssue.reason,
              current_code:
                activeIssue.current_code,
              suggested_code:
                activeIssue.suggested_code,
              why_better:
                activeIssue.why_better,
            },
          }),
        }
      );

      const data = await response
        .json()
        .catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail ||
          `Server returned ${response.status}`
        );
      }

      const effectiveUploadId =
        data.upload_id || uploadId || "";

      setIssues((prev) =>
        prev.map((issue) =>
          issue.id === activeIssue.id
            ? {
                ...issue,
                status: "accepted",
                upload_id:
                  effectiveUploadId ||
                  issue.upload_id,
              }
            : issue
        )
      );

      if (effectiveUploadId && !uploadId) {
        setUploadId(effectiveUploadId);
      }

      // Read the file again from the backend so the UI immediately
      // reflects the database/disk state after applying the refactor.
      if (selectedFilePath) {
        await loadFileContent(selectedFilePath);
      }

      await loadProjectFiles();
      fetchDownloadsHistory();
    } catch (err) {
      console.error(
        "Apply refactor error:",
        err
      );

      setError(
        err.message ||
        "Could not apply this refactor."
      );
    } finally {
      setApplying(false);
    }
  };


  /* ======================================================
     DOWNLOADS
  ====================================================== */

  const handleDownloadFile = () => {
    if (!activeIssue) {
      return;
    }

    const effectiveUploadId =
      activeIssue.upload_id ||
      uploadId ||
      "";

    if (!effectiveUploadId) {
      setError(
        "Could not determine which project this file belongs to."
      );
      return;
    }

    const params = buildParams({
      upload_id: effectiveUploadId,
      relative_path: activeIssue.file_path,
      analysis_id: analysisId,
      project_id: projectId,
    });

    window.open(
      `${API_BASE}/api/download/file?${params.toString()}`,
      "_blank"
    );

    window.setTimeout(
      fetchDownloadsHistory,
      900
    );
  };

  const handleDownloadProject = () => {
    const effectiveUploadId = uploadId;

    if (!effectiveUploadId) {
      setError(
        "Could not determine which project to download."
      );
      return;
    }

    const params = buildParams({
      upload_id: effectiveUploadId,
      analysis_id: analysisId,
      project_id: projectId,
    });

    window.open(
      `${API_BASE}/api/download/project?${params.toString()}`,
      "_blank"
    );

    window.setTimeout(
      fetchDownloadsHistory,
      900
    );
  };

  const handleDownloadAgain = (item) => {
    if (!item.upload_id) {
      return;
    }

    if (item.download_type === "project") {
      const params = buildParams({
        upload_id: item.upload_id,
        analysis_id: item.analysis_id,
        project_id: item.project_id,
      });

      window.open(
        `${API_BASE}/api/download/project?${params.toString()}`,
        "_blank"
      );
    } else {
      const params = buildParams({
        upload_id: item.upload_id,
        relative_path: item.file_path,
        analysis_id: item.analysis_id,
        project_id: item.project_id,
      });

      window.open(
        `${API_BASE}/api/download/file?${params.toString()}`,
        "_blank"
      );
    }

    window.setTimeout(
      fetchDownloadsHistory,
      900
    );
  };


  /* ======================================================
     RENDER
  ====================================================== */

  const beforeLines = activeIssue
    ? activeIssue.current_code.split("\n")
    : [];

  const afterLines = activeIssue
    ? activeIssue.suggested_code.split("\n")
    : [];

  const whyPoints = activeIssue
    ? splitIntoPoints(
        activeIssue.why_better ||
          activeIssue.reason
      )
    : [];

  const selectedFileIssues = useMemo(() => {
    const selected = normalizeFilePath(selectedFilePath);

    if (!selected) {
      return [];
    }

    return issues.filter(
      (issue) =>
        normalizeFilePath(issue.file_path) === selected
    );
  }, [issues, selectedFilePath]);

  return (
    <div className="refactor-page">

      <Sidebar active="refactoring" />

      <div className="refactor-glow glow-one" />
      <div className="refactor-glow glow-two" />

      <main className="refactor-main">


        {/* =================================================
            HEADER
        ================================================= */}

        <section className="refactor-header">

          <div>
            <h1>Refactoring</h1>
            <p>
              Structural changes that need more
              than a single-line edit, each with
              a clear before/after and an
              apply-ready fix.
            </p>
          </div>

          <button
            type="button"
            className="rescan-btn"
            disabled={rescanning || loading}
            onClick={handleRescan}
          >
            <Icon
              name="sparkles"
              size={15}
            />
            {rescanning
              ? "Rescanning..."
              : "Rescan"}
          </button>

        </section>


        {/* =================================================
            ERROR
        ================================================= */}

        {error && (
          <div className="refactor-error">
            <Icon name="alert" size={18} />
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <Icon name="close" size={14} />
            </button>
          </div>
        )}


        {/* =================================================
            LOADING
        ================================================= */}

        {loading && (
          <div className="refactor-loading">
            <div className="spin" />
            <span>
              Scanning for structural refactors...
            </span>
          </div>
        )}


        {/* =================================================
            EMPTY
        ================================================= */}

        {!loading && projectFiles.length === 0 && (
          <div className="refactor-empty">
            <div className="refactor-empty-icon">
              <Icon name="empty" size={28} />
            </div>
            <h2>No project files found</h2>
            <p>
              CodeLensAI could not find the source files
              connected to this analysis.
            </p>
            <button
              className="rescan-btn"
              onClick={handleRescan}
              disabled={rescanning}
            >
              <Icon name="sparkles" size={15} />
              {rescanning
                ? "Rescanning..."
                : "Rescan Project"}
            </button>
          </div>
        )}


        {/* =================================================
            TABS + CONTENT
        ================================================= */}

        {!loading && projectFiles.length > 0 && (

          <>

            {/* =================================================
                PROJECT FILE EXPLORER + COMPLETE SOURCE
            ================================================= */}

            <section
              className="project-files-card"
              style={{
                marginBottom: "22px",
                borderRadius: "18px",
                border: "1px solid rgba(96, 211, 255, 0.16)",
                background:
                  "linear-gradient(145deg, rgba(15, 45, 64, 0.92), rgba(10, 32, 49, 0.94))",
                boxShadow:
                  "0 18px 45px rgba(0, 0, 0, 0.14)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "14px",
                  padding: "16px 18px",
                  borderBottom:
                    fileTreeOpen
                      ? "1px solid rgba(255,255,255,0.07)"
                      : "none",
                }}
              >
                <div>
                  <strong
                    style={{
                      display: "block",
                      color: "#f4f8fb",
                      fontSize: "17px",
                      marginBottom: "4px",
                    }}
                  >
                    Project files
                  </strong>
                  <span
                    style={{
                      color: "#86a2b5",
                      fontSize: "12px",
                    }}
                  >
                    {filesLoading
                      ? "Loading project files..."
                      : `${projectFiles.length} file${
                          projectFiles.length === 1
                            ? ""
                            : "s"
                        } from this analysis`}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setFileTreeOpen(
                      (open) => !open
                    )
                  }
                  style={{
                    border: "1px solid rgba(95, 218, 255, 0.2)",
                    background:
                      "rgba(16, 64, 84, 0.58)",
                    color: "#73e8ff",
                    borderRadius: "10px",
                    padding: "8px 12px",
                    cursor: "pointer",
                    fontSize: "12px",
                    fontWeight: 700,
                  }}
                >
                  {fileTreeOpen
                    ? "Hide files"
                    : "Show files"}
                </button>
              </div>

              {fileTreeOpen && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "minmax(220px, 0.34fr) minmax(0, 1fr)",
                    minHeight: "300px",
                  }}
                >
                  <div
                    style={{
                      padding: "12px",
                      borderRight:
                        "1px solid rgba(255,255,255,0.07)",
                      background:
                        "rgba(4, 19, 31, 0.34)",
                      overflowY: "auto",
                      maxHeight: "460px",
                    }}
                  >
                    {filesLoading ? (
                      <div
                        style={{
                          padding: "28px 14px",
                          color: "#7f9bac",
                          fontSize: "13px",
                        }}
                      >
                        Loading files...
                      </div>
                    ) : projectFiles.length === 0 ? (
                      <div
                        style={{
                          padding: "28px 14px",
                          color: "#7f9bac",
                          fontSize: "13px",
                          lineHeight: 1.6,
                        }}
                      >
                        No source files were found for
                        this analysis.
                      </div>
                    ) : (
                      projectFiles.map((file) => {
                        const isActive =
                          selectedFilePath ===
                          file.path;

                        return (
                          <button
                            key={file.path}
                            type="button"
                            onClick={() =>
                              setSelectedFilePath(
                                file.path
                              )
                            }
                            title={file.path}
                            style={{
                              width: "100%",
                              display: "flex",
                              alignItems: "center",
                              gap: "9px",
                              textAlign: "left",
                              border: isActive
                                ? "1px solid rgba(46, 220, 255, 0.42)"
                                : "1px solid transparent",
                              background: isActive
                                ? "rgba(20, 142, 169, 0.20)"
                                : "transparent",
                              color: isActive
                                ? "#eafcff"
                                : "#9db3c1",
                              borderRadius: "9px",
                              padding: "9px 10px",
                              marginBottom: "4px",
                              cursor: "pointer",
                              fontSize: "12px",
                            }}
                          >
                            <span
                              style={{
                                width: "8px",
                                height: "8px",
                                borderRadius: "2px",
                                flex: "0 0 8px",
                                background:
                                  isActive
                                    ? "#2bd9ed"
                                    : "#668899",
                                boxShadow:
                                  isActive
                                    ? "0 0 10px rgba(43,217,237,.55)"
                                    : "none",
                              }}
                            />
                            <span
                              style={{
                                minWidth: 0,
                                overflow: "hidden",
                                textOverflow:
                                  "ellipsis",
                                whiteSpace:
                                  "nowrap",
                              }}
                            >
                              {file.path}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>

                  <div
                    style={{
                      minWidth: 0,
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <div
                      style={{
                        padding: "11px 15px",
                        borderBottom:
                          "1px solid rgba(255,255,255,0.07)",
                        background:
                          "rgba(5, 23, 36, 0.48)",
                        color: "#bcd0dc",
                        fontSize: "12px",
                        fontFamily:
                          "ui-monospace, SFMono-Regular, Consolas, monospace",
                      }}
                    >
                      {selectedFilePath ||
                        "Select a project file"}
                    </div>

                    <div
                      style={{
                        flex: 1,
                        overflow: "auto",
                        background:
                          "#081923",
                        maxHeight: "430px",
                      }}
                    >
                      {fileContentLoading ? (
                        <div
                          style={{
                            padding: "30px",
                            color: "#7f9bac",
                            fontSize: "13px",
                          }}
                        >
                          Reading complete source file...
                        </div>
                      ) : selectedFilePath ? (
                        <pre
                          style={{
                            margin: 0,
                            padding: "16px 18px 22px",
                            color: "#cfe3ec",
                            fontSize: "12px",
                            lineHeight: 1.65,
                            fontFamily:
                              "ui-monospace, SFMono-Regular, Consolas, monospace",
                            whiteSpace: "pre",
                            tabSize: 2,
                          }}
                        >
                          {selectedFileContent}
                        </pre>
                      ) : (
                        <div
                          style={{
                            padding: "30px",
                            color: "#7f9bac",
                            fontSize: "13px",
                          }}
                        >
                          Select any file on the left to
                          view its complete current source.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
              {/* =================================================
                  ISSUES FOR THE CURRENT FILE
                  Loaded from the analysis data returned by the
                  backend/database. Switching files changes this
                  list immediately.
              ================================================= */}

              <div
                style={{
                  borderTop: "1px solid rgba(255,255,255,0.07)",
                  background: "rgba(4, 19, 31, 0.24)",
                  padding: "16px 18px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                    marginBottom: "12px",
                  }}
                >
                  <div>
                    <strong
                      style={{
                        display: "block",
                        color: "#f4f8fb",
                        fontSize: "15px",
                      }}
                    >
                      Issues in this file
                    </strong>
                    <span
                      style={{
                        color: "#7898aa",
                        fontSize: "11px",
                      }}
                    >
                      {selectedFilePath || "Select a file"}
                    </span>
                  </div>

                  <span
                    style={{
                      padding: "5px 9px",
                      borderRadius: "999px",
                      border: "1px solid rgba(71, 223, 242, 0.18)",
                      background: "rgba(30, 169, 192, 0.10)",
                      color: "#67e5f6",
                      fontSize: "11px",
                      fontWeight: 800,
                    }}
                  >
                    {selectedFileIssues.length} issue{
                      selectedFileIssues.length === 1 ? "" : "s"
                    }
                  </span>
                </div>

                {selectedFileIssues.length === 0 ? (
                  <div
                    style={{
                      padding: "12px 14px",
                      borderRadius: "10px",
                      background: "rgba(255,255,255,0.025)",
                      color: "#829dad",
                      fontSize: "12px",
                    }}
                  >
                    No refactoring issue is attached to this file.
                    Any one-line AI fixes remain available in AI Review.
                  </div>
                ) : (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                      gap: "9px",
                    }}
                  >
                    {selectedFileIssues.map((issue) => (
                      <button
                        key={issue.id}
                        type="button"
                        onClick={() => setActiveId(issue.id)}
                        style={{
                          textAlign: "left",
                          border:
                            activeId === issue.id
                              ? "1px solid rgba(44, 222, 238, 0.55)"
                              : "1px solid rgba(255,255,255,0.07)",
                          background:
                            activeId === issue.id
                              ? "rgba(26, 157, 180, 0.16)"
                              : "rgba(255,255,255,0.025)",
                          color: "#d8edf4",
                          borderRadius: "11px",
                          padding: "11px 12px",
                          cursor: "pointer",
                        }}
                      >
                        <span
                          style={{
                            display: "block",
                            fontWeight: 800,
                            fontSize: "12px",
                            marginBottom: "5px",
                          }}
                        >
                          {issue.title || "Refactoring issue"}
                        </span>
                        <span
                          style={{
                            color: "#8ba8b7",
                            fontSize: "10px",
                          }}
                        >
                          Line {issue.line || "—"} · {(issue.severity || "medium").toUpperCase()}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </section>


            {selectedFileIssues.length > 0 && activeIssue && (
              <div style={{ marginBottom: "14px" }}>
                <div className="refactor-tabs">
                  {selectedFileIssues.map((issue) => (
                    <button
                      key={issue.id}
                      type="button"
                      className={`refactor-tab ${
                        activeId === issue.id ? "active" : ""
                      } ${
                        issue.status === "accepted" ? "applied" : ""
                      }`}
                      onClick={() => setActiveId(issue.id)}
                    >
                      {issue.status === "accepted" && (
                        <Icon name="check" size={13} />
                      )}
                      {issue.title}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeIssue && (

              <div className="refactor-grid">


                {/* ===========================
                    LEFT -- DIFF
                =========================== */}

                <div className="refactor-diff-panel">

                  <div className="diff-panel-head">

                    <div>
                      <strong>
                        Proposed change
                      </strong>
                      <span>
                        {activeIssue.file_path}
                        {" · "}
                        {activeIssue.category ||
                          "General"}
                      </span>
                    </div>

                    <span
                      className={`severity-pill ${severityClass(
                        activeIssue.severity
                      )}`}
                    >
                      {(
                        activeIssue.severity ||
                        "medium"
                      ).toUpperCase()}
                    </span>

                  </div>


                  <div className="diff-file-bar">
                    {activeIssue.file_path}
                  </div>


                  <div className="diff-columns">

                    <div className="diff-col before">

                      <div className="diff-col-head">
                        BEFORE
                      </div>

                      <div className="diff-col-body">
                        {beforeLines.map(
                          (line, index) => (
                            <div
                              className="diff-line removed"
                              key={index}
                            >
                              <span className="diff-line-no">
                                {index + 1}
                              </span>
                              <span className="diff-line-mark">
                                &minus;
                              </span>
                              <code>
                                {line || " "}
                              </code>
                            </div>
                          )
                        )}
                      </div>

                    </div>


                    <div className="diff-col after">

                      <div className="diff-col-head">
                        AFTER
                      </div>

                      <div className="diff-col-body">
                        {afterLines.map(
                          (line, index) => (
                            <div
                              className="diff-line added"
                              key={index}
                            >
                              <span className="diff-line-no">
                                {index + 1}
                              </span>
                              <span className="diff-line-mark">
                                +
                              </span>
                              <code>
                                {line || " "}
                              </code>
                            </div>
                          )
                        )}
                      </div>

                    </div>

                  </div>


                  <div className="diff-actions">

                    {activeIssue.status !==
                    "accepted" ? (

                      <button
                        className="apply-btn"
                        disabled={applying}
                        onClick={handleApply}
                      >
                        <Icon
                          name="check"
                          size={15}
                        />
                        {applying
                          ? "Applying..."
                          : "Apply This Refactor"}
                      </button>

                    ) : (

                      <>

                        <span className="applied-label">
                          <Icon
                            name="check"
                            size={14}
                          />
                          Applied
                        </span>

                        <button
                          className="dl-file-btn"
                          onClick={
                            handleDownloadFile
                          }
                        >
                          <Icon
                            name="download"
                            size={14}
                          />
                          Download This File
                        </button>

                        <button
                          className="dl-zip-btn"
                          onClick={
                            handleDownloadProject
                          }
                        >
                          <Icon
                            name="download"
                            size={14}
                          />
                          Download Full Project
                        </button>

                      </>

                    )}

                  </div>

                </div>


                {/* ===========================
                    RIGHT -- PLAN
                =========================== */}

                <div className="refactor-side-panel">

                  <div className="plan-card">

                    <strong>Refactor plan</strong>
                    <span>
                      Applied in order, each step
                      reviewable
                    </span>

                    <ol className="plan-steps">

                      <li>
                        <span className="step-no">
                          1
                        </span>
                        <p>
                          {activeIssue.problem}
                        </p>
                      </li>

                      <li>
                        <span className="step-no">
                          2
                        </span>
                        <p>
                          {activeIssue.reason}
                        </p>
                      </li>

                      <li>
                        <span className="step-no">
                          3
                        </span>
                        <p>
                          Apply the fix above,
                          then re-run analysis
                          or download the
                          updated file to
                          confirm the change.
                        </p>
                      </li>

                    </ol>

                    <div className="plan-badges">

                      <span
                        className={`severity-pill ${severityClass(
                          activeIssue.severity
                        )}`}
                      >
                        {(
                          activeIssue.severity ||
                          "medium"
                        ).toUpperCase()}
                      </span>

                      <span className="ai-badge">
                        AI review
                      </span>

                      <button
                        className="explanation-link"
                        onClick={() =>
                          setExplanationOpen(
                            true
                          )
                        }
                      >
                        Full explanation
                      </button>

                    </div>

                  </div>


                  {whyPoints.length > 0 && (

                    <div className="why-card">

                      <strong>
                        Why this is worth doing
                      </strong>

                      <ul>
                        {whyPoints.map(
                          (point, index) => (
                            <li key={index}>
                              {point}
                            </li>
                          )
                        )}
                      </ul>

                    </div>

                  )}


                  {downloadsHistory.length > 0 && (

                    <div className="recent-dl-card">

                      <strong>
                        Recent Downloads
                      </strong>

                      {downloadsHistory
                        .slice(0, 4)
                        .map((item) => (
                          <div
                            className="recent-dl-row"
                            key={item.id}
                          >
                            <span>
                              {item.file_name}
                            </span>
                            <button
                              onClick={() =>
                                handleDownloadAgain(
                                  item
                                )
                              }
                            >
                              <Icon
                                name="download"
                                size={12}
                              />
                            </button>
                          </div>
                        ))}

                      <button
                        className="view-all-downloads"
                        onClick={() =>
                          navigate(
                            `/downloads?analysis=${analysisId}`
                          )
                        }
                      >
                        View all downloads
                        <Icon
                          name="arrow"
                          size={13}
                        />
                      </button>

                    </div>

                  )}

                </div>

              </div>

            )}

          </>

        )}


        {/* =================================================
            EXPLANATION MODAL
        ================================================= */}

        {explanationOpen && activeIssue && (

          <div
            className="explanation-overlay"
            onClick={() =>
              setExplanationOpen(false)
            }
          >

            <div
              className="explanation-modal"
              onClick={(event) =>
                event.stopPropagation()
              }
            >

              <div className="explanation-head">
                <h3>{activeIssue.title}</h3>
                <button
                  onClick={() =>
                    setExplanationOpen(false)
                  }
                >
                  <Icon name="close" size={18} />
                </button>
              </div>

              <div className="explanation-body">

                <div>
                  <span>THE PROBLEM</span>
                  <p>{activeIssue.problem}</p>
                </div>

                <div>
                  <span>WHY IT MATTERS</span>
                  <p>{activeIssue.reason}</p>
                </div>

                {activeIssue.why_better && (
                  <div>
                    <span>WHY THIS FIX IS BETTER</span>
                    <p>
                      {activeIssue.why_better}
                    </p>
                  </div>
                )}

              </div>

            </div>

          </div>

        )}

      </main>

    </div>
  );
}