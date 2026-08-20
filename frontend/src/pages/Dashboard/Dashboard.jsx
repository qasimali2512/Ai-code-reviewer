import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import "./Dashboard.css";

import Sidebar from "../../components/Sidebar/Sidebar";

import {
  dashboardAPI,
  projectAPI,
} from "../../services/api";


/* =========================================================
   ICON
========================================================= */

const Icon = ({
  name,
  size = 22,
}) => {

  const paths = {

    home: (
      <>
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V21h14V9.5" />
        <path d="M9 21v-7h6v7" />
      </>
    ),

    folder: (
      <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4H10l2 2h6.5A2.5 2.5 0 0 1 21 8.5v9A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z" />
    ),

    plus: (
      <>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </>
    ),

    github: (
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3.3-.4 6.7-1.6 6.7-7A5.4 5.4 0 0 0 19.3 4 5 5 0 0 0 19.2.5S17.9.1 15 2a13.4 13.4 0 0 0-6 0C6.1.1 4.8.5 4.8.5A5 5 0 0 0 4.7 4a5.4 5.4 0 0 0-1.4 3.5c0 5.4 3.4 6.6 6.7 7A4.8 4.8 0 0 0 9 18v4" />
    ),

    history: (
      <>
        <path d="M3 12a9 9 0 1 0 3-6.7" />
        <path d="M3 4v6h6" />
        <path d="M12 7v5l3 2" />
      </>
    ),

    sparkle: (
      <>
        <path d="m12 3-1.4 5.6L5 10l5.6 1.4L12 17l1.4-5.6L19 10l-5.6-1.4z" />
        <path d="m19 16-.7 2.3L16 19l2.3.7L19 22l.7-2.3z" />
      </>
    ),

    download: (
      <>
        <path d="M12 3v12" />
        <path d="m7 10 5 5 5-5" />
        <path d="M4 20h16" />
      </>
    ),

    settings: (
      <>
        <circle
          cx="12"
          cy="12"
          r="3"
        />

        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.2h-2.6v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H4v-2.6h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5V4h2.6v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2v2.6h-.2a1.7 1.7 0 0 0-1.5 1.3Z" />
      </>
    ),

    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),

    chart: (
      <>
        <path d="M4 19V5" />
        <path d="M4 19h17" />
        <path d="m7 15 4-5 3 3 5-7" />
      </>
    ),

    shield: (
      <>
        <path d="M12 3 20 6v6c0 5-3.4 8.2-8 10-4.6-1.8-8-5-8-10V6z" />
        <path d="M12 8v5" />
        <path d="M12 16h.01" />
      </>
    ),

    file: (
      <>
        <path d="M6 2h8l5 5v15H6z" />
        <path d="M14 2v6h6" />
        <path d="M9 13h6M9 17h6" />
      </>
    ),

    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),

    menu: (
      <>
        <path d="M4 7h16" />
        <path d="M4 12h16" />
        <path d="M4 17h16" />
      </>
    ),
  };


  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
};


/* =========================================================
   WAVE
========================================================= */

const Wave = ({
  color = "cyan",
}) => (

  <svg
    className={`stat-wave ${color}`}
    viewBox="0 0 180 40"
    preserveAspectRatio="none"
  >
    <path d="M0 26 C18 12, 25 34, 42 25 S65 8, 80 24 S103 36, 117 25 S138 13, 151 27 S170 31, 180 21" />
  </svg>
);


/* =========================================================
   HELPERS
========================================================= */

function formatTrend(value) {

  const number =
    Number(value || 0);

  if (number === 0) {
    return "0%";
  }

  return `${number > 0 ? "+" : ""}${number}%`;
}


function formatDate(value) {

  if (!value) {
    return "—";
  }

  const date =
    new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString(
    undefined,
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    }
  );
}


function statusLabel(status) {

  if (!status) {
    return "Pending";
  }

  return status
    .replaceAll("_", " ")
    .replace(
      /\b\w/g,
      (letter) =>
        letter.toUpperCase()
    );
}


