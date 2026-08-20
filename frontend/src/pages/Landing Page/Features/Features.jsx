import { useState } from "react";
import "./Features.css";

const features = [
  {
    id: "01",
    title: "Deep Code Analysis",
    short: "Analyze",
    description:
      "Understand your entire repository with AI-powered analysis that identifies bugs, complexity, performance issues and maintainability problems.",
    metric: "98.4%",
    metricLabel: "Detection Accuracy",
    code: [
      "function processUsers(users) {",
      "  const result = [];",
      "  for (const user of users) {",
      "    if (user.active) {",
      "      result.push(user);",
      "    }",
      "  }",
      "  return result;",
      "}",
    ],
  },
  {
    id: "02",
    title: "Intelligent Code Review",
    short: "Review",
    description:
      "Get contextual AI reviews that explain what is wrong, why it matters and how the code can be improved.",
    metric: "12",
    metricLabel: "Issues Found",
    code: [
      "const users = data.filter(",
      "  user => user.isActive",
      ");",
      "",
      "// AI Review",
      "✓ Improved readability",
      "✓ Reduced complexity",
      "⚠ Missing validation",
    ],
  },
  {
    id: "03",
    title: "Automatic Refactoring",
    short: "Refactor",
    description:
      "Transform complex code into cleaner and more efficient implementations while understanding exactly what changed.",
    metric: "3.5x",
    metricLabel: "Faster Execution",
    code: [
      "Before",
      "for (let i = 0; i < items.length; i++) {",
      "  process(items[i]);",
      "}",
      "",
      "After",
      "items.forEach(process);",
      "",
      "Optimization: +35%",
    ],
  },
  {
    id: "04",
    title: "Security Intelligence",
    short: "Security",
    description:
      "Detect vulnerable patterns, hardcoded secrets, injection risks and dependency problems before they reach production.",
    metric: "24",
    metricLabel: "Risks Detected",
    code: [
      "const apiKey = process.env.API_KEY;",
      "",
      "Security Scanner",
      "───────────────",
      "✓ Environment variable",
      "✓ Dependency check",
      "⚠ Input validation",
      "✓ Authentication",
    ],
  },
];

function Features() {
  const [active, setActive] = useState(0);
  const feature = features[active];

  return (
    <main className="features-page">
      <section className="features-hero">     
        <div className="features-grid-bg"></div>

        <div className="features-hero-content">
          <span className="features-eyebrow">
            <i></i>
            BUILT FOR MODERN DEVELOPERS
          </span>

          <h1>
            Intelligence
            <span>inside your code.</span>
          </h1>

          <p>
            Powerful AI capabilities designed to help developers understand,
            review, secure and improve software faster.
          </p>

          <div className="features-stats">
            <div>
              <strong>50K+</strong>
              <span>Files Analyzed</span>
            </div>

            <div>
              <strong>99.4%</strong>
              <span>Detection Accuracy</span>
            </div>

            <div>
              <strong>10x</strong>
              <span>Faster Reviews</span>
            </div>
          </div>
        </div>

        <div className="features-visual">
            <div className="features-orbit features-orbit-one"></div>
        <div className="features-orbit features-orbit-two"></div>
          <div className="scanner-ring"></div>
          <div className="scanner-ring ring-two"></div>

          <div className="feature-code-card">
            <div className="code-card-top">
              <div className="window-dots">
                <i></i>
                <i></i>
                <i></i>
              </div>

              <span>AI ANALYSIS</span>

              <b>LIVE</b>
            </div>

            <div className="code-lines">
              {[
                "01",
                "02",
                "03",
                "04",
                "05",
                "06",
                "07",
                "08",
              ].map((line, index) => (
                <div key={line}>
                  <small>{line}</small>
                  <span className={index === 4 ? "highlight-line" : ""}>
                    {[
                      "def analyze_repository(repo):",
                      "    issues = scanner.scan(repo)",
                      "    complexity = calculate(repo)",
                      "    security = security_check(repo)",
                      "    return Intelligence(",
                      "        issues=issues,",
                      "        complexity=complexity,",
                      "        security=security",
                    ][index]}
                  </span>
                </div>
              ))}
            </div>

            <div className="scan-line"></div>
          </div>

          <div className="floating-score">
            <span>CODE QUALITY</span>
            <strong>94</strong>
            <small>Excellent</small>
          </div>

          <div className="floating-issue">
            <span>●</span>
            3 issues resolved
          </div>
        </div>
      </section>

      <section className="feature-explorer">
        <div className="explorer-heading">
          <span>CORE CAPABILITIES</span>
          <h2>Everything your code needs.</h2>
          <p>
            Explore the intelligence behind CodeLensAI and see how every
            capability works together.
          </p>
        </div>

        <div className="feature-selector">
          {features.map((item, index) => (
            <button
              key={item.id}
              className={active === index ? "active" : ""}
              onClick={() => setActive(index)}
            >
              <span>{item.id}</span>
              {item.short}
            </button>
          ))}
        </div>

        <div className="feature-showcase">
          <div className="showcase-info">
            <span className="showcase-number">{feature.id}</span>

            <h3>{feature.title}</h3>

            <p>{feature.description}</p>

            <div className="showcase-metric">
              <strong>{feature.metric}</strong>
              <span>{feature.metricLabel}</span>
            </div>

            <button className="explore-btn">
              Explore capability
              <span>→</span>
            </button>
          </div>

          <div className="showcase-code">
            <div className="showcase-header">
              <span>codelens-analysis.py</span>

              <span className="analysis-status">
                <i></i>
                Analyzing
              </span>
            </div>

            <div className="showcase-code-body">
              {feature.code.map((line, index) => (
                <div key={index}>
                  <small>{String(index + 1).padStart(2, "0")}</small>
                  <span>{line}</span>
                </div>
              ))}
            </div>

            <div className="ai-result">
              <div className="result-icon">✦</div>

              <div>
                <strong>AI Recommendation</strong>
                <p>
                  Code analyzed successfully. Improvements are ready to
                  review.
                </p>
              </div>

              <span className="result-check">✓</span>
            </div>
          </div>
        </div>
      </section>

      <section className="feature-process">
        <div className="process-heading">
          <span>HOW IT WORKS</span>
          <h2>From code to clarity.</h2>
        </div>

        <div className="process-track">
          <div className="features-process-line"></div>

          <div className="process-item">
            <div className="process-number">01</div>
            <h3>Connect</h3>
            <p>Connect your GitHub repository securely.</p>
          </div>

          <div className="process-item">
            <div className="process-number">02</div>
            <h3>Analyze</h3>
            <p>AI scans your architecture and codebase.</p>
          </div>

          <div className="process-item">
            <div className="process-number">03</div>
            <h3>Understand</h3>
            <p>Issues and patterns become easy to understand.</p>
          </div>

          <div className="process-item">
            <div className="process-number">04</div>
            <h3>Improve</h3>
            <p>Apply intelligent recommendations instantly.</p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Features;