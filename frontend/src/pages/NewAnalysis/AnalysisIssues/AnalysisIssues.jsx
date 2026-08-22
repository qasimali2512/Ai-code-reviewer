import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Sidebar from "../../../components/Sidebar/Sidebar";
import "./AnalysisIssues.css";


/* =========================================================
   ICON
========================================================= */

const Icon = ({ name, size = 22 }) => {

  const paths = {

    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),

    filter: (
      <>
        <path d="M4 6h16" />
        <path d="M7 12h10" />
        <path d="M10 18h4" />
      </>
    ),

    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),

    back: (
      <>
        <path d="M19 12H5" />
        <path d="m11 18-6-6 6-6" />
      </>
    ),

    bug: (
      <>
        <rect
          x="7"
          y="6"
          width="10"
          height="13"
          rx="5"
        />

        <path d="M9 3v3" />
        <path d="M15 3v3" />

        <path d="M4 10h3" />
        <path d="M17 10h3" />

        <path d="M4 15h3" />
        <path d="M17 15h3" />

        <path d="M12 6v13" />
      </>
    ),

    shield: (
      <>
        <path d="M12 3 20 6v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),

    warning: (
      <>
        <path d="M12 4 21 20H3z" />
        <path d="M12 9v5" />
        <circle cx="12" cy="17" r="0.7" fill="currentColor" />
      </>
    ),

    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5" />
        <circle cx="12" cy="8" r="0.7" fill="currentColor" />
      </>
    ),

    file: (
      <>
        <path d="M6 3h8l4 4v14H6z" />
        <path d="M14 3v5h5" />
        <path d="M9 13h6" />
        <path d="M9 17h4" />
      </>
    ),

    code: (
      <>
        <path d="m9 7-5 5 5 5" />
        <path d="m15 7 5 5-5 5" />
      </>
    ),

    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 2.5 2.5L16 9" />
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
    >
      {paths[name]}
    </svg>
  );
};


/* =========================================================
   ISSUE CARD
========================================================= */

function IssueCard({ issue, onSolveWithAI, fixing, fixError }) {

  const severity =
    (issue.severity || "medium").toLowerCase();

  const status =
    (issue.status || "open").toLowerCase();


  const severityClass =
    severity === "critical"
      ? "critical"
      : severity === "high"
        ? "high"
        : severity === "medium"
          ? "medium"
          : "low";


  return (
    <div className="issue-card">

      <div className="issue-card-top">

        <div className="issue-main-info">

          <div
            className={`issue-severity-icon ${severityClass}`}
          >

            {severity === "critical" ||
            severity === "high" ? (

              <Icon name="shield" size={20} />

            ) : severity === "medium" ? (

              <Icon name="warning" size={20} />

            ) : (

              <Icon name="info" size={20} />

            )}

          </div>


          <div className="issue-title-area">

            <div className="issue-meta">

              <span
                className={`severity-badge ${severityClass}`}
              >
                {severity.toUpperCase()}
              </span>

              <span className="issue-category">
                {issue.category || "Code Quality"}
              </span>

            </div>


            <h3>
              {issue.message || "Code issue detected"}
            </h3>


            <div className="issue-location">

              <Icon name="file" size={15} />

              <span>
                {issue.file_path || "Unknown file"}
              </span>

              {issue.line_number && (
                <>
                  <span className="location-divider">
                    :
                  </span>

                  <span>
                    {issue.line_number}
                  </span>
                </>
              )}

            </div>

          </div>

        </div>


        <div className="issue-card-actions">

          {status === "open" && (

            <button
              className="issue-ai-fix-btn"
              disabled={fixing}
              onClick={() =>
                onSolveWithAI(issue)
              }
            >

              {fixing ? (
                <>
                  <span className="ai-fix-spinner" />
                  Fixing with AI...
                </>
              ) : (
                <>
                  <Icon name="code" size={15} />
                  Solve with AI
                </>
              )}

            </button>

          )}

          {status === "resolved" && (

            <span className="issue-status-pill resolved">
              <Icon name="check" size={14} />
              Fixed by AI
            </span>

          )}

        </div>

      </div>


      {fixError && (

        <div className="issue-fix-error">
          {fixError}
        </div>

      )}


      {issue.recommendation && (

        <div className="issue-recommendation">

          <div className="recommendation-icon">

            <Icon
              name="code"
              size={17}
            />

          </div>

          <div>

            <span>
              RECOMMENDATION
            </span>

            <p>
              {issue.recommendation}
            </p>

          </div>

        </div>

      )}

    </div>
  );
}


