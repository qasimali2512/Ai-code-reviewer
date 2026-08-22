import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./AnalysisOverview.css";

const API_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000";

const Icon = ({ name, size = 22 }) => {
  const icons = {
    file: (
      <>
        <path d="M6 3h8l4 4v14H6z" />
        <path d="M14 3v5h5" />
        <path d="M9 13h6M9 17h4" />
      </>
    ),

    code: (
      <>
        <path d="m8 9-4 3 4 3" />
        <path d="m16 9 4 3-4 3" />
        <path d="m14 6-4 12" />
      </>
    ),

    chart: (
      <>
        <path d="M4 19V5" />
        <path d="M4 19h16" />
        <path d="m7 15 4-5 3 3 5-7" />
      </>
    ),

    shield: (
      <>
        <path d="M12 3 20 6v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z" />
        <path d="m8 12 2.5 2.5L16 9" />
      </>
    ),

    list: (
      <>
        <path d="M8 6h12M8 12h12M8 18h12" />
        <circle cx="4" cy="6" r="1" />
        <circle cx="4" cy="12" r="1" />
        <circle cx="4" cy="18" r="1" />
      </>
    ),

    sparkle: (
      <>
        <path d="m12 3-1.5 6.5L4 11l6.5 1.5L12 19l1.5-6.5L20 11l-6.5-1.5z" />
        <path d="m19 17-.7 2.3L16 20l2.3.7L19 23l.7-2.3L22 20l-2.3-.7z" />
      </>
    ),

    download: (
      <>
        <path d="M12 3v12" />
        <path d="m7 10 5 5 5-5" />
        <path d="M4 20h16" />
      </>
    ),

    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 2.5 2.5L16 9" />
      </>
    ),

    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),

    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),

    home: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v12h14V9" />
        <path d="M9 21v-7h6v7" />
      </>
    ),

    folder: (
      <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4H10l2 2h6.5A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" />
    ),

    plus: (
      <>
        <path d="M12 5v14M5 12h14" />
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

    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.2h-2.6v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H4v-2.6h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5V4h2.6v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2v2.6h-.2a1.7 1.7 0 0 0-1.5 1.3Z" />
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
      {icons[name]}
    </svg>
  );
};


function MiniLine({ type = "cyan" }) {
  return (
    <svg
      className={`mini-line ${type}`}
      viewBox="0 0 150 40"
      preserveAspectRatio="none"
    >
      <polyline
        points="0,28 15,27 30,29 45,20 60,24 75,17 90,25 105,13 120,20 135,10 150,14"
      />
    </svg>
  );
}


function ScoreRing({ score = 94 }) {
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const progress = circumference * (1 - score / 100);

  return (
    <div className="score-ring">
      <svg viewBox="0 0 180 180">
        {/* Background circle */}
        <circle
          className="score-ring-bg"
          cx="90"
          cy="90"
          r={radius}
        />

        {/* Single progress circle */}
        <circle
          className="score-ring-progress"
          cx="90"
          cy="90"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={progress}
        />
      </svg>

      <div className="score-number">
        <strong>{score}</strong>
        <span>/100</span>
      </div>
    </div>
  );
}

