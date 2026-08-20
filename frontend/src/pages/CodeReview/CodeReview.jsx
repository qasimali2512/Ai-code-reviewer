import "./CodeReview.css";

function CodeReview() {
  return (
    <main className="code-review-page">
      <div className="code-review-container">
        <div className="code-review-header">
          <div>
            <span className="section-label">AI Code Review</span>

            <h1>
              Review your <span>code.</span>
            </h1>

            <p>
              Understand what your code is doing, why an issue matters, and
              how it can be improved.
            </p>
          </div>

          <div className="review-file">
            <span>&lt;/&gt;</span>
            <div>
              <strong>user_service.py</strong>
              <small>main branch</small>
            </div>
          </div>
        </div>

        <div className="review-toolbar">
          <div className="review-breadcrumb">
            <span>user-service</span>
            <b>/</b>
            <span>services</span>
            <b>/</b>
            <strong>user_service.py</strong>
          </div>

          <div className="review-actions">
            <button>Previous</button>
            <button>Next</button>
            <button className="review-refactor-btn">
              Apply Suggestion
            </button>
          </div>
        </div>

        <div className="review-workspace">
          <section className="code-panel">
            <div className="code-panel-header">
              <div>
                <span>Source Code</span>
                <strong>user_service.py</strong>
              </div>

              <span className="language-badge">Python</span>
            </div>

            <div className="code-editor">
              <div className="code-line">
                <span className="line-number">38</span>
                <code>def get_active_users(users):</code>
              </div>

              <div className="code-line">
                <span className="line-number">39</span>
                <code>    active_users = []</code>
              </div>

              <div className="code-line">
                <span className="line-number">40</span>
                <code>    </code>
              </div>

              <div className="code-line highlighted">
                <span className="line-number">41</span>
                <code>    for user in users:</code>
                <span className="line-warning">!</span>
              </div>

              <div className="code-line highlighted">
                <span className="line-number">42</span>
                <code>        if user.is_active:</code>
              </div>

              <div className="code-line highlighted">
                <span className="line-number">43</span>
                <code>            active_users.append(user)</code>
              </div>

              <div className="code-line">
                <span className="line-number">44</span>
                <code>    </code>
              </div>

              <div className="code-line">
                <span className="line-number">45</span>
                <code>    return active_users</code>
              </div>
            </div>

            <div className="code-footer">
              <span>8 lines</span>
              <span>Issue detected · Lines 41–43</span>
            </div>
          </section>

          <aside className="review-panel">
            <div className="review-panel-header">
              <div>
                <span>AI Review</span>
                <h2>Inefficient implementation</h2>
              </div>

              <span className="review-severity">Medium</span>
            </div>

            <div className="review-section">
              <span className="review-label">What's happening?</span>

              <p>
                The code manually creates a list and repeatedly appends
                matching users inside a loop.
              </p>
            </div>

            <div className="review-section">
              <span className="review-label">Why improve it?</span>

              <p>
                This approach is more verbose than necessary and makes the
                intent of the operation less clear.
              </p>
            </div>

            <div className="review-section">
              <span className="review-label">Recommended solution</span>

              <div className="recommended-code">
                <code>
                  active_users = [
                  <br />
                  &nbsp;&nbsp;user for user in users
                  <br />
                  &nbsp;&nbsp;if user.is_active
                  <br />
                  ]
                </code>
              </div>
            </div>

            <div className="review-impact">
              <div>
                <span>Readability</span>
                <strong>+28%</strong>
              </div>

              <div>
                <span>Complexity</span>
                <strong>Lower</strong>
              </div>

              <div>
                <span>Performance</span>
                <strong>Improved</strong>
              </div>
            </div>

            <button className="apply-review-btn">
              Apply Recommended Change
              <span>→</span>
            </button>
          </aside>
        </div>

        <div className="review-bottom">
          <div>
            <span>Review Progress</span>

            <div className="review-progress">
              <div></div>
            </div>
          </div>

          <strong>7 / 12 issues reviewed</strong>
        </div>
      </div>
    </main>
  );
}

export default CodeReview;