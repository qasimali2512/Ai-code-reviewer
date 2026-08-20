import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import "./History.css";

import Sidebar from "../../components/Sidebar/Sidebar";
const API_BASE =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";


/* ========================================================
   ICONS
======================================================== */

function Icon({
  name,
  size = 20,
}) {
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

  if (name === "dashboard") {
    return (
      <svg {...common}>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    );
  }

  if (name === "folder") {
    return (
      <svg {...common}>
        <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2h6.5A2.5 2.5 0 0 1 21 9.5v7A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5z" />
      </svg>
    );
  }

  if (name === "plus") {
    return (
      <svg {...common}>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </svg>
    );
  }

  if (name === "github") {
    return (
      <svg {...common}>
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3.3-.4 6.7-1.6 6.7-7A5.4 5.4 0 0 0 19.3 4 5 5 0 0 0 19.2.9S18 0.5 15 2.5a13.4 13.4 0 0 0-6 0C6 0.5 4.8.9 4.8.9A5 5 0 0 0 4.7 4a5.4 5.4 0 0 0-1.4 3.5c0 5.4 3.4 6.6 6.7 7A4.8 4.8 0 0 0 9 18v4" />
        <path d="M9 18c-4.5 2-5-2-7-2" />
      </svg>
    );
  }

  if (name === "history") {
    return (
      <svg {...common}>
        <path d="M3 12a9 9 0 1 0 3-6.7" />
        <path d="M3 4v5h5" />
        <path d="M12 7v5l3 2" />
      </svg>
    );
  }

  if (name === "ai") {
    return (
      <svg {...common}>
        <rect x="6" y="6" width="12" height="12" rx="2" />
        <path d="M9 9h6v6H9z" />
        <path d="M9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2" />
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

  if (name === "settings") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.7 1.7-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V22h-2.4v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1L8 19l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H6v-2.4h.9a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9L8 10.6l1.7-1.7.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5V7H15v.8a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.7 1.7-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2V16h-.2a1.7 1.7 0 0 0-1.4-1z" />
      </svg>
    );
  }

  if (name === "search") {
    return (
      <svg {...common}>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </svg>
    );
  }

  if (name === "filter") {
    return (
      <svg {...common}>
        <path d="M4 6h16" />
        <path d="M7 12h10" />
        <path d="M10 18h4" />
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

  if (name === "check") {
    return (
      <svg {...common}>
        <path d="m5 12 4 4L19 6" />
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

  if (name === "clock") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    );
  }

  if (name === "trash") {
    return (
      <svg {...common}>
        <path d="M4 7h16" />
        <path d="M10 11v6M14 11v6" />
        <path d="M6 7l1 14h10l1-14" />
        <path d="M9 7V4h6v3" />
      </svg>
    );
  }

  return null;
}


/* ========================================================
   FORMAT DATE
======================================================== */

function formatDate(date) {
  if (!date) {
    return "Unknown date";
  }

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Unknown date";
  }

  return parsed.toLocaleDateString(
    undefined,
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    }
  );
}


/* ========================================================
   SCORE CLASS
======================================================== */

function getScoreClass(score) {
  if (score >= 80) {
    return "excellent";
  }

  if (score >= 60) {
    return "good";
  }

  if (score >= 40) {
    return "warning";
  }

  return "danger";
}


/* ========================================================
   STATUS
======================================================== */

function getStatus(status) {
  const value = String(
    status || "unknown"
  ).toLowerCase();

  if (
    value === "completed" ||
    value === "complete" ||
    value === "success"
  ) {
    return {
      label: "Completed",
      className: "completed",
      icon: "check",
    };
  }

  if (
    value === "pending" ||
    value === "running"
  ) {
    return {
      label: "Processing",
      className: "pending",
      icon: "clock",
    };
  }

  if (
    value === "failed" ||
    value === "error"
  ) {
    return {
      label: "Failed",
      className: "failed",
      icon: "alert",
    };
  }

  return {
    label:
      value.charAt(0).toUpperCase() +
      value.slice(1),
    className: "pending",
    icon: "clock",
  };
}


/* ========================================================
   HISTORY PAGE
======================================================== */