function AnalysisOverview() {
  const navigate = useNavigate();
  const { analysisId } = useParams();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const [reducingComplexity, setReducingComplexity] = useState(false);

  const [complexityResult, setComplexityResult] = useState(null);


  const handleReduceComplexity = async () => {

    try {

      setReducingComplexity(true);
      setComplexityResult(null);

      const response = await fetch(
        `${API_URL}/api/complexity/analysis/${analysisId}/reduce`,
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
          "AI could not reduce complexity."
        );
      }

      setComplexityResult(result);

      setData((prev) => {

        if (!prev) {
          return prev;
        }

        return {
          ...prev,
          analysis: {
            ...prev.analysis,
            score: result.score ?? prev.analysis?.score,
          },
        };

      });

    } catch (err) {

      setComplexityResult({
        success: false,
        message:
          err.message ||
          "AI could not reduce complexity.",
      });

    } finally {

      setReducingComplexity(false);

    }

  };


  useEffect(() => {
    const loadAnalysis = async () => {
      try {
        setLoading(true);

        const response = await fetch(
          `${API_URL}/api/analyses/${analysisId}/issues`
        );

        if (!response.ok) {
          throw new Error("Failed to load analysis");
        }

        const result = await response.json();

        setData(result);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    if (analysisId) {
      loadAnalysis();
    }
  }, [analysisId]);


  if (loading) {
    return (
      <div className="overview-page">
        <div className="overview-loading">
          <div className="loading-spinner" />
          <h2>Loading analysis...</h2>
          <p>Preparing your code intelligence report.</p>
        </div>
      </div>
    );
  }


  const analysis = data?.analysis || {};

  const score = analysis.score ?? 0;
  const files = analysis.files_analyzed ?? 0;
  const functions = analysis.total_functions ?? 0;
  const complexity = analysis.complexity ?? 0;
  const securityIssues = analysis.security_issues ?? 0;

  const issues = data?.issues || [];


  const languages = analysis.languages || {
    Python: files,
  };

  const frameworks = analysis.frameworks || [];


  const languageNames = Object.keys(languages);

  const frameworkNames =
    Array.isArray(frameworks)
      ? frameworks
      : Object.keys(frameworks);


  return (
    <div className="overview-page">

      {/* ================= SIDEBAR ================= */}

      <aside className="overview-sidebar">

        <div className="overview-brand">
          <div className="brand-logo">
            {"</>"}
          </div>

          <div>
            CodeLens<span>AI</span>
          </div>
        </div>


        <nav className="overview-nav">

          <button onClick={() => navigate("/dashboard")}>
            <Icon name="home" />
            <span>Dashboard</span>
          </button>

          <button onClick={() => navigate("/projects")}>
            <Icon name="folder" />
            <span>Projects</span>
          </button>

          <button
            className="active"
            onClick={() => navigate("/new-analysis")}
          >
            <Icon name="plus" />
            <span>New Analysis</span>
          </button>

          <button onClick={() => navigate("/github")}>
            <Icon name="github" />
            <span>Analyze GitHub</span>
          </button>

          <button onClick={() => navigate("/history")}>
            <Icon name="history" />
            <span>History</span>
          </button>

 <button
  onClick={() => navigate(`/analysis/${analysisId}/review`)}
>
  AI Code Review
  <span>→</span>
</button>

          <button onClick={() => navigate("/downloads")}>
            <Icon name="download" />
            <span>Downloads</span>
          </button>

          <button onClick={() => navigate("/settings")}>
            <Icon name="settings" />
            <span>Settings</span>
          </button>

        </nav>


        <div className="overview-user">

          <div className="overview-user-avatar">
            Q
          </div>

          <div className="overview-user-info">
            <strong>Qasim ali</strong>
            <span>qa5803794@gmail.com</span>
          </div>

          <span className="user-arrow">⌄</span>

        </div>

      </aside>


      {/* ================= MAIN ================= */}

      <main className="overview-main">

        {/* Animated background */}

        <div className="overview-background-lines">
          <span />
          <span />
          <span />
        </div>


        {/* TOP BAR */}

        <header className="overview-topbar">

          <div />

          <div className="overview-top-actions">

            <button className="notification-button">
              <Icon name="bell" size={23} />

              <span className="notification-dot">
                2
              </span>
            </button>

            <div className="top-avatar">
              Q
            </div>

          </div>

        </header>


        {/* ================= HEADING ================= */}

        <section className="overview-heading">

          <div>

            <span className="overview-eyebrow">
              CODE ANALYSIS
            </span>

            <h1>
              Analysis <span>Overview.</span>
            </h1>

            <p>
              Here's what CodeLensAI discovered in your project.
            </p>

          </div>


          <div className="analysis-status-card">

            <div className="status-icon">
              <Icon name="shield" size={30} />
            </div>

            <div>
              <span>ANALYSIS STATUS</span>

              <strong>
                {analysis.status === "completed"
                  ? "Completed"
                  : analysis.status || "Completed"}
              </strong>

              <small>
                Your code has been successfully analyzed
              </small>
            </div>

            <div className="status-check">
              <Icon name="check" size={30} />
            </div>

          </div>

        </section>


        <div className="completed-badge">
          <span />
          COMPLETED
        </div>


        {/* ================= TOP CARDS ================= */}

        <section className="overview-top-grid">

          {/* SCORE */}

          <div className="overview-card score-card">

            <div className="card-label-row">

              <span className="card-label">
                OVERALL SCORE
              </span>

              <span className="excellent-badge">
                {score >= 90
                  ? "Excellent"
                  : score >= 75
                  ? "Good"
                  : "Needs Work"}
              </span>

            </div>


            <div className="score-content">

              <ScoreRing score={score} />

              <div className="score-text">

                <h2>
                  Your code quality
                  <br />
                  score
                </h2>

                <p>
                  This score represents the overall
                  quality of your analyzed codebase.
                </p>

              </div>

            </div>

            <div className="card-glow-line" />

          </div>


          {/* SUMMARY */}

          <div className="overview-card summary-card">

            <span className="card-label">
              ANALYSIS SUMMARY
            </span>


            <div className="metric-grid">

              <div className="metric-card">

                <div className="metric-icon cyan">
                  <Icon name="file" />
                </div>

                <div>
                  <span>Files analyzed</span>
                  <strong>{files}</strong>
                </div>

                <MiniLine type="cyan" />

              </div>


              <div className="metric-card">

                <div className="metric-icon purple">
                  <Icon name="code" />
                </div>

                <div>
                  <span>Functions</span>
                  <strong>{functions}</strong>
                </div>

                <MiniLine type="purple" />

              </div>


              <div className="metric-card">

                <div className="metric-icon blue">
                  <Icon name="chart" />
                </div>

                <div>
                  <span>Complexity</span>
                  <strong>{complexity}</strong>
                </div>

                <MiniLine type="blue" />

              </div>


              <div className="complexity-reduce-card">

                <div className="complexity-reduce-text">
                  <span>AI-Powered</span>
                  <p>
                    Let AI safely restructure your most
                    complex files to lower this number —
                    without changing what your code does.
                  </p>
                </div>

                <button
                  className="reduce-complexity-btn"
                  disabled={reducingComplexity}
                  onClick={handleReduceComplexity}
                >

                  {reducingComplexity ? (
                    <>
                      <span className="ai-fix-spinner" />
                      Reducing Complexity...
                    </>
                  ) : (
                    <>
                      <Icon name="sparkle" size={16} />
                      Reduce Complexity with AI
                    </>
                  )}

                </button>

                {complexityResult && (

                  <div
                    className={`complexity-result ${
                      complexityResult.success === false
                        ? "error"
                        : ""
                    }`}
                  >

                    {complexityResult.success === false ? (

                      <p>
                        {complexityResult.message ||
                          "Something went wrong."}
                      </p>

                    ) : (

                      <>

                        <p>

                          <strong>
                            {complexityResult.fixed}
                          </strong>
                          {" "}of{" "}
                          <strong>
                            {complexityResult.total}
                          </strong>
                          {" "}file(s) safely refactored.
                          New score: <strong>
                            {complexityResult.score}
                          </strong>

                        </p>

                        {Array.isArray(complexityResult.results) &&
                          complexityResult.results.length > 0 && (

                          <ul className="complexity-file-list">

                            {complexityResult.results.map(
                              (item, index) => (

                                <li
                                  key={index}
                                  className={
                                    item.success
                                      ? "file-ok"
                                      : "file-fail"
                                  }
                                >

                                  <span className="file-path">
                                    {item.file_path}
                                  </span>

                                  {item.success ? (

                                    <span className="file-outcome">
                                      ✓ {item.before} → {item.after}
                                    </span>

                                  ) : (

                                    <span className="file-outcome">
                                      ✕ {item.message}
                                    </span>

                                  )}

                                </li>

                              )
                            )}

                          </ul>

                        )}

                      </>

                    )}

                  </div>

                )}

              </div>


              <div className="metric-card">

                <div className="metric-icon orange">
                  <Icon name="shield" />
                </div>

                <div>
                  <span>Security issues</span>
                  <strong>{securityIssues}</strong>
                </div>

                <MiniLine type="orange" />

              </div>

            </div>

          </div>

        </section>


        {/* ================= SECOND ROW ================= */}

        <section className="overview-second-grid">

          {/* QUALITY BREAKDOWN */}

          <div className="overview-card quality-card">

            <span className="card-label">
              QUALITY BREAKDOWN
            </span>

            <div className="radar-container">

              <svg viewBox="0 0 320 230">

                <polygon
                  points="160,25 270,88 228,198 92,198 50,88"
                  className="radar-grid"
                />

                <polygon
                  points="160,52 237,96 207,170 113,170 83,96"
                  className="radar-grid"
                />

                <polygon
                  points="160,78 204,104 186,145 134,145 116,104"
                  className="radar-grid"
                />

                <line x1="160" y1="25" x2="160" y2="198" />
                <line x1="50" y1="88" x2="228" y2="198" />
                <line x1="270" y1="88" x2="92" y2="198" />

                <polygon
                  points="160,42 238,91 211,174 108,165 70,91"
                  className="radar-data"
                />

                <circle cx="160" cy="42" r="5" />
                <circle cx="238" cy="91" r="5" />
                <circle cx="211" cy="174" r="5" />
                <circle cx="108" cy="165" r="5" />
                <circle cx="70" cy="91" r="5" />

              </svg>


              <div className="radar-label quality">
                <span>Code Quality</span>
                <strong>{score}</strong>
              </div>

              <div className="radar-label security">
                <span>Security</span>
                <strong>
                  {securityIssues === 0 ? 100 : 70}
                </strong>
              </div>

              <div className="radar-label performance">
                <span>Performance</span>
                <strong>88</strong>
              </div>

              <div className="radar-label maintainability">
                <span>Maintainability</span>
                <strong>92</strong>
              </div>

              <div className="radar-label architecture">
                <span>Architecture</span>
                <strong>90</strong>
              </div>

            </div>

          </div>


          {/* LANGUAGES */}

          <div className="overview-card detected-card">

            <span className="card-label">
              LANGUAGES DETECTED
            </span>

            <div className="detected-content">

              <div className="donut cyan-donut">

                <div>
                  <strong>
                    {languageNames[0] || "Python"}
                  </strong>

                  <span>
                    100%
                  </span>
                </div>

              </div>


              <div className="detected-list">

                {languageNames.length > 0 ? (
                  languageNames.map((language) => (
                    <div
                      className="detected-item"
                      key={language}
                    >
                      <span className="dot cyan-dot" />

                      <div>
                        <strong>{language}</strong>

                        <small>
                          {languages[language]} files
                        </small>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="detected-item">
                    <span className="dot cyan-dot" />
                    <div>
                      <strong>Python</strong>
                      <small>{files} files</small>
                    </div>
                  </div>
                )}

              </div>

            </div>

          </div>


          {/* FRAMEWORKS */}

          <div className="overview-card detected-card">

            <span className="card-label">
              FRAMEWORKS DETECTED
            </span>

            <div className="detected-content">

              <div className="donut purple-donut">

                <div>
                  <strong>
                    {frameworkNames[0] || "None"}
                  </strong>

                  <span>
                    {frameworkNames.length ? "100%" : "0%"}
                  </span>
                </div>

              </div>


              <div className="detected-list">

                {frameworkNames.length > 0 ? (
                  frameworkNames.map((framework) => (
                    <div
                      className="detected-item"
                      key={framework}
                    >
                      <span className="dot purple-dot" />

                      <div>
                        <strong>{framework}</strong>

                        <small>
                          Detected
                        </small>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty-framework">
                    No framework detected
                  </div>
                )}

              </div>

            </div>

          </div>

        </section>


        {/* ================= NEXT STEPS ================= */}

        <section className="next-steps-card">

          <div className="next-intro">

            <span className="card-label">
              NEXT STEPS
            </span>

            <h3>
              Continue your code
              <br />
              improvement journey
            </h3>

          </div>


          <button
            className="next-action issues"
            onClick={() =>
              navigate(`/analysis/${analysisId}/issues`)
            }
          >

            <div className="next-action-icon">
              <Icon name="list" size={25} />
            </div>

            <div>
              <strong>View Issues</strong>
              <span>
                Explore all detected issues
              </span>
            </div>

            <Icon name="arrow" />

          </button>


          <button
            className="next-action review"
            onClick={() =>
              navigate(`/analysis/${analysisId}/review`)
            }
          >

            <div className="next-action-icon">
              <Icon name="sparkle" size={25} />
            </div>

            <div>
              <strong>AI Code Review</strong>
              <span>
                Get intelligent suggestions
              </span>
            </div>

            <Icon name="arrow" />

          </button>


          <button
            className="next-action download"
            onClick={() =>
              navigate(`/downloads?analysis=${analysisId}`)
            }
          >

            <div className="next-action-icon">
              <Icon name="download" size={25} />
            </div>

            <div>
              <strong>Download Report</strong>
              <span>
                Export analysis report
              </span>
            </div>

            <Icon name="arrow" />

          </button>

        </section>

      </main>

    </div>
  );
}

export default AnalysisOverview;