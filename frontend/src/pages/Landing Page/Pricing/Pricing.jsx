import { useState } from "react";
import "./Pricing.css";

const plans = [
  {
    name: "Starter",
    description: "For developers exploring AI-powered code intelligence.",
    monthly: 0,
    yearly: 0,
    label: "FREE",
    features: [
      "5 repositories",
      "1,000 files analyzed",
      "Basic code analysis",
      "Code quality insights",
      "Community support",
    ],
  },
  {
    name: "Developer",
    description: "For developers who want deeper analysis and faster reviews.",
    monthly: 19,
    yearly: 15,
    label: "POPULAR",
    features: [
      "Unlimited repositories",
      "50,000 files analyzed",
      "Advanced AI code review",
      "Security intelligence",
      "AI refactoring suggestions",
      "Priority support",
    ],
  },
  {
    name: "Team",
    description: "For teams building and maintaining production software.",
    monthly: 49,
    yearly: 39,
    label: "TEAMS",
    features: [
      "Everything in Developer",
      "Unlimited file analysis",
      "Team collaboration",
      "Advanced security scanning",
      "Architecture insights",
      "Custom AI rules",
      "Dedicated support",
    ],
  },
];

function Pricing() {
  const [yearly, setYearly] = useState(false);

  return (
    <main className="pricing-page">
      <section className="pricing-hero">
        <div className="pricing-grid"></div>

        <div className="pricing-orbit pricing-orbit-one"></div>
        <div className="pricing-orbit pricing-orbit-two"></div>

        <div className="pricing-hero-content">
          <span className="pricing-eyebrow">
            <i></i>
            SIMPLE, TRANSPARENT PRICING
          </span>

          <h1>
            Intelligence
            <span>that scales with you.</span>
          </h1>

          <p>
            Start analyzing your code for free. Upgrade when you need deeper
            intelligence, faster reviews and powerful team capabilities.
          </p>

          <div className="billing-switch">
            <button
              className={!yearly ? "active" : ""}
              onClick={() => setYearly(false)}
            >
              Monthly
            </button>

            <button
              className={yearly ? "active" : ""}
              onClick={() => setYearly(true)}
            >
              Yearly
              <span>Save 20%</span>
            </button>
          </div>
        </div>
      </section>

      <section className="pricing-section">
        <div className="pricing-cards">
          {plans.map((plan, index) => (
            <article
              key={plan.name}
              className={`pricing-card ${
                index === 1 ? "pricing-card-featured" : ""
              }`}
            >
              {plan.label && (
                <div className="pricing-label">
                  {plan.label}
                </div>
              )}

              <div className="pricing-card-top">
                <span className="pricing-index">
                  0{index + 1}
                </span>

                <h2>{plan.name}</h2>

                <p>{plan.description}</p>
              </div>

              <div className="pricing-price">
                <span className="currency">$</span>

                <strong>
                  {yearly ? plan.yearly : plan.monthly}
                </strong>

                <span className="period">/month</span>
              </div>

              <button className="pricing-button">
                {index === 0
                  ? "Get Started"
                  : index === 1
                  ? "Start Free Trial"
                  : "Choose Team"}

                <span>→</span>
              </button>

              <div className="pricing-divider"></div>

              <span className="includes">
                {index === 0
                  ? "Everything you need to start"
                  : index === 1
                  ? "Everything in Starter, plus"
                  : "Everything in Developer, plus"}
              </span>

              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <span className="check">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>

              <div className="pricing-card-glow"></div>
            </article>
          ))}
        </div>
      </section>

      <section className="pricing-comparison">
        <div className="comparison-heading">
          <span>WHY CODELENS AI</span>

          <h2>
            More than a pricing plan.
            <br />
            <em>A smarter workflow.</em>
          </h2>
        </div>

        <div className="comparison-grid">
          <div className="comparison-item">
            <div className="comparison-icon">&lt;/&gt;</div>
            <h3>AI Code Intelligence</h3>
            <p>
              Understand complex repositories with contextual AI-powered
              analysis.
            </p>
          </div>

          <div className="comparison-item">
            <div className="comparison-icon">✦</div>
            <h3>Continuous Improvements</h3>
            <p>
              Find issues, understand them and improve your implementation
              faster.
            </p>
          </div>

          <div className="comparison-item">
            <div className="comparison-icon">⌁</div>
            <h3>Built for Developers</h3>
            <p>
              A focused developer experience designed around real codebases.
            </p>
          </div>
        </div>
      </section>

      <section className="pricing-bottom">
        <div className="pricing-bottom-orbit"></div>

        <span>READY TO CODE WITH INTELLIGENCE?</span>

        <h2>
          Start understanding
          <br />
          <em>your code.</em>
        </h2>

        <p>
          Begin with the free plan and discover what CodeLensAI can do for
          your entire codebase.
        </p>

        <button>
          Get Started
          <span>→</span>
        </button>
      </section>
    </main>
  );
}

export default Pricing;