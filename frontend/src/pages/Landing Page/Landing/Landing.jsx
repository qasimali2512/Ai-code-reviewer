import "./Landing.css";

function Landing() {
  return (
    <main className="landing-page">
      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-content">
            <div className="hero-badge">
              <span className="badge-dot"></span>
              AI-Powered Code Intelligence
            </div>

            <h1 className="hero-title">
              Understand.
              <br />
              Review.
              <br />
              <span>Improve Your Code.</span>
            </h1>

            <p className="hero-description">
              Analyze your entire codebase with instant AI precision. Detect
              hidden vulnerabilities, optimize execution speed, and receive
              production-ready refactoring recommendations automatically.
            </p>

            <div className="hero-actions">
              <button className="hero-primary-btn">
                Analyze Your Code
                <span>→</span>
              </button>

              <button className="hero-secondary-btn">
                <span className="github-icon">◉</span>
                Connect GitHub
              </button>
            </div>

            <div className="hero-trust">
              Trusted by modern developers & teams
            </div>

            <div className="hero-tech-list">
              <span>Python</span>
              <span>React</span>
              <span>FastAPI</span>
              <span>TypeScript</span>
              <span>GitHub</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-particle-field" aria-hidden="true">
              <span></span><span></span><span></span><span></span>
              <span></span><span></span><span></span><span></span>
              <span></span><span></span><span></span><span></span>
            </div>

            <div className="hero-orbit hero-orbit-one"></div>
            <div className="hero-orbit hero-orbit-two"></div>
            <div className="hero-glow"></div>

            <div className="analysis-window">
              <div className="analysis-scan-line" aria-hidden="true"></div>
              <div className="analysis-window-header">
                <div className="window-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>

                <div className="analysis-file">
                  <span className="file-code">&lt;/&gt;</span>
                  user_service.py
                </div>

                <div className="analysis-status">
                  <span></span>
                  AI Analyzing
                </div>
              </div>

              <div className="analysis-workspace">
                <div className="hero-code-panel">
                  <div className="code-panel-label">
                    <span>PYTHON</span>
                    <span>ANALYSIS</span>
                  </div>

                  <div className="hero-code-line">
                    <span className="hero-line-number">01</span>
                    <span className="hero-code-text">
                      <span className="hero-code-keyword">def</span>{" "}
                      <span className="hero-code-function">
                        get_active_users
                      </span>
                      (users_list):
                    </span>
                  </div>

                  <div className="hero-code-line">
                    <span className="hero-line-number">02</span>
                    <span className="hero-code-text"> result = []</span>
                  </div>

                  <div className="hero-code-line hero-code-warning">
                    <span className="hero-line-number">03</span>
                    <span className="hero-code-text">
                      for user in users_list:
                      <span className="warning-mark">⚠</span>
                    </span>
                  </div>

                  <div className="hero-code-line">
                    <span className="hero-line-number">04</span>
                    <span className="hero-code-text">
                      {"    "}if user.is_active:
                    </span>
                  </div>

                  <div className="hero-code-line">
                    <span className="hero-line-number">05</span>
                    <span className="hero-code-text">
                      {"        "}result.append(user)
                    </span>
                  </div>

                  <div className="hero-code-line">
                    <span className="hero-line-number">06</span>
                    <span className="hero-code-text">
                      return result
                    </span>
                  </div>

                  <div className="hero-code-divider"></div>

                  <div className="hero-code-line optimized-line">
                    <span className="hero-line-number">08</span>
                    <span className="hero-code-text">
                      <span className="hero-code-keyword">return</span>{" "}
                      [user for user in users_list
                    </span>
                  </div>

                  <div className="hero-code-line optimized-line">
                    <span className="hero-line-number">09</span>
                    <span className="hero-code-text">
                      {"    "}if user.is_active]
                    </span>
                  </div>
                </div>

                <aside className="hero-score-panel">
                  <span className="score-label">Overall Score</span>

                  <div className="score-ring">
                    <span>92</span>
                  </div>

                  <strong>Excellent</strong>

                  <div className="score-divider"></div>

                  <div className="score-stat">
                    <span>Issues Found</span>
                    <b>12</b>
                  </div>

                  <div className="score-stat">
                    <span>Suggestions</span>
                    <b>08</b>
                  </div>

                  <div className="score-stat">
                    <span>Files Analyzed</span>
                    <b>24</b>
                  </div>
                </aside>
              </div>
            </div>

            <div className="hero-recommendation">
              <div className="recommendation-icon">✦</div>

              <div className="recommendation-content">
                <div className="recommendation-title-row">
                  <strong>AI Recommendation</strong>
                  <span>Optimization</span>
                </div>

                <p>
                  Use list comprehension to improve performance and
                  readability.
                </p>
              </div>

              <button className="recommendation-action">
                View Details <span>→</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="capabilities-section">
        <div className="capabilities-container">
          <span className="section-label">Core Capabilities</span>

          <h2 className="section-title">
            Designed for Modern Software Engineering
          </h2>

          <p className="section-description">
            Everything you need to ship clean, reliable, high-performance
            code.
          </p>

          <div className="capabilities-grid">
            <article className="capability-card">
              <div className="capability-icon">⌕</div>
              <h3>Deep Code Audits</h3>
              <p>
                Detect hidden bugs, memory leaks, security risks, and
                performance bottlenecks before they reach production.
              </p>
            </article>

            <article className="capability-card">
              <div className="capability-icon">ϟ</div>
              <h3>Instant Refactoring</h3>
              <p>
                Receive clean, idiomatic code suggestions formatted according
                to modern industry best practices.
              </p>
            </article>

            <article className="capability-card">
              <div className="capability-icon">◈</div>
              <h3>Security & Compliance</h3>
              <p>
                Scan for hardcoded secrets, injection vulnerabilities,
                dependency risks, and common security issues.
              </p>
            </article>

            <article className="capability-card">
              <div className="capability-icon">✦</div>
              <h3>Architectural Chat</h3>
              <p>
                Ask AI complex questions about your codebase hierarchy,
                modules, dependencies, and data flow.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="optimization-section">
        <div className="optimization-container">
          <div className="optimization-visual">
            <div className="optimization-window">
              <div className="optimization-header">
                <span>Code Analysis</span>
                <span className="analysis-status">● Analyzed</span>
              </div>

              <div className="optimization-body">
                <div className="optimization-item">
                  <div className="optimization-number">01</div>

                  <div>
                    <strong>Performance</strong>
                    <span>Loop optimization detected</span>
                  </div>

                  <b>+35%</b>
                </div>

                <div className="optimization-item">
                  <div className="optimization-number">02</div>

                  <div>
                    <strong>Readability</strong>
                    <span>Complex logic simplified</span>
                  </div>

                  <b>+28%</b>
                </div>

                <div className="optimization-item">
                  <div className="optimization-number">03</div>

                  <div>
                    <strong>Security</strong>
                    <span>Potential vulnerability found</span>
                  </div>

                  <b>Fixed</b>
                </div>
              </div>
            </div>
          </div>

          <div className="optimization-content">
            <span className="section-label">AI Optimization</span>

            <h2>
              Turn complex code into
              <span> better code.</span>
            </h2>

            <p>
              CodeLens analyzes your implementation and explains exactly what
              can be improved, why it matters, and how the optimized solution
              works.
            </p>

            <div className="optimization-points">
              <div>
                <span>✓</span>
                Better performance
              </div>

              <div>
                <span>✓</span>
                Cleaner architecture
              </div>

              <div>
                <span>✓</span>
                Improved readability
              </div>

              <div>
                <span>✓</span>
                Production-ready suggestions
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="stats-section">
        <div className="stats-container">
          <div className="stat-item">
            <strong>10x</strong>
            <span>Faster Code Reviews</span>
          </div>

          <div className="stat-item">
            <strong>99.4%</strong>
            <span>Issue Detection Accuracy</span>
          </div>

          <div className="stat-item">
            <strong>50K+</strong>
            <span>Commits Analyzed</span>
          </div>
        </div>
      </section>
      <section className="workflow-section">
  <div className="workflow-container">
    <div className="workflow-heading">
      <span className="section-label">How It Works</span>

      <h2 className="section-title">
        From code to clarity
        <span> in three steps.</span>
      </h2>

      <p className="section-description">
        Connect your repository, let CodeLens analyze your codebase, and
        receive actionable recommendations with clear explanations.
      </p>
    </div>

    <div className="workflow-grid">
      <article className="workflow-card">
        <div className="workflow-number">01</div>

        <div className="workflow-icon">⌘</div>

        <h3>Connect Your Code</h3>

        <p>
          Connect a GitHub repository or upload your project directly to
          CodeLens for analysis.
        </p>

        <div className="workflow-line"></div>
      </article>

      <article className="workflow-card">
        <div className="workflow-number">02</div>

        <div className="workflow-icon">⌕</div>

        <h3>AI Analyzes</h3>

        <p>
          Our analysis engine scans your code structure, logic, security,
          performance, and dependencies.
        </p>

        <div className="workflow-line"></div>
      </article>

      <article className="workflow-card">
        <div className="workflow-number">03</div>

        <div className="workflow-icon">✦</div>

        <h3>Improve Your Code</h3>

        <p>
          Get prioritized issues, explanations, optimized solutions, and
          actionable refactoring recommendations.
        </p>

        <div className="workflow-line"></div>
      </article>
    </div>
  </div>
</section>
<section className="analysis-preview-section">
  <div className="analysis-preview-container">
    <div className="analysis-preview-heading">
      <span className="section-label">AI Code Review</span>

      <h2 className="section-title">
        See exactly what
        <span> needs to improve.</span>
      </h2>

      <p className="section-description">
        CodeLens doesn't just find problems. It explains the issue,
        identifies why it matters, and provides a cleaner solution.
      </p>
    </div>

    <div className="analysis-dashboard">
      <div className="analysis-sidebar">
        <div className="analysis-project">
          <span className="project-icon">&lt;/&gt;</span>
          <div>
            <strong>CodeLens Project</strong>
            <span>user-service</span>
          </div>
        </div>

        <div className="analysis-menu">
          <button className="active">Overview</button>
          <button>Issues</button>
          <button>Performance</button>
          <button>Security</button>
          <button>Refactoring</button>
        </div>

        <div className="analysis-progress">
          <span>Analysis Progress</span>

          <div className="progress-track">
            <div className="progress-value"></div>
          </div>

          <strong>100%</strong>
        </div>
      </div>

      <div className="analysis-main">
        <div className="analysis-topbar">
          <div>
            <span>Repository Analysis</span>
            <strong>user-service.py</strong>
          </div>

          <span className="analysis-complete">✓ Complete</span>
        </div>

        <div className="analysis-summary">
          <div className="summary-card">
            <span>Code Quality</span>
            <strong>88</strong>
            <small>Excellent</small>
          </div>

          <div className="summary-card">
            <span>Issues Found</span>
            <strong>07</strong>
            <small>Needs attention</small>
          </div>

          <div className="summary-card">
            <span>Optimizations</span>
            <strong>04</strong>
            <small>Ready to apply</small>
          </div>
        </div>

        <div className="analysis-issue">
          <div className="issue-heading">
            <div className="issue-title">
              <span className="severity-dot"></span>

              <div>
                <strong>Performance Issue</strong>
                <span>Line 03 · user_service.py</span>
              </div>
            </div>

            <span className="medium-badge">Medium</span>
          </div>

          <div className="issue-code">
            <div>
              <span>03</span>
              <code>for user in users_list:</code>
            </div>

            <div>
              <span>04</span>
              <code>result.append(user)</code>
            </div>
          </div>

          <div className="issue-explanation">
            <span>AI Explanation</span>

            <p>
              This loop creates unnecessary operations when filtering
              active users. A list comprehension provides a cleaner and
              more efficient implementation.
            </p>
          </div>

          <div className="better-solution">
            <div className="solution-header">
              <span>Recommended Solution</span>
              <span className="optimized-badge">Optimized</span>
            </div>

            <div className="solution-code">
              <span>return [user for user in users_list if user.is_active]</span>
            </div>
          </div>

          <div className="issue-impact">
            <div>
              <span>Performance</span>
              <strong>+35%</strong>
            </div>

            <div>
              <span>Readability</span>
              <strong>+28%</strong>
            </div>

            <div>
              <span>Complexity</span>
              <strong>O(n)</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

    </main>
  );
}

export default Landing;