/* =========================================================
   MAIN PAGE
========================================================= */

function AnalysisIssues() {

  const { analysisId } = useParams();


  const navigate = useNavigate();


  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  const [search, setSearch] = useState("");

  const [severity, setSeverity] = useState("all");

  const [category, setCategory] = useState("all");

  const [statusTab, setStatusTab] = useState("open");

  const [fixingId, setFixingId] = useState(null);

  const [fixErrors, setFixErrors] = useState({});

  const [fixingAll, setFixingAll] = useState(false);

  const [fixAllSummary, setFixAllSummary] = useState(null);

  const [liveScore, setLiveScore] = useState(null);


  const API_BASE =
    import.meta.env.VITE_API_URL ||
    "http://127.0.0.1:8000";


  /* =====================================================
     SOLVE ONE STATIC ISSUE WITH AI
     Real fix: edits the actual file on disk, re-runs
     analysis, updates the quality score, and persists
     everything to the database.
  ===================================================== */

  const handleSolveWithAI = async (issue) => {

    try {

      setFixingId(issue.id);

      setFixErrors((prev) => ({
        ...prev,
        [issue.id]: null,
      }));

      const response = await fetch(
        `${API_BASE}/api/static-issues/${issue.id}/ai-fix`,
        {
          method: "POST",
        }
      );

      const result = await response
        .json()
        .catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.detail ||
          "AI could not fix this issue."
        );
      }

      setData((prev) => {

        if (!prev) {
          return prev;
        }

        return {
          ...prev,
          issues: (prev.issues || []).map((item) =>
            item.id === issue.id
              ? { ...item, status: "resolved" }
              : item
          ),
        };

      });

      if (typeof result.score === "number") {
        setLiveScore(result.score);
      }

    } catch (err) {

      setFixErrors((prev) => ({
        ...prev,
        [issue.id]:
          err.message ||
          "AI could not fix this issue.",
      }));

    } finally {

      setFixingId(null);

    }

  };


  /* =====================================================
     SOLVE ALL OPEN STATIC ISSUES WITH AI (Accept All)
  ===================================================== */

  const handleFixAllWithAI = async () => {

    try {

      setFixingAll(true);

      setFixAllSummary(null);

      const response = await fetch(
        `${API_BASE}/api/static-issues/analysis/${analysisId}/ai-fix-all`,
        {
          method: "POST",
        }
      );

      const result = await response
        .json()
        .catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.detail ||
          "AI could not fix these issues."
        );
      }

      const failedIds = new Set(
        (result.failures || []).map(
          (item) => item.issue_id
        )
      );

      setData((prev) => {

        if (!prev) {
          return prev;
        }

        return {
          ...prev,
          issues: (prev.issues || []).map((item) =>
            item.status === "open" &&
            !failedIds.has(item.id)
              ? { ...item, status: "resolved" }
              : item
          ),
        };

      });

      if (typeof result.score === "number") {
        setLiveScore(result.score);
      }

      setFixAllSummary(result);

    } catch (err) {

      setFixAllSummary({
        success: false,
        message:
          err.message ||
          "AI could not fix these issues.",
      });

    } finally {

      setFixingAll(false);

    }

  };


  /* =====================================================
     LOAD ISSUES
  ===================================================== */

  useEffect(() => {

    const loadIssues = async () => {

      try {

        setLoading(true);

        setError("");


        const response = await fetch(
          `${API_BASE}/api/analyses/${analysisId}/issues`
        );


        if (!response.ok) {

          throw new Error(
            "Failed to load analysis issues."
          );

        }


        const result =
          await response.json();


        setData(result);

        if (typeof result?.analysis?.score === "number") {
          setLiveScore(result.analysis.score);
        }

      } catch (err) {

        setError(
          err.message ||
          "Something went wrong."
        );

      } finally {

        setLoading(false);

      }

    };


    if (analysisId) {

      loadIssues();

    }

  }, [analysisId]);


  /* =====================================================
     FILTER DATA
  ===================================================== */

  const issues =
    data?.issues || [];


  const filteredIssues = useMemo(() => {

    return issues.filter((issue) => {

      const issueStatus =
        (issue.status || "open").toLowerCase();

      const matchesStatusTab =
        statusTab === "all" ||
        issueStatus === statusTab;

      if (!matchesStatusTab) {
        return false;
      }

      const text =
        `${issue.message || ""}
         ${issue.file_path || ""}
         ${issue.category || ""}`
          .toLowerCase();


      const matchesSearch =
        text.includes(
          search.toLowerCase()
        );


      const matchesSeverity =
        severity === "all" ||
        (issue.severity || "")
          .toLowerCase() === severity;


      const matchesCategory =
        category === "all" ||
        (issue.category || "")
          .toLowerCase() === category;


      return (
        matchesSearch &&
        matchesSeverity &&
        matchesCategory
      );

    });

  }, [
    issues,
    search,
    severity,
    category,
    statusTab,
  ]);


  /* =====================================================
     STATUS TAB COUNTS
  ===================================================== */

  const statusCounts = useMemo(() => {

    return {
      open: issues.filter(
        (i) => (i.status || "open").toLowerCase() === "open"
      ).length,
      resolved: issues.filter(
        (i) => (i.status || "").toLowerCase() === "resolved"
      ).length,
    };

  }, [issues]);


  /* =====================================================
     STATISTICS
  ===================================================== */

  const stats = useMemo(() => {

    // These header counters represent currently ACTIVE
    // (open) problems — resolved/ignored issues have
    // their own tab and shouldn't inflate these numbers.

    const openIssues = issues.filter(
      (i) => (i.status || "open").toLowerCase() === "open"
    );

    return {

      total: openIssues.length,

      critical: openIssues.filter(
        i =>
          (i.severity || "")
            .toLowerCase() === "critical"
      ).length,

      high: openIssues.filter(
        i =>
          (i.severity || "")
            .toLowerCase() === "high"
      ).length,

      medium: openIssues.filter(
        i =>
          (i.severity || "")
            .toLowerCase() === "medium"
      ).length,

      low: openIssues.filter(
        i =>
          (i.severity || "")
            .toLowerCase() === "low"
      ).length,

    };

  }, [issues]);


  /* =====================================================
     CATEGORIES
  ===================================================== */

  const categories = useMemo(() => {

    return [
      ...new Set(
        issues
          .map(i => i.category)
          .filter(Boolean)
      ),
    ];

  }, [issues]);


  /* =====================================================
     LOADING
  ===================================================== */

  if (loading) {

    return (

      <div className="issues-page">

        <Sidebar active="new-analysis" />

        <main className="issues-main">

          <div className="issues-loading">

            <div className="loading-ring" />

            <h2>
              Loading issues...
            </h2>

            <p>
              Fetching detected problems
              from your analysis.
            </p>

          </div>

        </main>

      </div>

    );

  }


  /* =====================================================
     ERROR
  ===================================================== */

  if (error) {

    return (

      <div className="issues-page">

        <Sidebar active="new-analysis" />

        <main className="issues-main">

          <div className="issues-error">

            <div className="error-icon">

              <Icon
                name="warning"
                size={32}
              />

            </div>

            <h2>
              Unable to load issues
            </h2>

            <p>
              {error}
            </p>

            <button
              onClick={() =>
                navigate(
                  `/analysis/${analysisId}`
                )
              }
            >

              <Icon
                name="back"
                size={18}
              />

              Back to Analysis

            </button>

          </div>

        </main>

      </div>

    );

  }


  /* =====================================================
     PAGE
  ===================================================== */

  return (

    <div className="issues-page">

      <Sidebar active="new-analysis" />


      <main className="issues-main">


        {/* =================================================
            TOP BAR
        ================================================= */}

        <div className="issues-topbar">

          <button
            className="issues-back-btn"
            onClick={() =>
              navigate(
                `/analysis/${analysisId}`
              )
            }
          >

            <Icon
              name="back"
              size={19}
            />

            Analysis Overview

          </button>

        </div>


        {/* =================================================
            HEADER
        ================================================= */}

        <section className="issues-heading">

          <span className="issues-eyebrow">
            CODE ISSUES
          </span>


          <h1>
            Issues <span>detected.</span>
          </h1>


          <p>
            Review problems discovered during
            your code analysis and understand
            how to improve them.
          </p>

        </section>


        {/* =================================================
            STATS
        ================================================= */}

        <section className="issue-stats">


          <div className="issue-stat total">

            <div className="stat-icon">

              <Icon
                name="bug"
                size={22}
              />

            </div>

            <div>

              <span>
                TOTAL ISSUES
              </span>

              <strong>
                {stats.total}
              </strong>

            </div>

          </div>


          <div className="issue-stat critical">

            <div className="stat-icon">

              <Icon
                name="shield"
                size={22}
              />

            </div>

            <div>

              <span>
                CRITICAL
              </span>

              <strong>
                {stats.critical}
              </strong>

            </div>

          </div>


          <div className="issue-stat high">

            <div className="stat-icon">

              <Icon
                name="warning"
                size={22}
              />

            </div>

            <div>

              <span>
                HIGH
              </span>

              <strong>
                {stats.high}
              </strong>

            </div>

          </div>


          <div className="issue-stat medium">

            <div className="stat-icon">

              <Icon
                name="info"
                size={22}
              />

            </div>

            <div>

              <span>
                MEDIUM
              </span>

              <strong>
                {stats.medium}
              </strong>

            </div>

          </div>


          <div className="issue-stat low">

            <div className="stat-icon">

              <Icon
                name="check"
                size={22}
              />

            </div>

            <div>

              <span>
                LOW
              </span>

              <strong>
                {stats.low}
              </strong>

            </div>

          </div>


        </section>


        {/* =================================================
            STATUS TABS + FIX ALL WITH AI
        ================================================= */}

        <section className="issues-status-tabs">

          <button
            className={`status-tab ${statusTab === "open" ? "active" : ""}`}
            onClick={() => setStatusTab("open")}
          >
            Open ({statusCounts.open})
          </button>

          <button
            className={`status-tab ${statusTab === "resolved" ? "active" : ""}`}
            onClick={() => setStatusTab("resolved")}
          >
            Resolved ({statusCounts.resolved})
          </button>

          <button
            className={`status-tab ${statusTab === "all" ? "active" : ""}`}
            onClick={() => setStatusTab("all")}
          >
            All ({issues.length})
          </button>


          <div className="issues-tabs-right">

            {liveScore !== null && (

              <div className="live-score-pill">
                <span>Quality Score</span>
                <strong>{liveScore}</strong>
              </div>

            )}

            <button
              className="fix-all-ai-btn"
              disabled={
                fixingAll ||
                statusCounts.open === 0
              }
              onClick={handleFixAllWithAI}
            >

              {fixingAll ? (
                <>
                  <span className="ai-fix-spinner" />
                  Fixing All ({statusCounts.open})...
                </>
              ) : (
                <>
                  <Icon name="check" size={16} />
                  Fix All with AI ({statusCounts.open})
                </>
              )}

            </button>

          </div>

        </section>


        {fixAllSummary && (

          <section
            className={`fix-all-summary ${
              fixAllSummary.success === false ? "error" : ""
            }`}
          >

            {fixAllSummary.success === false ? (

              <p>
                {fixAllSummary.message ||
                  "Something went wrong while fixing issues."}
              </p>

            ) : (

              <p>

                <strong>{fixAllSummary.fixed}</strong>
                {" "}of{" "}
                <strong>{fixAllSummary.total}</strong>
                {" "}issue(s) fixed by AI and saved to your
                project.{" "}

                {fixAllSummary.failed > 0 && (
                  <>
                    {fixAllSummary.failed} could not be
                    fixed automatically.
                  </>
                )}

              </p>

            )}

          </section>

        )}


        {/* =================================================
            FILTER BAR
        ================================================= */}

        <section className="issues-toolbar">


          <div className="issues-search">

            <Icon
              name="search"
              size={19}
            />

            <input
              type="text"
              placeholder="Search issues, files or categories..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

          </div>


          <div className="issues-filter">

            <Icon
              name="filter"
              size={18}
            />

            <select
              value={severity}
              onChange={(e) =>
                setSeverity(e.target.value)
              }
            >

              <option value="all">
                All Severities
              </option>

              <option value="critical">
                Critical
              </option>

              <option value="high">
                High
              </option>

              <option value="medium">
                Medium
              </option>

              <option value="low">
                Low
              </option>

            </select>

          </div>


          <div className="issues-filter">

            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value)
              }
            >

              <option value="all">
                All Categories
              </option>

              {categories.map((item) => (

                <option
                  key={item}
                  value={item.toLowerCase()}
                >
                  {item}
                </option>

              ))}

            </select>

          </div>

        </section>


        {/* =================================================
            RESULT HEADER
        ================================================= */}

        <div className="issues-result-header">

          <div>

            <span>
              ANALYSIS #{analysisId}
            </span>

            <strong>
              {filteredIssues.length}
              {" "}
              {filteredIssues.length === 1
                ? "issue"
                : "issues"}
            </strong>

          </div>


          <div className="analysis-status">

            <span />

            {data?.analysis?.status ||
              "completed"}

          </div>

        </div>


        {/* =================================================
            ISSUE LIST
        ================================================= */}

        <section className="issues-list">

          {filteredIssues.length === 0 ? (

            <div className="no-issues">

              <div className="no-issues-icon">

                <Icon
                  name="check"
                  size={30}
                />

              </div>

              <h2>
                No issues found
              </h2>

              <p>
                No issues match your current
                search and filter settings.
              </p>

            </div>

          ) : (

            filteredIssues.map((issue) => (

              <IssueCard
                key={issue.id}
                issue={{
                  ...issue,
                  analysis_id: analysisId,
                }}
                onSolveWithAI={handleSolveWithAI}
                fixing={fixingId === issue.id}
                fixError={fixErrors[issue.id]}
              />

            ))

          )}

        </section>


        {/* =================================================
            FOOTER ACTION
        ================================================= */}

        <div className="issues-bottom-action">

          <button
            className="back-analysis"
            onClick={() =>
              navigate(
                `/analysis/${analysisId}`
              )
            }
          >

            <Icon
              name="back"
              size={18}
            />

            Back to Analysis Overview

          </button>


          <button
            className="ai-review-action"
            onClick={() =>
              navigate(
                `/analysis/${analysisId}/review`
              )
            }
          >

            AI Code Review

            <Icon
              name="arrow"
              size={18}
            />

          </button>

        </div>


      </main>

    </div>

  );

}


export default AnalysisIssues;