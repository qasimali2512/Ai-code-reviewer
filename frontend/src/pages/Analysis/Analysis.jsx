import "./Analysis.css";

function Analysis() {
  return (
    <main className="analysis-page">
      <div className="analysis-container">
        <div className="analysis-header">
          <div>
            <span className="section-label">Code Analysis</span>

            <h1>
              Repository <span>analysis.</span>
            </h1>

            <p>
              Review code quality, security, performance, architecture, and
              AI-powered recommendations from one place.
            </p>
          </div>

          <div className="analysis-repository">
            <div className="analysis-repo-icon">&lt;/&gt;</div>

            <div>
              <strong>user-service</strong>
              <span>Python · main</span>
            </div>

            <span className="analysis-status">Analyzed</span>
          </div>
        </div>

        <div className="analysis-score-section">
          <div className="quality-score">
            <div className="score-ring">
              <div>
                <strong>88</strong>
                <span>/100</span>
              </div>
            </div>

            <div className="score-content">
              <span>Overall Code Quality</span>

              <h2>Excellent</h2>

              <p>
                Your codebase is in good shape, with a few areas that can be
                improved for better performance and maintainability.
              </p>
            </div>
          </div>

          <div className="score-metrics">
            <div className="metric-card">
              <span>Issues</span>
              <strong>07</strong>
              <small>3 high · 4 medium</small>
            </div>

            <div className="metric-card">
              <span>Security</span>
              <strong>94</strong>
              <small>Excellent</small>
            </div>

            <div className="metric-card">
              <span>Performance</span>
              <strong>82</strong>
              <small>Needs improvement</small>
            </div>

            <div className="metric-card">
              <span>Maintainability</span>
              <strong>91</strong>
              <small>Very good</small>
            </div>
          </div>
        </div>

        <div className="analysis-grid">
          <section className="analysis-panel">
            <div className="panel-header">
              <div>
                <span>Detected Problems</span>
                <h2>Issues requiring attention</h2>
              </div>

              <button>View all →</button>
            </div>

            <div className="issue-list">
              <div className="analysis-issue-row">
                <div className="issue-severity high"></div>

                <div className="analysis-issue-info">
                  <strong>Potential security vulnerability</strong>
                  <span>auth/service.py · Line 42</span>
                </div>

                <span className="issue-tag high-tag">High</span>
              </div>

              <div className="analysis-issue-row">
                <div className="issue-severity medium"></div>

                <div className="analysis-issue-info">
                  <strong>Inefficient loop operation</strong>
                  <span>user/service.py · Line 18</span>
                </div>

                <span className="issue-tag medium-tag">Medium</span>
              </div>

              <div className="analysis-issue-row">
                <div className="issue-severity medium"></div>

                <div className="analysis-issue-info">
                  <strong>Duplicated business logic</strong>
                  <span>orders/service.py · Line 76</span>
                </div>

                <span className="issue-tag medium-tag">Medium</span>
              </div>

              <div className="analysis-issue-row">
                <div className="issue-severity low"></div>

                <div className="analysis-issue-info">
                  <strong>Unused function detected</strong>
                  <span>utils/helpers.py · Line 31</span>
                </div>

                <span className="issue-tag low-tag">Low</span>
              </div>
            </div>
          </section>

          <section className="analysis-panel">
            <div className="panel-header">
              <div>
                <span>AI Recommendations</span>
                <h2>Optimization opportunities</h2>
              </div>

              <span className="recommendation-count">04 ready</span>
            </div>

            <div className="recommendation-list">
              <div className="recommendation">
                <div className="recommendation-icon">✦</div>

                <div>
                  <strong>Replace loop with list comprehension</strong>
                  <p>
                    Improve readability and reduce unnecessary operations.
                  </p>

                  <span>Estimated improvement · 35%</span>
                </div>
              </div>

              <div className="recommendation">
                <div className="recommendation-icon">✦</div>

                <div>
                  <strong>Extract duplicated validation logic</strong>
                  <p>
                    Move repeated validation into a reusable utility function.
                  </p>

                  <span>Maintainability improvement · High</span>
                </div>
              </div>

              <div className="recommendation">
                <div className="recommendation-icon">✦</div>

                <div>
                  <strong>Remove unused dependencies</strong>
                  <p>
                    Clean dependencies that are no longer referenced.
                  </p>

                  <span>Project cleanup · Recommended</span>
                </div>
              </div>
            </div>
          </section>
        </div>

        <section className="analysis-architecture">
          <div className="architecture-header">
            <div>
              <span>Codebase Overview</span>
              <h2>Project structure</h2>
            </div>

            <button>Open Architecture →</button>
          </div>

          <div className="architecture-content">
            <div className="architecture-tree">
              <div>📁 user-service</div>
              <div className="tree-child">├── 📁 auth</div>
              <div className="tree-child">├── 📁 services</div>
              <div className="tree-child">├── 📁 models</div>
              <div className="tree-child">├── 📁 utils</div>
              <div className="tree-child">├── 📄 main.py</div>
              <div className="tree-child">└── 📄 requirements.txt</div>
            </div>

            <div className="architecture-stats">
              <div>
                <strong>42</strong>
                <span>Files</span>
              </div>

              <div>
                <strong>8.4K</strong>
                <span>Lines</span>
              </div>

              <div>
                <strong>16</strong>
                <span>Modules</span>
              </div>

              <div>
                <strong>23</strong>
                <span>Dependencies</span>
              </div>
            </div>
          </div>
        </section>

        <div className="analysis-actions">
          <button className="secondary-analysis-btn">
            View Full Report
          </button>

          <button className="primary-analysis-btn">
            Start Refactoring
            <span>→</span>
          </button>
        </div>
      </div>
    </main>
  );
}

export default Analysis;