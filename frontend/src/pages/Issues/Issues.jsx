import "./Issues.css";

function Issues() {
  return (
    <main className="issues-page">
      <div className="issues-container">
        <div className="issues-header">
          <div>
            <span className="section-label">Code Issues</span>

            <h1>
              Find and <span>fix problems.</span>
            </h1>

            <p>
              Review detected bugs, security risks, performance problems, and
              maintainability issues across your codebase.
            </p>
          </div>

          <button className="issues-report-btn">
            Export Report
          </button>
        </div>

        <div className="issue-summary">
          <div className="issue-summary-card">
            <span>Total Issues</span>
            <strong>27</strong>
          </div>

          <div className="issue-summary-card critical">
            <span>Critical</span>
            <strong>02</strong>
          </div>

          <div className="issue-summary-card high">
            <span>High</span>
            <strong>05</strong>
          </div>

          <div className="issue-summary-card medium">
            <span>Medium</span>
            <strong>12</strong>
          </div>

          <div className="issue-summary-card low">
            <span>Low</span>
            <strong>08</strong>
          </div>
        </div>

        <div className="issues-toolbar">
          <div className="issues-search">
            <span>⌕</span>
            <input placeholder="Search issues, files or categories..." />
          </div>

          <select>
            <option>All Severity</option>
            <option>Critical</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>

          <select>
            <option>All Categories</option>
            <option>Security</option>
            <option>Performance</option>
            <option>Bug</option>
            <option>Maintainability</option>
          </select>
        </div>

        <div className="issues-list">
          <div className="issues-list-header">
            <span>Issue</span>
            <span>Category</span>
            <span>Severity</span>
            <span>Location</span>
            <span></span>
          </div>

          <div className="issue-item">
            <div className="issue-main">
              <div className="severity-dot critical-dot"></div>

              <div>
                <strong>Hardcoded secret detected</strong>
                <span>
                  Sensitive credential appears directly inside application
                  source code.
                </span>
              </div>
            </div>

            <span className="category security">
              Security
            </span>

            <span className="severity critical">
              Critical
            </span>

            <span className="issue-location">
              config.py : 24
            </span>

            <button className="issue-open-btn">
              →
            </button>
          </div>

          <div className="issue-item">
            <div className="issue-main">
              <div className="severity-dot high-dot"></div>

              <div>
                <strong>Potential SQL injection</strong>
                <span>
                  User-controlled input is used without proper query
                  parameterization.
                </span>
              </div>
            </div>

            <span className="category security">
              Security
            </span>

            <span className="severity high">
              High
            </span>

            <span className="issue-location">
              users/service.py : 42
            </span>

            <button className="issue-open-btn">
              →
            </button>
          </div>

          <div className="issue-item">
            <div className="issue-main">
              <div className="severity-dot high-dot"></div>

              <div>
                <strong>Inefficient nested loop</strong>
                <span>
                  Repeated iteration may cause unnecessary execution overhead.
                </span>
              </div>
            </div>

            <span className="category performance">
              Performance
            </span>

            <span className="severity high">
              High
            </span>

            <span className="issue-location">
              orders/service.py : 76
            </span>

            <button className="issue-open-btn">
              →
            </button>
          </div>

          <div className="issue-item">
            <div className="issue-main">
              <div className="severity-dot medium-dot"></div>

              <div>
                <strong>Duplicated business logic</strong>
                <span>
                  Similar implementation appears in multiple functions.
                </span>
              </div>
            </div>

            <span className="category maintainability">
              Maintainability
            </span>

            <span className="severity medium">
              Medium
            </span>

            <span className="issue-location">
              auth/service.py : 51
            </span>

            <button className="issue-open-btn">
              →
            </button>
          </div>

          <div className="issue-item">
            <div className="issue-main">
              <div className="severity-dot medium-dot"></div>

              <div>
                <strong>Function exceeds recommended complexity</strong>
                <span>
                  Large conditional logic makes this function harder to
                  maintain.
                </span>
              </div>
            </div>

            <span className="category bug">
              Code Quality
            </span>

            <span className="severity medium">
              Medium
            </span>

            <span className="issue-location">
              reports/generator.py : 91
            </span>

            <button className="issue-open-btn">
              →
            </button>
          </div>

          <div className="issue-item">
            <div className="issue-main">
              <div className="severity-dot low-dot"></div>

              <div>
                <strong>Unused import detected</strong>
                <span>
                  Imported module is not referenced anywhere in this file.
                </span>
              </div>
            </div>

            <span className="category maintainability">
              Cleanup
            </span>

            <span className="severity low">
              Low
            </span>

            <span className="issue-location">
              utils/helpers.py : 7
            </span>

            <button className="issue-open-btn">
              →
            </button>
          </div>
        </div>

        <div className="issue-detail-preview">
          <div className="detail-header">
            <div>
              <span className="section-label">AI Analysis</span>
              <h2>Potential SQL injection</h2>
            </div>

            <span className="severity high">
              High
            </span>
          </div>

          <div className="detail-grid">
            <div className="code-preview">
              <div className="code-preview-header">
                <span>users/service.py</span>
                <span>Line 42</span>
              </div>

              <pre>
                <code>
{`query = "SELECT * FROM users WHERE id=" + user_id
cursor.execute(query)`}
                </code>
              </pre>
            </div>

            <div className="detail-explanation">
              <span>Why this matters</span>

              <p>
                Directly combining user input with a database query can allow
                malicious input to alter the intended query.
              </p>

              <span>Recommended approach</span>

              <p>
                Use parameterized queries or the database abstraction layer
                instead of concatenating user-controlled values.
              </p>

              <button>
                View Refactoring Suggestion →
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Issues;