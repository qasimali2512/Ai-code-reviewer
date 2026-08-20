import "./UploadRepository.css";

function UploadRepository() {
  return (
    <main className="upload-page">
      <div className="upload-container">
        <div className="upload-header">
          <span className="section-label">Repository Analysis</span>

          <h1>
            Connect your
            <span> codebase.</span>
          </h1>

          <p>
            Connect a GitHub repository or upload your project to start
            analyzing code quality, security, performance, and architecture.
          </p>
        </div>

        <div className="source-grid">
          <div className="source-card">
            <div className="source-icon">⌘</div>

            <h2>Connect GitHub</h2>

            <p>
              Analyze a repository directly from your GitHub account.
            </p>

            <button className="source-button primary">
              Connect GitHub
              <span>→</span>
            </button>

            <div className="source-note">
              Private and public repositories supported
            </div>
          </div>

          <div className="source-card">
            <div className="source-icon">↑</div>

            <h2>Upload Project</h2>

            <p>
              Upload your project as a ZIP file and start an instant analysis.
            </p>

            <label className="upload-dropzone">
              <input type="file" accept=".zip" />

              <span className="upload-symbol">↑</span>

              <strong>Drop your ZIP file here</strong>

              <span>or click to browse</span>

              <small>Maximum file size: 100 MB</small>
            </label>
          </div>
        </div>

        <div className="analysis-info">
          <div className="info-item">
            <span>01</span>
            <div>
              <strong>Code Structure</strong>
              <p>Understand files, modules, dependencies and architecture.</p>
            </div>
          </div>

          <div className="info-item">
            <span>02</span>
            <div>
              <strong>AI Review</strong>
              <p>Detect bugs, inefficient logic and code quality issues.</p>
            </div>
          </div>

          <div className="info-item">
            <span>03</span>
            <div>
              <strong>Recommendations</strong>
              <p>Get clear explanations and better implementation suggestions.</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default UploadRepository;