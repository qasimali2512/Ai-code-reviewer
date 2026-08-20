import "./HowItWorks.css";

const steps = [
  {
    number: "01",
    title: "Connect your repository",
    text: "Connect GitHub or upload your project and let CodeLensAI understand your entire codebase.",
    tag: "INPUT",
    code: "repository.connect()",
  },
  {
    number: "02",
    title: "AI scans your code",
    text: "Our analysis engine maps files, dependencies, functions and potential issues across your project.",
    tag: "ANALYSIS",
    code: "ai.scan(repository)",
  },
  {
    number: "03",
    title: "Understand the problems",
    text: "CodeLensAI explains bugs, complexity, security risks and maintainability issues in plain language.",
    tag: "INSIGHT",
    code: "issues.explain()",
  },
  {
    number: "04",
    title: "Improve your code",
    text: "Get practical recommendations, cleaner implementations and actionable improvements for your code.",
    tag: "ACTION",
    code: "code.improve()",
  },
];

function HowItWorks() {
  return (
    <main className="how-page">
      <section className="how-hero">
        <div className="how-grid"></div>

        <div className="how-hero-content">
          <div className="how-eyebrow">
            <i></i>
            HOW CODELENS AI WORKS
          </div>

          <h1>
            From code
            <span>to clarity.</span>
          </h1>

          <p>
            Understand exactly what happens when CodeLensAI analyzes your
            repository, finds problems and turns complex code into useful
            insights.
          </p>

          <div className="how-hero-actions">
            <button className="how-primary">
              Start Analyzing <span>→</span>
            </button>

            <button className="how-secondary">
              Explore Features
            </button>
          </div>
        </div>

        <div className="how-orbit">
          <div className="how-orbit-ring how-orbit-one"></div>
          <div className="how-orbit-ring how-orbit-two"></div>
          <div className="how-orbit-ring how-orbit-three"></div>

          <div className="orbit-core">
            <div className="core-icon">&lt;/&gt;</div>
            <strong>AI</strong>
            <span>ANALYZING</span>
          </div>

          <div className="orbit-node node-one">01</div>
          <div className="orbit-node node-two">02</div>
          <div className="orbit-node node-three">03</div>
        </div>
      </section>

      <section className="how-process">
        <div className="process-intro">
          <span>THE PROCESS</span>

          <h2>
            Four steps.
            <br />
            <em>One smarter codebase.</em>
          </h2>

          <p>
            CodeLensAI takes your project through a continuous intelligence
            pipeline designed to make every stage of development clearer.
          </p>
        </div>

        <div className="process-timeline">
          <div className="how-timeline-line">
            <div className="timeline-progress"></div>
          </div>

          {steps.map((step, index) => (
            <article
              className={`process-step step-${index + 1}`}
              key={step.number}
            >
              <div className="step-marker">
                <span>{step.number}</span>
              </div>

              <div className="step-content">
                <div className="step-top">
                  <span>{step.tag}</span>
                  <b>0{index + 1}</b>
                </div>

                <h3>{step.title}</h3>

                <p>{step.text}</p>

                <div className="step-code">
                  <span className="code-dot"></span>
                  <code>{step.code}</code>
                  <span className="code-cursor">_</span>
                </div>
              </div>

              <div className="step-visual">
                <div className="visual-window">
                  <div className="visual-header">
                    <div className="visual-dots">
                      <i></i>
                      <i></i>
                      <i></i>
                    </div>

                    <span>CODELENS ENGINE</span>

                    <b>LIVE</b>
                  </div>

                  <div className="visual-body">
                    <div className="visual-lines">
                      <span></span>
                      <span></span>
                      <span className="long"></span>
                      <span></span>
                      <span className="medium"></span>
                      <span></span>
                    </div>

                    <div className="visual-scan"></div>
                  </div>

                  <div className="visual-result">
                    <i>✓</i>

                    <span>
                      {index === 0
                        ? "Repository connected"
                        : index === 1
                        ? "Analysis complete"
                        : index === 2
                        ? "12 issues detected"
                        : "Recommendations ready"}
                    </span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="how-bottom">
        <div className="bottom-glow"></div>

        <span>INTELLIGENCE IN EVERY STEP</span>

        <h2>
          Your code.
          <br />
          <em>Understood.</em>
        </h2>

        <p>
          Stop guessing what your code is doing. Let CodeLensAI turn your
          entire repository into something you can understand and improve.
        </p>

        <button>
          Analyze Your Code <span>→</span>
        </button>
      </section>
    </main>
  );
}

export default HowItWorks;