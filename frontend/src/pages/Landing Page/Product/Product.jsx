import "./Product.css";

function Product() {
  const features = [
    {
      number: "01",
      title: "Analyze",
      text: "Scan an entire repository and identify bugs, complexity, performance problems, and maintainability issues.",
    },
    {
      number: "02",
      title: "Review",
      text: "Get AI-powered code reviews with explanations, severity, impact, and recommendations.",
    },
    {
      number: "03",
      title: "Refactor",
      text: "Find better implementations and understand exactly why the suggested code is cleaner or more efficient.",
    },
    {
      number: "04",
      title: "Clean",
      text: "Remove unnecessary comments, unused imports, duplicate code, extra whitespace, and other code clutter.",
    },
    {
      number: "05",
      title: "Understand",
      text: "Explore your architecture, dependencies, modules, and data flow through AI-powered codebase intelligence.",
    },
    {
      number: "06",
      title: "Ask",
      text: "Chat with your codebase and ask questions about files, functions, dependencies, architecture, and implementation.",
    },
  ];

  return (
    <main className="product-page">
      <section className="product-hero">
        <div className="product-hero-content">
          <div className="product-badge">
            <span></span>
            THE CODELENS AI PLATFORM
          </div>

          <h1>
            Understand your code.
            <strong>Improve everything.</strong>
          </h1>

          <p>
            CodeLensAI helps you analyze, understand and improve your entire
            codebase with AI-powered insights that actually make a difference.
          </p>

          <div className="product-actions">
            <button className="product-primary-btn">
              Analyze Your Code <span>→</span>
            </button>

            <button className="product-secondary-btn">
              <span className="github-icon">◉</span>
              Connect GitHub
            </button>
          </div>

          <div className="product-benefits">
            <div>
              <span className="benefit-icon">◯</span>
              <div>
                <h4>Private & Secure</h4>
                <p>Your code is always safe and encrypted</p>
              </div>
            </div>

            <div>
              <span className="benefit-icon">ϟ</span>
              <div>
                <h4>AI-Powered</h4>
                <p>Advanced models for deeper understanding</p>
              </div>
            </div>

            <div>
              <span className="benefit-icon">◷</span>
              <div>
                <h4>Save Time</h4>
                <p>Automate reviews and find issues faster</p>
              </div>
            </div>

            <div>
              <span className="benefit-icon">&lt;/&gt;</span>
              <div>
                <h4>Developer First</h4>
                <p>Built for developers, by developers</p>
              </div>
            </div>
          </div>
        </div>

        <div className="product-dashboard-wrap">
          <div className="product-dashboard">
            <div className="dashboard-header">
              <div className="dashboard-brand">
                <span>&lt;/&gt;</span>
                Repository Overview
              </div>
            </div>

            <div className="dashboard-top">
              <div className="quality-panel">
                <span className="panel-label">Code Quality</span>

                <div className="quality-content">
                  <div className="quality-circle">
                    <strong>88</strong>
                    <small>Good</small>
                  </div>

                  <div className="quality-stats">
                    <div>
                      <span>Bugs</span>
                      <b>12</b>
                    </div>
                    <div>
                      <span>Complexity</span>
                      <b>8</b>
                    </div>
                    <div>
                      <span>Security</span>
                      <b>5</b>
                    </div>
                    <div>
                      <span>Performance</span>
                      <b>3</b>
                    </div>
                  </div>
                </div>
              </div>

              <div className="language-panel">
                <span className="panel-label">Languages</span>

                <div className="language-content">
                  <div className="language-chart"></div>

                  <div className="language-list">
                    <span><i></i>Python <b>45%</b></span>
                    <span><i></i>JavaScript <b>30%</b></span>
                    <span><i></i>TypeScript <b>15%</b></span>
                    <span><i></i>Other <b>10%</b></span>
                  </div>
                </div>
              </div>
            </div>

            <div className="dashboard-bottom">
              <div className="issues-panel">
                <span className="panel-label">Issues</span>

                <div className="code-window">
                  <span>01&nbsp;&nbsp; def get_users(users):</span>
                  <span>02&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; active = []</span>
                  <span>03&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; for user in users:</span>
                  <span>04&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; if user.is_active:</span>
                  <span>05&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; active.append(user)</span>
                  <span>06&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; return active</span>
                </div>

                <div className="code-result">
                  return user for user in users if user.is_active
                </div>

                <div className="ai-tip">
                  <span>✦</span>
                  Use list comprehension
                  <small>for better readability</small>
                </div>
              </div>

              <div className="activity-panel">
                <span className="panel-label">Recent Activity</span>

                <div className="activity-item">
                  <span>✓</span>
                  <div>
                    <b>Analysis completed</b>
                    <small>2 min ago</small>
                  </div>
                </div>

                <div className="activity-item">
                  <span>✓</span>
                  <div>
                    <b>12 issues found</b>
                    <small>3 min ago</small>
                  </div>
                </div>

                <div className="activity-item">
                  <span>✓</span>
                  <div>
                    <b>Suggestions ready</b>
                    <small>5 min ago</small>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="dashboard-dots"></div>
        </div>
      </section>

      <section className="product-capabilities">
        <div className="capability-heading">
          <div className="capability-label">
            <span></span>
            WHAT YOU CAN DO
            <span></span>
          </div>

          <h2>One platform. Complete code intelligence.</h2>

          <p>
            Everything you need to analyze, understand, clean, refactor and
            improve your codebase from one intelligent platform.
          </p>
        </div>

        <div className="product-feature-grid">
          {features.map((feature) => (
            <article className="product-feature-card" key={feature.number}>
              <span className="feature-number">{feature.number}</span>

              <div className="feature-card-content">
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </div>

              <div className="feature-glow"></div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default Product;