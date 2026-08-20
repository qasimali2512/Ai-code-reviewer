import "./Repository.css";

function Repository() {
  return (
    <main className="repository-page">
      <div className="repository-container">
        <div className="repository-header">
          <div>
            <span className="section-label">Repositories</span>

            <h1>
              Your <span>codebases.</span>
            </h1>

            <p>
              Manage your connected repositories and start a new AI-powered
              code analysis whenever you need.
            </p>
          </div>

          <button className="new-repository-btn">
            + Add Repository
          </button>
        </div>

        <div className="repository-stats">
          <div className="repository-stat">
            <span>Total Repositories</span>
            <strong>04</strong>
          </div>

          <div className="repository-stat">
            <span>Analyzed</span>
            <strong>03</strong>
          </div>

          <div className="repository-stat">
            <span>Issues Found</span>
            <strong>27</strong>
          </div>

          <div className="repository-stat">
            <span>Optimizations</span>
            <strong>14</strong>
          </div>
        </div>

        <div className="repository-toolbar">
          <div className="repository-search">
            <span>⌕</span>
            <input placeholder="Search repositories..." />
          </div>

          <select className="repository-filter">
            <option>All Repositories</option>
            <option>Analyzed</option>
            <option>Pending</option>
          </select>
        </div>

        <div className="repository-list">
          <div className="repository-list-header">
            <span>Repository</span>
            <span>Language</span>
            <span>Issues</span>
            <span>Last Analysis</span>
            <span>Status</span>
            <span></span>
          </div>

          <div className="repository-row">
            <div className="repository-name">
              <div className="repo-icon">&lt;/&gt;</div>

              <div>
                <strong>user-service</strong>
                <span>github.com/qasim/user-service</span>
              </div>
            </div>

            <span className="repo-language">Python</span>

            <span className="repo-issues">07</span>

            <span className="repo-date">Today, 4:32 PM</span>

            <span className="repo-status analyzed">
              Analyzed
            </span>

            <button className="repo-action">→</button>
          </div>

          <div className="repository-row">
            <div className="repository-name">
              <div className="repo-icon">&lt;/&gt;</div>

              <div>
                <strong>commerce-api</strong>
                <span>github.com/qasim/commerce-api</span>
              </div>
            </div>

            <span className="repo-language">TypeScript</span>

            <span className="repo-issues">12</span>

            <span className="repo-date">Yesterday</span>

            <span className="repo-status analyzed">
              Analyzed
            </span>

            <button className="repo-action">→</button>
          </div>

          <div className="repository-row">
            <div className="repository-name">
              <div className="repo-icon">&lt;/&gt;</div>

              <div>
                <strong>dashboard-ui</strong>
                <span>github.com/qasim/dashboard-ui</span>
              </div>
            </div>

            <span className="repo-language">React</span>

            <span className="repo-issues">08</span>

            <span className="repo-date">Aug 13, 2026</span>

            <span className="repo-status analyzed">
              Analyzed
            </span>

            <button className="repo-action">→</button>
          </div>

          <div className="repository-row">
            <div className="repository-name">
              <div className="repo-icon">&lt;/&gt;</div>

              <div>
                <strong>ml-predictor</strong>
                <span>Uploaded project</span>
              </div>
            </div>

            <span className="repo-language">Python</span>

            <span className="repo-issues">—</span>

            <span className="repo-date">Not analyzed</span>

            <span className="repo-status pending">
              Pending
            </span>

            <button className="repo-action">→</button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Repository;