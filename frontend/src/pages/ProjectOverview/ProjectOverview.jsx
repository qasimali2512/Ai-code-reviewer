import {
  FiFolder,
  FiBell,
  FiShield,
  FiActivity,
  FiLayers,
  FiTool,
  FiAlertCircle,
  FiArrowRight,
  FiCheckCircle
} from "react-icons/fi";

import Sidebar from "../../components/Sidebar/Sidebar";
import "./ProjectOverview.css";

const issues = [
  {
    type: "CRITICAL",
    title: "Hardcoded signing secret and tokens without expiry",
    file: "backend/services/auth_service.py",
    line: "Line 17",
    category: "Security"
  },
  {
    type: "HIGH",
    title: "Repeated database query inside a loop",
    file: "backend/services/user_service.py",
    line: "Line 42",
    category: "Performance"
  },
  {
    type: "MEDIUM",
    title: "Expensive score recomputed on every render",
    file: "frontend/src/AgentPanel.tsx",
    line: "Line 24",
    category: "Performance"
  }
];

function ProjectOverview() {
  return (
    <div className="project-overview-page">

      {/* Common Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="project-overview-main">

        {/* Header */}
        <header className="overview-header">

          <div>
            <span className="overview-label">PROJECT OVERVIEW</span>

            <h1>AI Code Reviewer</h1>

            <p>
              Review your code quality, security, performance, and
              maintainability in one place.
            </p>
          </div>

          <div className="overview-header-actions">
            <FiBell />
            <div className="overview-avatar">Q</div>
          </div>

        </header>


        {/* Project Info */}
        <section className="project-info-bar">

          <div>
            <span>PROJECT</span>
            <strong>AI Code Reviewer</strong>
          </div>

          <div>
            <span>LANGUAGE</span>
            <strong>Python</strong>
          </div>

          <div>
            <span>FILES</span>
            <strong>42</strong>
          </div>

          <div>
            <span>LAST ANALYSIS</span>
            <strong>2 hours ago</strong>
          </div>

        </section>


        {/* Score + Dimensions */}
        <section className="quality-section">

          {/* Overall Score */}
          <div className="overall-score-card">

            <div className="card-heading">
              <div>
                <span className="card-label">OVERALL SCORE</span>
                <h2>Code Quality</h2>
              </div>

              <FiCheckCircle className="success-icon" />
            </div>

            <div className="score-content">

              <div className="score-circle">
                <strong>84</strong>
                <span>/100</span>
              </div>

              <div className="score-message">
                <h3>Good</h3>

                <p>
                  Your codebase is in good condition, but there
                  are several issues that should be reviewed.
                </p>

                <button>
                  View Report
                  <FiArrowRight />
                </button>
              </div>

            </div>

          </div>


          {/* Quality Dimensions */}
          <div className="dimensions-card">

            <div className="card-heading">
              <div>
                <span className="card-label">QUALITY DIMENSIONS</span>
                <h2>Code Health</h2>
              </div>
            </div>

            <div className="dimension-list">

              <div className="dimension">
                <div className="dimension-top">
                  <span>Code Quality</span>
                  <strong className="good-score">86</strong>
                </div>

                <div className="progress">
                  <span style={{ width: "86%" }} />
                </div>

                <small>Low-severity findings</small>
              </div>


              <div className="dimension">
                <div className="dimension-top">
                  <span>Security</span>
                  <strong className="warning-score">72</strong>
                </div>

                <div className="progress warning">
                  <span style={{ width: "72%" }} />
                </div>

                <small>Security findings detected</small>
              </div>


              <div className="dimension">
                <div className="dimension-top">
                  <span>Performance</span>
                  <strong className="warning-score">78</strong>
                </div>

                <div className="progress warning">
                  <span style={{ width: "78%" }} />
                </div>

                <small>Performance improvements available</small>
              </div>


              <div className="dimension">
                <div className="dimension-top">
                  <span>Architecture</span>
                  <strong className="good-score">81</strong>
                </div>

                <div className="progress">
                  <span style={{ width: "81%" }} />
                </div>

                <small>Good structural organization</small>
              </div>


              <div className="dimension">
                <div className="dimension-top">
                  <span>Maintainability</span>
                  <strong className="good-score">89</strong>
                </div>

                <div className="progress">
                  <span style={{ width: "89%" }} />
                </div>

                <small>Easy to maintain</small>
              </div>

            </div>

          </div>

        </section>


        {/* Issue Stats */}
        <section className="issue-stats">

          <div className="issue-stat critical">
            <div className="issue-stat-icon">
              <FiAlertCircle />
            </div>

            <div>
              <span>Critical</span>
              <strong>3</strong>
            </div>
          </div>


          <div className="issue-stat high">
            <div className="issue-stat-icon">
              <FiShield />
            </div>

            <div>
              <span>High</span>
              <strong>8</strong>
            </div>
          </div>


          <div className="issue-stat medium">
            <div className="issue-stat-icon">
              <FiActivity />
            </div>

            <div>
              <span>Medium</span>
              <strong>10</strong>
            </div>
          </div>


          <div className="issue-stat low">
            <div className="issue-stat-icon">
              <FiCheckCircle />
            </div>

            <div>
              <span>Low</span>
              <strong>4</strong>
            </div>
          </div>

        </section>


        {/* Quick Actions */}
        <section className="overview-actions">

          <div className="overview-action-card">
            <div className="action-icon cyan">
              <FiAlertCircle />
            </div>

            <div>
              <h3>Review Issues</h3>
              <p>
                Inspect all detected problems and findings.
              </p>
            </div>

            <button>
              Open
              <FiArrowRight />
            </button>
          </div>


          <div className="overview-action-card">
            <div className="action-icon purple">
              <FiTool />
            </div>

            <div>
              <h3>AI Review</h3>
              <p>
                Get AI-powered suggestions for your code.
              </p>
            </div>

            <button>
              Review
              <FiArrowRight />
            </button>
          </div>


          <div className="overview-action-card">
            <div className="action-icon blue">
              <FiLayers />
            </div>

            <div>
              <h3>Refactoring</h3>
              <p>
                Improve your code structure and architecture.
              </p>
            </div>

            <button>
              Open
              <FiArrowRight />
            </button>
          </div>

        </section>


        {/* Recent Issues */}
        <section className="recent-issues">

          <div className="section-heading">

            <div>
              <span className="card-label">RECENT FINDINGS</span>
              <h2>Issues to Review</h2>
              <p>
                The most important findings from your latest analysis.
              </p>
            </div>

            <button className="view-all-btn">
              View All
              <FiArrowRight />
            </button>

          </div>


          <div className="issues-list">

            {issues.map((issue, index) => (

              <div
                className="issue-row"
                key={index}
              >

                <div className={`severity ${issue.type.toLowerCase()}`}>
                  {issue.type}
                </div>

                <div className="issue-content">

                  <h3>{issue.title}</h3>

                  <div className="issue-meta">
                    <span>{issue.file}</span>
                    <span>•</span>
                    <span>{issue.line}</span>
                    <span className="issue-category">
                      {issue.category}
                    </span>
                  </div>

                </div>

                <button className="issue-view-btn">
                  View Details
                  <FiArrowRight />
                </button>

              </div>

            ))}

          </div>

        </section>

      </main>

    </div>
  );
}

export default ProjectOverview;