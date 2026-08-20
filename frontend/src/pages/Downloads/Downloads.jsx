import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import "./Downloads.css";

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

  if (name === "download") {
    return (
      <svg {...common}>
        <path d="M12 3v12" />
        <path d="m7 10 5 5 5-5" />
        <path d="M5 21h14" />
      </svg>
    );
  }

  if (name === "file") {
    return (
      <svg {...common}>
        <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
        <polyline points="14 2 14 8 20 8" />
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

  if (name === "alert") {
    return (
      <svg {...common}>
        <path d="M10.3 4.1 2.5 18a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 4.1a2 2 0 0 0-3.4 0Z" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
      </svg>
    );
  }

  if (name === "trash") {
    return (
      <svg {...common}>
        <path d="M4 7h16" />
        <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
        <path d="M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13" />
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

  if (name === "sparkle") {
    return (
      <svg {...common}>
        <path d="m12 3-1.5 6.5L4 11l6.5 1.5L12 19l1.5-6.5L20 11l-6.5-1.5z" />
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

  return parsed.toLocaleString(
    undefined,
    {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );
}


/* ========================================================
   DOWNLOADS PAGE
======================================================== */

export default function Downloads() {
  const navigate = useNavigate();

  const [searchParams] =
    useSearchParams();

  const analysisParam =
    searchParams.get("analysis") ||
    searchParams.get("analysisId") ||
    "";

  const [downloads, setDownloads] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [typeFilter, setTypeFilter] =
    useState("all");

  const [sortBy, setSortBy] =
    useState("newest");

  const [quickAnalysis, setQuickAnalysis] =
    useState(null);

  const [quickLoading, setQuickLoading] =
    useState(false);

  const [quickDownloading, setQuickDownloading] =
    useState(false);

  const [projects, setProjects] =
    useState([]);

  const [projectsLoading, setProjectsLoading] =
    useState(true);

  const [downloadingProjectId, setDownloadingProjectId] =
    useState(null);


  /* ======================================================
     LOAD DOWNLOAD HISTORY
  ====================================================== */

  const loadDownloads = async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (analysisParam) {
        params.set(
          "analysis_id",
          analysisParam
        );
      }

      const response = await fetch(
        `${API_BASE}/api/download/history?${params.toString()}`
      );

      if (!response.ok) {
        throw new Error(
          `Server returned ${response.status}`
        );
      }

      const data = await response.json();

      if (!data || data.success !== true) {
        throw new Error(
          "Invalid download history response."
        );
      }

      setDownloads(
        Array.isArray(data.downloads)
          ? data.downloads
          : []
      );
    } catch (err) {
      console.error(
        "Download history loading error:",
        err
      );

      setError(
        err.message ||
        "Unable to load download history."
      );
    } finally {
      setLoading(false);
    }
  };


  /* ======================================================
     LOAD ALL PROJECTS (from analysis history)

     Every analyzed project should be downloadable here,
     even if it was never explicitly downloaded before —
     not just a log of past downloads.
  ====================================================== */

  const loadProjects = async () => {
    try {
      setProjectsLoading(true);

      const response = await fetch(
        `${API_BASE}/api/history/`
      );

      if (!response.ok) {
        throw new Error(
          `Server returned ${response.status}`
        );
      }

      const data = await response.json();

      if (data && data.success) {
        setProjects(
          Array.isArray(data.history)
            ? data.history
            : []
        );
      }
    } catch (err) {
      console.error(
        "Projects loading error:",
        err
      );
    } finally {
      setProjectsLoading(false);
    }
  };


  /* ======================================================
     LOAD QUICK-DOWNLOAD ANALYSIS (from ?analysis=ID)
  ====================================================== */

  const loadQuickAnalysis = async () => {
    if (!analysisParam) {
      setQuickAnalysis(null);
      return;
    }

    try {
      setQuickLoading(true);

      const response = await fetch(
        `${API_BASE}/api/history/${analysisParam}`
      );

      if (!response.ok) {
        throw new Error(
          `Server returned ${response.status}`
        );
      }

      const data = await response.json();

      if (data && data.success && data.analysis) {
        setQuickAnalysis(data.analysis);
      } else {
        setQuickAnalysis(null);
      }
    } catch (err) {
      console.error(
        "Quick analysis loading error:",
        err
      );

      setQuickAnalysis(null);
    } finally {
      setQuickLoading(false);
    }
  };


  useEffect(() => {
    loadDownloads();
    loadQuickAnalysis();
    loadProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysisParam]);


  /* ======================================================
     DOWNLOAD A PROJECT FROM THE PROJECTS LIST
     (smart: single-file upload -> file, else -> zip)
  ====================================================== */

  const handleDownloadProjectItem = (
    project
  ) => {
    const analysisIdForDownload =
      project.analysis_id ||
      project.id ||
      "";

    if (
      !analysisIdForDownload &&
      !project.upload_id
    ) {
      setError(
        `"${
          project.project_name ||
          "This project"
        }" is missing the information needed for download. Re-run the analysis.`
      );
      return;
    }

    const cardId =
      analysisIdForDownload ||
      project.upload_id;

    setDownloadingProjectId(cardId);

    const params = new URLSearchParams();

    if (analysisIdForDownload) {
      params.set(
        "analysis_id",
        analysisIdForDownload
      );
    } else {
      params.set(
        "upload_id",
        project.upload_id
      );
    }

    if (project.project_id) {
      params.set(
        "project_id",
        project.project_id
      );
    }

    window.open(
      `${API_BASE}/api/download/project?${params.toString()}`,
      "_blank"
    );

    window.setTimeout(() => {
      setDownloadingProjectId(
        (current) =>
          current === cardId
            ? null
            : current
      );
      loadDownloads();
    }, 1200);
  };


  /* ======================================================
     ACTIONS
  ====================================================== */

  const downloadFileAgain = (item) => {
    if (
      !item.file_path ||
      (!item.analysis_id && !item.upload_id)
    ) {
      setError(
        "This entry is missing the information needed to re-download it."
      );
      return;
    }

    const params = new URLSearchParams({
      relative_path: item.file_path,
    });

    if (item.analysis_id) {
      params.set(
        "analysis_id",
        item.analysis_id
      );
    } else {
      params.set(
        "upload_id",
        item.upload_id
      );
    }

    window.open(
      `${API_BASE}/api/download/file?${params.toString()}`,
      "_blank"
    );

    window.setTimeout(loadDownloads, 800);
  };

  const downloadProjectAgain = (item) => {
    if (!item.analysis_id && !item.upload_id) {
      setError(
        "This entry is missing the information needed to re-download it."
      );
      return;
    }

    const params = new URLSearchParams();

    if (item.analysis_id) {
      params.set(
        "analysis_id",
        item.analysis_id
      );
    } else {
      params.set(
        "upload_id",
        item.upload_id
      );
    }

    window.open(
      `${API_BASE}/api/download/project?${params.toString()}`,
      "_blank"
    );

    window.setTimeout(loadDownloads, 800);
  };

  const handleQuickDownloadProject = () => {
    const quickAnalysisId =
      quickAnalysis?.analysis_id ||
      analysisParam ||
      "";

    if (
      !quickAnalysisId &&
      !quickAnalysis?.upload_id
    ) {
      setError(
        "This analysis doesn't have enough project information to download. Try re-running the analysis first."
      );
      return;
    }

    setQuickDownloading(true);

    const params = new URLSearchParams();

    if (quickAnalysisId) {
      params.set(
        "analysis_id",
        quickAnalysisId
      );
    } else {
      params.set(
        "upload_id",
        quickAnalysis.upload_id
      );
    }

    window.open(
      `${API_BASE}/api/download/project?${params.toString()}`,
      "_blank"
    );

    window.setTimeout(() => {
      setQuickDownloading(false);
      loadDownloads();
    }, 900);
  };

  const removeRecord = async (id) => {
    try {
      const response = await fetch(
        `${API_BASE}/api/download/history/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error(
          "Could not remove this entry."
        );
      }

      setDownloads((prev) =>
        prev.filter(
          (item) => item.id !== id
        )
      );
    } catch (err) {
      console.error(
        "Remove download record error:",
        err
      );

      setError(
        err.message ||
        "Could not remove this entry."
      );
    }
  };


  /* ======================================================
     FILTER + SEARCH + SORT
  ====================================================== */

  const filteredDownloads = useMemo(() => {
    let result = [...downloads];

    const query = search.trim().toLowerCase();

    if (query) {
      result = result.filter((item) => {
        const fileName = String(
          item.file_name || ""
        ).toLowerCase();

        const projectName = String(
          item.project_name || ""
        ).toLowerCase();

        const filePath = String(
          item.file_path || ""
        ).toLowerCase();

        return (
          fileName.includes(query) ||
          projectName.includes(query) ||
          filePath.includes(query)
        );
      });
    }

    if (typeFilter !== "all") {
      result = result.filter(
        (item) =>
          item.download_type === typeFilter
      );
    }

    result.sort((a, b) => {
      if (sortBy === "oldest") {
        return (
          new Date(a.created_at || 0) -
          new Date(b.created_at || 0)
        );
      }

      if (sortBy === "name") {
        return String(
          a.file_name || ""
        ).localeCompare(
          String(b.file_name || "")
        );
      }

      return (
        new Date(b.created_at || 0) -
        new Date(a.created_at || 0)
      );
    });

    return result;
  }, [downloads, search, typeFilter, sortBy]);


  /* ======================================================
     STATS
  ====================================================== */

  const totalDownloads = downloads.length;

  const fileDownloads = downloads.filter(
    (item) => item.download_type === "file"
  ).length;

  const projectDownloads = downloads.filter(
    (item) => item.download_type === "project"
  ).length;

  const lastDownload = downloads.length
    ? formatDate(downloads[0].created_at)
    : "—";


  return (
    <div className="downloads-page">

      <Sidebar active="downloads" />

      <main className="downloads-main">

        <div className="downloads-glow glow-one" />
        <div className="downloads-glow glow-two" />


        {/* =================================================
            HEADER
        ================================================= */}

        <section className="downloads-header">

          <div>

            <div className="eyebrow">
              <span className="eyebrow-dot" />
              PROJECT EXPORTS
            </div>

            <h1>
              Your{" "}
              <span>Downloads</span>
            </h1>

            <p>
              Every file and project archive
              you've exported, saved and
              connected to your database.
            </p>

          </div>


          <button
            className="primary-button"
            onClick={() =>
              navigate("/new-analysis")
            }
          >
            <Icon name="sparkle" size={18} />
            New Analysis
          </button>

        </section>


        {/* =================================================
            QUICK DOWNLOAD (from ?analysis=ID)
        ================================================= */}

        {analysisParam && (

          <section className="quick-download-card">

            <div className="quick-icon">
              <Icon name="folder" size={24} />
            </div>

            <div className="quick-text">

              <span>
                LINKED ANALYSIS #{analysisParam}
              </span>

              <strong>
                {quickLoading
                  ? "Loading project details..."
                  : quickAnalysis?.project_name ||
                    "Project"}
              </strong>

              <p>
                {quickAnalysis
                  ? `Code quality score: ${
                      quickAnalysis.score ?? 0
                    }/100 · ${
                      quickAnalysis.files_analyzed ||
                      0
                    } files analyzed`
                  : "Download the complete, up-to-date project as a ZIP archive."}
              </p>

            </div>

            <button
              className="quick-download-btn"
              disabled={
                quickLoading ||
                quickDownloading ||
                !quickAnalysis?.upload_id
              }
              onClick={
                handleQuickDownloadProject
              }
            >
              <Icon name="download" size={16} />
              {quickDownloading
                ? "Preparing ZIP..."
                : "Download Full Project"}
            </button>

            <button
              className="quick-back-btn"
              onClick={() =>
                navigate(
                  `/analysis/${analysisParam}`
                )
              }
            >
              Back to Analysis
              <Icon name="arrow" size={14} />
            </button>

          </section>

        )}


        {/* =================================================
            STATS
        ================================================= */}

        <section className="downloads-stats">

          <div className="stat-card">
            <div className="stat-icon purple">
              <Icon name="download" size={20} />
            </div>
            <div>
              <span>Total Downloads</span>
              <strong>{totalDownloads}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon cyan">
              <Icon name="file" size={20} />
            </div>
            <div>
              <span>Files Downloaded</span>
              <strong>{fileDownloads}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              <Icon name="folder" size={20} />
            </div>
            <div>
              <span>Full Projects</span>
              <strong>{projectDownloads}</strong>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">
              <Icon name="clock" size={20} />
            </div>
            <div>
              <span>Last Download</span>
              <strong className="small-strong">
                {lastDownload}
              </strong>
            </div>
          </div>

        </section>


        {/* =================================================
            TOOLBAR
        ================================================= */}

        <section className="downloads-toolbar">

          <div className="search-box">
            <Icon name="search" size={18} />
            <input
              type="text"
              placeholder="Search files or projects..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>

          <div className="toolbar-control">
            <Icon name="filter" size={16} />
            <select
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(
                  event.target.value
                )
              }
            >
              <option value="all">
                All Types
              </option>
              <option value="file">
                Single Files
              </option>
              <option value="project">
                Full Projects
              </option>
            </select>
          </div>

          <select
            className="sort-select"
            value={sortBy}
            onChange={(event) =>
              setSortBy(event.target.value)
            }
          >
            <option value="newest">
              Newest first
            </option>
            <option value="oldest">
              Oldest first
            </option>
            <option value="name">
              File name
            </option>
          </select>

        </section>


        {/* =================================================
            ERROR
        ================================================= */}

        {error && (

          <div className="downloads-error">
            <div className="error-icon">
              <Icon name="alert" size={20} />
            </div>
            <div>
              <strong>
                Something went wrong
              </strong>
              <span>{error}</span>
            </div>
            <button onClick={loadDownloads}>
              Try Again
            </button>
          </div>

        )}


        {/* =================================================
            LOADING
        ================================================= */}

        {loading && (

          <div className="downloads-grid">
            {[1, 2, 3, 4].map((item) => (
              <div
                className="downloads-skeleton"
                key={item}
              >
                <div className="skeleton-line large" />
                <div className="skeleton-line" />
                <div className="skeleton-line small" />
              </div>
            ))}
          </div>

        )}


        {/* =================================================
            EMPTY (only when there is truly nothing —
            no download log AND no analyzed projects)
        ================================================= */}

        {!loading &&
          !projectsLoading &&
          !error &&
          downloads.length === 0 &&
          projects.length === 0 && (

            <div className="empty-downloads">
              <div className="empty-icon">
                <Icon name="download" size={30} />
              </div>
              <h2>No downloads yet</h2>
              <p>
                Run an analysis, apply an AI suggestion, or export a project and it will show up here, backed by your database.
              </p>
              <button
                className="primary-button"
                onClick={() =>
                  navigate("/new-analysis")
                }
              >
                Start New Analysis
              </button>
            </div>

          )}


        {/* =================================================
            NO MATCH FOR CURRENT FILTERS
            (there IS a download log, just nothing
            matches search / filter right now)
        ================================================= */}

        {!loading &&
          !error &&
          downloads.length > 0 &&
          filteredDownloads.length === 0 && (

            <div className="empty-downloads">
              <div className="empty-icon">
                <Icon name="download" size={30} />
              </div>
              <h2>No matches</h2>
              <p>
                No downloads match your current search or filters.
              </p>
            </div>

          )}


        {/* =================================================
            DOWNLOAD LIST
        ================================================= */}

        {!loading && filteredDownloads.length > 0 && (

          <section className="downloads-list">

            <div className="results-header">
              <div>
                <span>DOWNLOAD RECORDS</span>
                <strong>
                  {filteredDownloads.length}{" "}
                  {filteredDownloads.length === 1
                    ? "entry"
                    : "entries"}
                </strong>
              </div>
              <span className="latest-label">
                Synced with your database
              </span>
            </div>

            <div className="downloads-grid">

              {filteredDownloads.map(
                (item, index) => (

                  <article
                    className="download-card"
                    key={item.id}
                    style={{
                      animationDelay: `${
                        index * 60
                      }ms`,
                    }}
                  >

                    <div className="dl-card-top">

                      <div
                        className={`dl-mark ${
                          item.download_type ===
                          "project"
                            ? "project"
                            : "file"
                        }`}
                      >
                        <Icon
                          name={
                            item.download_type ===
                            "project"
                              ? "folder"
                              : "file"
                          }
                          size={19}
                        />
                      </div>

                      <div className="dl-title">
                        <h3>
                          {item.file_name ||
                            "Unnamed file"}
                        </h3>
                        <span>
                          {item.project_name ||
                            "Unknown project"}
                        </span>
                      </div>

                      <span
                        className={`type-badge ${item.download_type}`}
                      >
                        {item.download_type ===
                        "project"
                          ? "ZIP"
                          : "FILE"}
                      </span>

                    </div>

                    {item.file_path && (
                      <div className="dl-path">
                        {item.file_path}
                      </div>
                    )}

                    <div className="dl-meta">
                      <Icon name="clock" size={13} />
                      <span>
                        {formatDate(
                          item.created_at
                        )}
                      </span>

                      {item.analysis_id && (
                        <>
                          <span className="meta-separator">
                            •
                          </span>
                          <span>
                            Analysis #
                            {item.analysis_id}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="dl-actions">

                      <button
                        className="dl-action-btn primary"
                        onClick={() =>
                          item.download_type ===
                          "project"
                            ? downloadProjectAgain(
                                item
                              )
                            : downloadFileAgain(
                                item
                              )
                        }
                      >
                        <Icon
                          name="download"
                          size={14}
                        />
                        Download Again
                      </button>

                      {item.analysis_id && (
                        <button
                          className="dl-action-btn"
                          onClick={() =>
                            navigate(
                              `/analysis/${item.analysis_id}`
                            )
                          }
                        >
                          View Analysis
                        </button>
                      )}

                      <button
                        className="dl-action-btn danger"
                        onClick={() =>
                          removeRecord(item.id)
                        }
                        aria-label="Remove from history"
                      >
                        <Icon name="trash" size={14} />
                      </button>

                    </div>

                  </article>

                )
              )}

            </div>

          </section>

        )}


        {/* =================================================
            ALL PROJECTS
            (every analyzed project, always downloadable —
            not just entries that were downloaded before)
        ================================================= */}

        {!projectsLoading &&
          projects.length > 0 && (

            <section className="all-projects-section">

              <div className="results-header">
                <div>
                  <span>YOUR PROJECTS</span>
                  <strong>
                    {projects.length}{" "}
                    {projects.length === 1
                      ? "project"
                      : "projects"}
                  </strong>
                </div>
                <span className="latest-label">
                  Every analysis, downloadable anytime
                </span>
              </div>

              <div className="all-projects-grid">

                {projects.map((project, index) => {

                  const cardId =
                    project.analysis_id ||
                    project.id;

                  const isDownloading =
                    downloadingProjectId ===
                    cardId;

                  return (

                    <article
                      className="project-download-card"
                      key={cardId}
                      style={{
                        animationDelay: `${
                          index * 45
                        }ms`,
                      }}
                    >

                      <div className="pd-top">

                        <div className="pd-mark">
                          <Icon
                            name="folder"
                            size={18}
                          />
                        </div>

                        <div className="pd-title">
                          <h3>
                            {project.project_name ||
                              "Unnamed Project"}
                          </h3>
                          <span>
                            Analysis #{cardId} ·{" "}
                            {formatDate(
                              project.created_at
                            )}
                          </span>
                        </div>

                        <span className="pd-score">
                          {Number(
                            project.score || 0
                          )}
                          /100
                        </span>

                      </div>

                      <div className="pd-actions">

                        <button
                          className="pd-download-btn"
                          disabled={
                            isDownloading ||
                            !project.upload_id
                          }
                          title={
                            !project.upload_id
                              ? "This project was analyzed before download tracking was added — re-run the analysis to enable downloads."
                              : ""
                          }
                          onClick={() =>
                            handleDownloadProjectItem(
                              project
                            )
                          }
                        >
                          <Icon
                            name="download"
                            size={14}
                          />
                          {isDownloading
                            ? "Preparing..."
                            : project.upload_id
                            ? "Download"
                            : "Unavailable"}
                        </button>

                        <button
                          className="pd-view-btn"
                          onClick={() =>
                            navigate(
                              `/analysis/${cardId}`
                            )
                          }
                        >
                          View
                        </button>

                      </div>

                    </article>

                  );
                })}

              </div>

            </section>

          )}

      </main>

    </div>
  );
}