export default function History() {
  const navigate = useNavigate();

  const [history, setHistory] = useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const [sortBy, setSortBy] =
    useState("newest");

  const [downloadingId, setDownloadingId] =
    useState(null);

  const [deletingId, setDeletingId] =
    useState(null);

  const [deletingAll, setDeletingAll] =
    useState(false);


  /* ======================================================
     LOAD HISTORY
  ====================================================== */

  const loadHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const token =
        localStorage.getItem("access_token") ||
        localStorage.getItem("token") ||
        "";

      const response = await fetch(
        `${API_BASE}/api/history/`,
        {
          headers: {
            Accept: "application/json",
            ...(token
              ? {
                  Authorization: `Bearer ${token}`,
                }
              : {}),
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          `Server returned ${response.status}`
        );
      }

      const data =
        await response.json();

      if (
        !data ||
        data.success !== true
      ) {
        throw new Error(
          "Invalid history response."
        );
      }

      setHistory(
        Array.isArray(data.history)
          ? data.history
          : []
      );
    } catch (err) {
      console.error(
        "History loading error:",
        err
      );

      setError(
        err.message ||
        "Unable to load analysis history."
      );
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    loadHistory();
  }, []);


  /* ======================================================
     FILTER + SEARCH + SORT
  ====================================================== */

  const filteredHistory = useMemo(() => {
    let result = [...history];

    const query =
      search
        .trim()
        .toLowerCase();

    if (query) {
      result = result.filter(
        (item) => {
          const projectName =
            String(
              item.project_name || ""
            ).toLowerCase();

          const projectType =
            String(
              item.project_type || ""
            ).toLowerCase();

          const analysisId =
            String(
              item.analysis_id ||
              item.id ||
              ""
            );

          return (
            projectName.includes(query) ||
            projectType.includes(query) ||
            analysisId.includes(query)
          );
        }
      );
    }

    if (
      statusFilter !== "all"
    ) {
      result = result.filter(
        (item) =>
          String(
            item.status || ""
          ).toLowerCase() ===
          statusFilter
      );
    }

    result.sort(
      (a, b) => {
        if (
          sortBy === "score-high"
        ) {
          return (
            (b.score || 0) -
            (a.score || 0)
          );
        }

        if (
          sortBy === "score-low"
        ) {
          return (
            (a.score || 0) -
            (b.score || 0)
          );
        }

        if (
          sortBy === "issues"
        ) {
          return (
            (b.total_issues || 0) -
            (a.total_issues || 0)
          );
        }

        return (
          new Date(
            b.created_at || 0
          ) -
          new Date(
            a.created_at || 0
          )
        );
      }
    );

    return result;
  }, [
    history,
    search,
    statusFilter,
    sortBy,
  ]);


  /* ======================================================
     STATS
  ====================================================== */

  const totalAnalyses =
    history.length;

  const completedAnalyses =
    history.filter(
      (item) =>
        String(
          item.status || ""
        ).toLowerCase() ===
        "completed"
    ).length;

  const averageScore =
    history.length
      ? Math.round(
          history.reduce(
            (sum, item) =>
              sum +
              Number(
                item.score || 0
              ),
            0
          ) / history.length
        )
      : 0;

  const totalIssues =
    history.reduce(
      (sum, item) =>
        sum +
        Number(
          item.total_issues || 0
        ),
      0
    );


  /* ======================================================
     NAVIGATION
  ====================================================== */

  const openAnalysis = (
    item
  ) => {
    const analysisId =
      item.analysis_id || item.id;

    if (!analysisId) {
      setError("Unable to identify this analysis.");
      return;
    }

    // History -> Refactoring. The analysis ID lets the
    // refactoring page resolve the exact uploaded project.
    navigate(
      `/analysis/${analysisId}/refactoring`
    );
  };


  /* ======================================================
     DOWNLOAD PROJECT
     (smart: single file upload -> file,
      zip / multi-file / GitHub -> zip)
  ====================================================== */

  const handleDownloadProject = (
    item,
    event
  ) => {
    if (event) {
      event.stopPropagation();
    }

    if (!item.upload_id) {
      setError(
        `"${
          item.project_name ||
          "This project"
        }" was analyzed before download tracking was added, so it can't be re-downloaded. Please re-run the analysis to enable downloads.`
      );
      return;
    }

    const cardId =
      item.analysis_id || item.id;

    setDownloadingId(cardId);

    const params = new URLSearchParams();

    params.set(
      "upload_id",
      item.upload_id
    );

    if (item.analysis_id || item.id) {
      params.set(
        "analysis_id",
        item.analysis_id || item.id
      );
    }

    if (item.project_id) {
      params.set(
        "project_id",
        item.project_id
      );
    }

    window.open(
      `${API_BASE}/api/download/project?${params.toString()}`,
      "_blank"
    );

    window.setTimeout(() => {
      setDownloadingId(
        (current) =>
          current === cardId
            ? null
            : current
      );
    }, 1200);
  };


  /* ======================================================
     DELETE SINGLE ANALYSIS
     Removes the selected analysis from the database.
  ====================================================== */

  const handleDeleteAnalysis = async (
    item,
    event
  ) => {
    if (event) {
      event.stopPropagation();
    }

    const analysisId =
      item.analysis_id || item.id;

    if (!analysisId) {
      setError("Unable to identify this analysis.");
      return;
    }

    const projectName =
      item.project_name || "this analysis";

    if (
      !window.confirm(
        `Delete "${projectName}" from analysis history? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setDeletingId(analysisId);
      setError("");

      const token =
        localStorage.getItem("access_token") ||
        localStorage.getItem("token") ||
        "";

      const response = await fetch(
        `${API_BASE}/api/history/${analysisId}`,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
            ...(token
              ? {
                  Authorization: `Bearer ${token}`,
                }
              : {}),
          },
        }
      );

      let data = null;

      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok || data?.success !== true) {
        throw new Error(
          data?.detail ||
            data?.message ||
            `Unable to delete analysis (HTTP ${response.status}).`
        );
      }

      setHistory((current) =>
        current.filter(
          (historyItem) =>
            (historyItem.analysis_id ||
              historyItem.id) !== analysisId
        )
      );
    } catch (err) {
      console.error(
        "Analysis deletion error:",
        err
      );

      setError(
        err.message ||
          "Unable to delete this analysis."
      );
    } finally {
      setDeletingId(null);
    }
  };


  /* ======================================================
     DELETE ALL ANALYSES
     Deletes only the authenticated user's history.
  ====================================================== */

  const handleDeleteAll = async () => {
    if (!history.length) {
      return;
    }

    if (
      !window.confirm(
        `Delete all ${history.length} analysis records? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setDeletingAll(true);
      setError("");

      const token =
        localStorage.getItem("access_token") ||
        localStorage.getItem("token") ||
        "";

      const response = await fetch(
        `${API_BASE}/api/history/`,
        {
          method: "DELETE",
          headers: {
            Accept: "application/json",
            ...(token
              ? {
                  Authorization: `Bearer ${token}`,
                }
              : {}),
          },
        }
      );

      let data = null;

      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok || data?.success !== true) {
        throw new Error(
          data?.detail ||
            data?.message ||
            `Unable to delete history (HTTP ${response.status}).`
        );
      }

      setHistory([]);
    } catch (err) {
      console.error(
        "History deletion error:",
        err
      );

      setError(
        err.message ||
          "Unable to delete analysis history."
      );
    } finally {
      setDeletingAll(false);
    }
  };


  return (
    <div className="history-page">

      {/* ==================================================
          SIDEBAR
      ================================================== */}
  <Sidebar />



      {/* ==================================================
          MAIN CONTENT
      ================================================== */}

      <main className="history-main">

        {/* Background decorations */}

        <div className="history-glow glow-one" />
        <div className="history-glow glow-two" />


        {/* =================================================
            HEADER
        ================================================= */}

        <section className="history-header">

          <div>

            <div className="eyebrow">
              <span className="eyebrow-dot" />
              ANALYSIS ARCHIVE
            </div>

            <h1>
              Analysis{" "}
              <span>History</span>
            </h1>

            <p>
              Track, review and compare
              your previous code analyses.
            </p>

          </div>


          <button
            className="primary-button"
            onClick={() =>
              navigate("/new-analysis")
            }
          >
            <Icon
              name="plus"
              size={19}
            />

            New Analysis
          </button>

        </section>


        {/* =================================================
            STATS
        ================================================= */}

        <section className="history-stats">

          <div className="stat-card">

            <div className="stat-icon purple">
              <Icon
                name="history"
                size={21}
              />
            </div>

            <div>

              <span>
                Total Analyses
              </span>

              <strong>
                {totalAnalyses}
              </strong>

            </div>

          </div>


          <div className="stat-card">

            <div className="stat-icon green">
              <Icon
                name="check"
                size={21}
              />
            </div>

            <div>

              <span>
                Completed
              </span>

              <strong>
                {completedAnalyses}
              </strong>

            </div>

          </div>


          <div className="stat-card">

            <div className="stat-icon cyan">
              <span>
                %
              </span>
            </div>

            <div>

              <span>
                Average Score
              </span>

              <strong>
                {averageScore}
              </strong>

            </div>

          </div>


          <div className="stat-card">

            <div className="stat-icon orange">
              <Icon
                name="alert"
                size={21}
              />
            </div>

            <div>

              <span>
                Issues Found
              </span>

              <strong>
                {totalIssues}
              </strong>

            </div>

          </div>

        </section>


        {/* =================================================
            TOOLBAR
        ================================================= */}

        <section className="history-toolbar">

          <div className="search-box">

            <Icon
              name="search"
              size={19}
            />

            <input
              type="text"
              placeholder="Search projects or analysis..."
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value
                )
              }
            />

          </div>


          <div className="toolbar-control">

            <Icon
              name="filter"
              size={18}
            />

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value
                )
              }
            >
              <option value="all">
                All Status
              </option>

              <option value="completed">
                Completed
              </option>

              <option value="pending">
                Pending
              </option>

              <option value="failed">
                Failed
              </option>
            </select>

          </div>


          <select
            className="sort-select"
            value={sortBy}
            onChange={(event) =>
              setSortBy(
                event.target.value
              )
            }
          >
            <option value="newest">
              Newest first
            </option>

            <option value="score-high">
              Highest score
            </option>

            <option value="score-low">
              Lowest score
            </option>

            <option value="issues">
              Most issues
            </option>
          </select>

          <button
            type="button"
            className="delete-all-button"
            onClick={handleDeleteAll}
            disabled={
              deletingAll ||
              history.length === 0
            }
          >
            <Icon
              name="trash"
              size={17}
            />

            {deletingAll
              ? "Deleting..."
              : "Delete All"}
          </button>

        </section>


        {/* =================================================
            ERROR
        ================================================= */}

        {error && (

          <div className="history-error">

            <div className="error-icon">
              <Icon
                name="alert"
                size={20}
              />
            </div>

            <div>

              <strong>
                Unable to load history
              </strong>

              <span>
                {error}
              </span>

            </div>

            <button
              onClick={loadHistory}
            >
              Try Again
            </button>

          </div>

        )}


        {/* =================================================
            LOADING
        ================================================= */}

        {loading && (

          <div className="history-grid">

            {[1, 2, 3, 4].map(
              (item) => (

                <div
                  className="history-skeleton"
                  key={item}
                >

                  <div className="skeleton-line large" />
                  <div className="skeleton-line" />
                  <div className="skeleton-line small" />

                  <div className="skeleton-stats">
                    <div />
                    <div />
                    <div />
                  </div>

                </div>

              )
            )}

          </div>

        )}


        {/* =================================================
            EMPTY
        ================================================= */}

        {!loading &&
          !error &&
          filteredHistory.length === 0 && (

            <div className="empty-history">

              <div className="empty-icon">
                <Icon
                  name="history"
                  size={32}
                />
              </div>

              <h2>
                No analysis history
              </h2>

              <p>
                {history.length === 0
                  ? "Run your first code analysis and it will appear here."
                  : "No analyses match your current filters."}
              </p>

              {history.length === 0 && (

                <button
                  className="primary-button"
                  onClick={() =>
                    navigate(
                      "/new-analysis"
                    )
                  }
                >
                  <Icon
                    name="plus"
                    size={19}
                  />

                  Start Analysis
                </button>

              )}

            </div>

          )}


        {/* =================================================
            HISTORY CARDS
        ================================================= */}

        {!loading &&
          filteredHistory.length > 0 && (

            <section className="history-list">

              <div className="results-header">

                <div>

                  <span>
                    ANALYSIS RECORDS
                  </span>

                  <strong>
                    {filteredHistory.length}{" "}
                    {filteredHistory.length === 1
                      ? "analysis"
                      : "analyses"}
                  </strong>

                </div>

                <span className="latest-label">
                  Latest activity
                </span>

              </div>


              <div className="history-grid">

                {filteredHistory.map(
                  (item, index) => {

                    const status =
                      getStatus(
                        item.status
                      );

                    const score =
                      Number(
                        item.score || 0
                      );

                    const scoreClass =
                      getScoreClass(
                        score
                      );

                    return (

                      <article
                        className="history-card"
                        key={
                          item.analysis_id ||
                          item.id
                        }
                        style={{
                          animationDelay:
                            `${index * 70}ms`,
                        }}
                      >

                        {/* top */}

                        <div className="card-top">

                          <div className="project-mark">
                            <span>
                              &lt;/&gt;
                            </span>
                          </div>


                          <div className="card-title">

                            <h2>
                              {
                                item.project_name ||
                                "Unnamed Project"
                              }
                            </h2>

                            <span>
                              Analysis #
                              {
                                item.analysis_id ||
                                item.id
                              }
                            </span>

                          </div>


                          <div className="card-top-actions">
                            <div
                              className={`status-badge ${status.className}`}
                            >
                              <Icon
                                name={
                                  status.icon
                                }
                                size={14}
                              />

                              {status.label}
                            </div>

                            <button
                              type="button"
                              className="delete-analysis-button"
                              title="Delete analysis"
                              aria-label={`Delete ${item.project_name || "analysis"}`}
                              disabled={
                                deletingId ===
                                (item.analysis_id || item.id)
                              }
                              onClick={(event) =>
                                handleDeleteAnalysis(
                                  item,
                                  event
                                )
                              }
                            >
                              <Icon
                                name="trash"
                                size={16}
                              />
                            </button>
                          </div>

                        </div>


                        {/* meta */}

                        <div className="card-meta">

                          <span>
                            {item.project_type ||
                              "General"}
                          </span>

                          <span className="meta-separator">
                            •
                          </span>

                          <span>
                            {formatDate(
                              item.created_at
                            )}
                          </span>

                        </div>


                        {/* score */}

                        <div className="score-section">

                          <div className="score-heading">

                            <span>
                              Code Quality
                            </span>

                            <strong
                              className={
                                scoreClass
                              }
                            >
                              {score}/100
                            </strong>

                          </div>


                          <div className="score-track">

                            <div
                              className={`score-fill ${scoreClass}`}
                              style={{
                                width:
                                  `${Math.min(
                                    score,
                                    100
                                  )}%`,
                              }}
                            />

                          </div>

                        </div>


                        {/* metrics */}

                        <div className="card-metrics">

                          <div>

                            <span>
                              Files
                            </span>

                            <strong>
                              {
                                item.files_analyzed ||
                                0
                              }
                            </strong>

                          </div>


                          <div>

                            <span>
                              Functions
                            </span>

                            <strong>
                              {
                                item.total_functions ||
                                0
                              }
                            </strong>

                          </div>


                          <div>

                            <span>
                              Complexity
                            </span>

                            <strong>
                              {
                                item.complexity ||
                                0
                              }
                            </strong>

                          </div>


                          <div>

                            <span>
                              Issues
                            </span>

                            <strong
                              className={
                                item.total_issues > 0
                                  ? "issue-number"
                                  : ""
                              }
                            >
                              {
                                item.total_issues ||
                                0
                              }
                            </strong>

                          </div>

                        </div>


                        {/* languages */}

                        <div className="card-bottom">

                          <div className="language-list">

                            {Object.keys(
                              item.languages ||
                              {}
                            )
                              .slice(0, 3)
                              .map(
                                (
                                  language
                                ) => (

                                  <span
                                    key={
                                      language
                                    }
                                  >
                                    {language}
                                  </span>

                                )
                              )}

                            {Object.keys(
                              item.languages ||
                              {}
                            ).length === 0 && (

                              <span>
                                No language data
                              </span>

                            )}

                          </div>


                          <div className="card-bottom-actions">

                          <button
                            className="download-project-btn"
                            disabled={
                              downloadingId ===
                              (item.analysis_id ||
                                item.id)
                            }
                            onClick={(event) =>
                              handleDownloadProject(
                                item,
                                event
                              )
                            }
                          >
                            <Icon
                              name="download"
                              size={15}
                            />

                            {downloadingId ===
                            (item.analysis_id ||
                              item.id)
                              ? "Preparing..."
                              : "Download"}
                          </button>


                          <button
                            className="view-button"
                            onClick={() => {
                              const analysisId =
                                item.analysis_id || item.id;

                              if (!analysisId) {
                                setError(
                                  "Unable to identify this analysis."
                                );
                                return;
                              }

                              navigate(
                                `/analysis/${analysisId}`
                              );
                            }}
                          >
                            Analyze

                            <Icon
                              name="arrow"
                              size={17}
                            />
                          </button>

                          <button
                            className="view-button"
                            onClick={() =>
                              openAnalysis(
                                item
                              )
                            }
                          >
                            Open Refactoring

                            <Icon
                              name="arrow"
                              size={17}
                            />
                          </button>

                          </div>

                        </div>

                      </article>

                    );
                  }
                )}

              </div>

            </section>

          )}

      </main>

    </div>
  );
}