/* =========================================================
   DASHBOARD
========================================================= */

function Dashboard() {

  const navigate =
    useNavigate();


  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [data, setData] =
    useState(null);


  /* =======================================================
     LOAD DASHBOARD
  ======================================================= */

  const loadDashboard =
    async () => {

      try {

        setLoading(true);
        setError("");

        const result =
          await dashboardAPI.get();

        /*
         * Load the complete project list directly from the
         * existing Projects endpoint as well. Dashboard
         * statistics and the project cards therefore stay
         * synchronized with the real database.
         */
        try {
          const projectResult =
            await projectAPI.getAll();

          result.recent_projects =
            Array.isArray(
              projectResult?.projects
            )
              ? projectResult.projects
              : result.recent_projects || [];

          if (projectResult?.stats) {
            result.stats = {
              ...(result.stats || {}),
              ...projectResult.stats,
            };
          }
        } catch (projectError) {
          console.warn(
            "Dashboard project refresh warning:",
            projectError
          );
        }

        setData(result);

        if (result.user) {

          localStorage.setItem(
            "user",
            JSON.stringify(
              result.user
            )
          );

          window.dispatchEvent(
            new Event("user-updated")
          );
        }

      } catch (err) {

        const status =
          err.response?.status;

        if (status === 401) {

          navigate(
            "/login",
            {
              replace: true,
            }
          );

          return;
        }

        setError(
          err.response?.data?.detail ||
          "Unable to load dashboard data."
        );

      } finally {

        setLoading(false);
      }
    };


  useEffect(() => {

    loadDashboard();

  }, []);


  /* =======================================================
     REFRESH AFTER OTHER APP ACTIONS
  ======================================================= */

  useEffect(() => {

    const refresh =
      () => loadDashboard();

    window.addEventListener(
      "dashboard-refresh",
      refresh
    );

    return () => {

      window.removeEventListener(
        "dashboard-refresh",
        refresh
      );

    };

  }, []);


  /* =======================================================
     DERIVED DATA
  ======================================================= */

  const user =
    data?.user || {};

  const stats =
    data?.stats || {};

  const quality =
    data?.quality || {};

  const trends =
    stats.trends || {};

  const projects =
    data?.recent_projects || [];

  const analyses =
    (data?.recent_analyses || [])
      .slice(0, 5);


  const hasData =
    Boolean(data);


  const qualityMessage =
    quality.score >= 85
      ? "Excellent quality"
      : quality.score >= 70
        ? "Good quality"
        : quality.score > 0
          ? "Needs improvement"
          : "No quality data yet";


  const initials =
    (
      user.name ||
      "U"
    )
      .trim()
      .charAt(0)
      .toUpperCase();


  const notificationCount =
    Number(
      stats.security_issues || 0
    );


  const qualityMetrics =
    useMemo(
      () => [
        {
          name: "Maintainability",
          value:
            Number(
              quality.maintainability || 0
            ),
          description:
            "Code structure and readability",
        },

        {
          name: "Reliability",
          value:
            Number(
              quality.reliability || 0
            ),
          description:
            "Analysis completion and stability",
        },

        {
          name: "Security",
          value:
            Number(
              quality.security || 0
            ),
          description:
            "Security health of analyzed files",
        },

        {
          name: "Technical Debt",
          value:
            Number(
              quality.technical_debt || 0
            ),
          description:
            "Estimated complexity pressure",
          warning: true,
        },
      ],
      [quality]
    );


  /* =======================================================
     LOADING
  ======================================================= */

  if (loading) {

    return (

      <div className="dashboard">

        <Sidebar
          active="dashboard"
        />

        <main className="dashboard-main">

          <div className="dashboard-loading">

            <div className="dashboard-spinner" />

            <strong>
              Loading dashboard...
            </strong>

            <span>
              Syncing your projects and analyses.
            </span>

          </div>

        </main>

      </div>
    );
  }


  /* =======================================================
     ERROR
  ======================================================= */

  if (error && !hasData) {

    return (

      <div className="dashboard">

        <Sidebar
          active="dashboard"
        />

        <main className="dashboard-main">

          <div className="dashboard-error">

            <div className="dashboard-error-icon">
              !
            </div>

            <h2>
              Dashboard unavailable
            </h2>

            <p>
              {error}
            </p>

            <button
              className="dashboard-retry"
              onClick={
                loadDashboard
              }
            >
              Try again
            </button>

          </div>

        </main>

      </div>
    );
  }


  /* =======================================================
     RENDER
  ======================================================= */

  return (

    <div className="dashboard">

      <Sidebar
        active="dashboard"
      />


      <main className="dashboard-main">


        {/* =================================================
           TOPBAR
        ================================================= */}

        <header className="topbar">

          <button
            className="mobile-menu"
            aria-label="Open menu"
            type="button"
          >
            <Icon
              name="menu"
              size={28}
            />
          </button>


          <div className="topbar-actions">

            <button
              className="notification"
              aria-label={
                notificationCount
                  ? `${notificationCount} security issues`
                  : "Notifications"
              }
              type="button"
              onClick={() =>
                navigate(
                  "/history"
                )
              }
            >

              <Icon
                name="bell"
                size={25}
              />

              {notificationCount > 0 && (
                <span />
              )}

            </button>


            <button
              className="top-avatar-button"
              type="button"
              onClick={() =>
                navigate(
                  "/settings"
                )
              }
              aria-label="Open settings"
            >

              <div className="top-avatar">
                {initials}
              </div>

            </button>

          </div>

        </header>


        {/* =================================================
           DECORATIVE WAVE
        ================================================= */}

        <div className="decorative-wave top-wave">

          <span />
          <span />
          <span />

        </div>


        {/* =================================================
           WELCOME
        ================================================= */}

        <section className="welcome-section">

          <div>

            <h1>
              Welcome back,{" "}
              {user.name || "User"}!
              {" "}
              <span>👋</span>
            </h1>

            <p>
              Analyze your code, discover issues,
              and improve your projects with AI.
            </p>

          </div>


          <button
            className="dashboard-refresh"
            onClick={
              loadDashboard
            }
            type="button"
          >
            Refresh
          </button>

        </section>


        {/* =================================================
           ERROR BANNER
        ================================================= */}

        {error && (
          <div className="dashboard-inline-error">

            <span>
              {error}
            </span>

            <button
              type="button"
              onClick={
                loadDashboard
              }
            >
              Retry
            </button>

          </div>
        )}


        {/* =================================================
           STATISTICS
        ================================================= */}

        <section className="stats-grid">


          {/* Projects */}

          <div
            className="stat-card clickable-card"
            onClick={() =>
              navigate(
                "/projects"
              )
            }
          >

            <div className="stat-icon cyan">
              <Icon
                name="folder"
                size={28}
              />
            </div>

            <div className="stat-content">

              <span>
                Projects
              </span>

              <strong>
                {stats.projects || 0}
              </strong>

              <small>
                Total projects
              </small>

            </div>

            <div className="stat-bottom">

              <Wave color="cyan" />

              <span className="percentage cyan-text">
                ⌃{" "}
                {formatTrend(
                  trends.projects
                )}
              </span>

            </div>

          </div>


          {/* Analyses */}

          <div
            className="stat-card clickable-card"
            onClick={() =>
              navigate(
                "/history"
              )
            }
          >

            <div className="stat-icon purple">
              <Icon
                name="chart"
                size={28}
              />
            </div>

            <div className="stat-content">

              <span>
                Analyses
              </span>

              <strong>
                {stats.analyses || 0}
              </strong>

              <small>
                Total analyses
              </small>

            </div>

            <div className="stat-bottom">

              <Wave color="purple" />

              <span className="percentage purple-text">
                ⌃{" "}
                {formatTrend(
                  trends.analyses
                )}
              </span>

            </div>

          </div>


          {/* Files */}

          <div className="stat-card">

            <div className="stat-icon blue">
              <Icon
                name="file"
                size={28}
              />
            </div>

            <div className="stat-content">

              <span>
                Files analyzed
              </span>

              <strong>
                {stats.files_analyzed || 0}
              </strong>

              <small>
                Total files
              </small>

            </div>

            <div className="stat-bottom">

              <Wave color="blue" />

              <span className="percentage blue-text">
                ⌃{" "}
                {formatTrend(
                  trends.files_analyzed
                )}
              </span>

            </div>

          </div>


          {/* Security */}

          <div
            className="stat-card clickable-card"
            onClick={() =>
              navigate(
                "/history"
              )
            }
          >

            <div className="stat-icon orange">
              <Icon
                name="shield"
                size={28}
              />
            </div>

            <div className="stat-content">

              <span>
                Security issues
              </span>

              <strong>
                {stats.security_issues || 0}
              </strong>

              <small>
                Total security issues
              </small>

            </div>

            <div className="stat-bottom">

              <Wave color="orange" />

              <span className="percentage orange-text">
                ⌃{" "}
                {formatTrend(
                  trends.security_issues
                )}
              </span>

            </div>

          </div>

        </section>


        {/* =================================================
           GET STARTED
        ================================================= */}

        <section className="get-started-panel">


          {/* Code illustration */}

          <div className="code-illustration">

            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />

            <div className="code-window">

              <div className="window-top">

                <span />
                <span />
                <span />

              </div>


              <div className="code-lines">

                <div>
                  <i>01</i>
                  <b>const</b> analyze =
                  {" "}
                  <em>async</em> () =&gt; {"{"}
                </div>

                <div>
                  <i>02</i>
                  &nbsp;&nbsp;const result =
                  {" "}
                  <b>await</b>
                </div>

                <div>
                  <i>03</i>
                  &nbsp;&nbsp;reviewCode(project);
                </div>

                <div>
                  <i>04</i>
                  &nbsp;&nbsp;return result;
                </div>

                <div>
                  <i>05</i>
                </div>

                <div>
                  <i>06</i>
                  {"}"}
                </div>

              </div>

            </div>


            <div className="code-platform">
              <span />
            </div>

          </div>


          {/* Text */}

          <div className="started-copy">

            <span className="eyebrow">
              GET STARTED
            </span>

            <h2>
              Analyze your code with AI
            </h2>

            <p>
              Find bugs, security issues,
              code smells, and get smart
              suggestions to improve your
              code quality.
            </p>

          </div>


          {/* Quick actions */}

          <div className="quick-actions">

            <Link
              to="/new-analysis"
              className="quick-card new-analysis"
            >

              <div className="quick-icon">
                <Icon
                  name="plus"
                  size={25}
                />
              </div>

              <h3>
                New Analysis
              </h3>

              <p>
                Upload or select
                <br />
                a project
              </p>

              <span className="quick-arrow">
                <Icon
                  name="arrow"
                  size={19}
                />
              </span>

            </Link>


            <Link
              to="/github"
              className="quick-card github-card"
            >

              <div className="quick-icon github-icon">
                <Icon
                  name="github"
                  size={23}
                />
              </div>

              <h3>
                Analyze GitHub
              </h3>

              <p>
                Connect and analyze
                <br />
                a repository
              </p>

              <span className="quick-arrow">
                <Icon
                  name="arrow"
                  size={19}
                />
              </span>

            </Link>

          </div>

        </section>


        {/* =================================================
           CODE QUALITY
        ================================================= */}

        <section className="code-quality-panel">

          <div className="quality-heading">

            <div>

              <span className="eyebrow">
                CODE QUALITY
              </span>

              <h2>
                Code Quality Overview
              </h2>

              <p>
                Get a quick overview of your
                code health from your analyses.
              </p>

            </div>


            <button
              className="view-all"
              type="button"
              onClick={() =>
                navigate(
                  "/history"
                )
              }
            >
              View report

              <Icon
                name="arrow"
                size={16}
              />

            </button>

          </div>


          <div className="quality-body">


            {/* Score */}

            <div className="quality-score">

              <div
                className="score-ring"
                style={{
                  "--score":
                    `${quality.score || 0}%`,
                }}
              >

                <strong>
                  {quality.score || 0}
                </strong>

                <span>
                  Quality Score
                </span>

              </div>


              <div className="quality-summary">

                <h3>
                  {qualityMessage}
                </h3>

                <p>
                  {quality.score
                    ? "Your latest stored analysis metrics are being used to calculate this score."
                    : "Run your first code analysis to build your quality profile."
                  }
                </p>

                <button
                  className="review-link"
                  type="button"
                  onClick={() =>
                    navigate(
                      "/history"
                    )
                  }
                >
                  Review details

                  <Icon
                    name="arrow"
                    size={15}
                  />

                </button>

              </div>

            </div>


            {/* Metrics */}

            <div className="quality-metrics">

              {qualityMetrics.map(
                (metric) => (

                  <div
                    className="quality-metric"
                    key={metric.name}
                  >

                    <div className="metric-row">

                      <span>
                        {metric.name}
                      </span>

                      <strong
                        className={
                          metric.warning
                            ? "warning"
                            : ""
                        }
                      >
                        {metric.value}%
                      </strong>

                    </div>

                    <div
                      className={
                        `metric-bar ${
                          metric.warning
                            ? "warning-bar"
                            : ""
                        }`
                      }
                    >

                      <span
                        style={{
                          width:
                            `${metric.value}%`,
                        }}
                      />

                    </div>

                    <small>
                      {metric.description}
                    </small>

                  </div>

                )
              )}

            </div>

          </div>

        </section>


        {/* =================================================
           BOTTOM GRID
        ================================================= */}

        <section className="bottom-grid">


          {/* =================================================
             RECENT ANALYSES
          ================================================= */}

          <div className="content-card recent-analysis-card">


            <div className="card-header">

              <div className="header-title">

                <div className="header-icon purple-outline">

                  <Icon
                    name="chart"
                    size={22}
                  />

                </div>

                <div>
                  <h2>
                    Recent Analyses
                  </h2>
                  <span className="recent-count">
                    Latest 5
                  </span>
                </div>

              </div>


              <Link
                to="/history"
                className="view-all"
              >
                View all

                <Icon
                  name="arrow"
                  size={16}
                />

              </Link>

            </div>


            {analyses.length === 0 ? (

              <div className="empty-state">

                <div className="empty-visual analysis-visual">

                  <div className="analysis-circle">
                    <span />
                  </div>

                  <i />
                  <i />
                  <i />

                </div>

                <h3>
                  No analysis history
                </h3>

                <p>
                  Your recent code analysis
                  results will appear here.
                </p>

                <Link
                  to="/new-analysis"
                  className="outline-btn purple-btn"
                >
                  Start Analysis
                </Link>

              </div>

            ) : (

              <div className="dashboard-list">

                {analyses.map(
                  (analysis) => (

                    <Link
                      key={analysis.id}
                      to={`/analysis/${analysis.id}`}
                      className="dashboard-analysis-row"
                    >

                      <div className="analysis-score-mini">

                        {analysis.score ?? "—"}

                      </div>

                      <div className="dashboard-row-copy">

                        <strong>
                          {analysis.project_name}
                        </strong>

                        <span>
                          {statusLabel(
                            analysis.status
                          )}
                          {" • "}
                          {analysis.files_analyzed || 0}
                          {" files • "}
                          {formatDate(
                            analysis.created_at
                          )}
                        </span>

                      </div>

                      <div className="analysis-row-issues">

                        {analysis.security_issues || 0}

                        <small>
                          security
                        </small>

                      </div>

                      <Icon
                        name="arrow"
                        size={17}
                      />

                    </Link>

                  )
                )}

              </div>

            )}

          </div>

        </section>


      </main>

    </div>
  );
}


export default Dashboard;