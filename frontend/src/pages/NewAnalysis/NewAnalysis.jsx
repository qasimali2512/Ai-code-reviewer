import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar/Sidebar";
import "./NewAnalysis.css";

const Icon = ({ name, size = 22 }) => {
  const paths = {
    home: (
      <>
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V21h14V9.5" />
        <path d="M9 21v-7h6v7" />
      </>
    ),

    folder: (
      <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4H10l2 2h6.5A2.5 2.5 0 0 1 21 8.5v9A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z" />
    ),

    plus: (
      <>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </>
    ),

    github: (
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3.3-.4 6.7-1.6 6.7-7A5.4 5.4 0 0 0 19.3 4 5 5 0 0 0 19.2.5S17.9.1 15 2a13.4 13.4 0 0 0-6 0C6.1.1 4.8.5 4.8.5A5 5 0 0 0 4.7 4a5.4 5.4 0 0 0-1.4 3.5c0 5.4 3.4 6.6 6.7 7A4.8 4.8 0 0 0 9 18v4" />
    ),

    history: (
      <>
        <path d="M3 12a9 9 0 1 0 3-6.7" />
        <path d="M3 4v6h6" />
        <path d="M12 7v5l3 2" />
      </>
    ),

    sparkle: (
      <>
        <path d="m12 3-1.4 5.6L5 10l5.6 1.4L12 17l1.4-5.6L19 10l-5.6-1.4z" />
        <path d="m19 16-.7 2.3L16 19l2.3.7L19 22l.7-2.3L19 19l-2.3-.7z" />
      </>
    ),

    download: (
      <>
        <path d="M12 3v12" />
        <path d="m7 10 5 5 5-5" />
        <path d="M4 20h16" />
      </>
    ),

    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.2h-2.6v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H4v-2.6h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5V4h2.6v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1.3Z" />
      </>
    ),

    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),

    menu: <path d="M4 7h16M4 12h16M4 17h16" />,

    upload: (
      <>
        <path d="M12 16V4" />
        <path d="m7 9 5-5 5 5" />
        <path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
      </>
    ),

    file: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6" />
      </>
    ),

    close: (
      <>
        <path d="m7 7 10 10" />
        <path d="m17 7-10 10" />
      </>
    ),

    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),

    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 2.5 2.5L16 9" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
};

function NewAnalysis() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [projectName, setProjectName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getLoggedInUser = () => {
    try {
      return JSON.parse(
        localStorage.getItem("user") || "null"
      );
    } catch {
      return null;
    }
  };

  const user = getLoggedInUser();
  const userId = user?.id;

  // =====================================================
  // LOGGED-IN USER
  // =====================================================

  // =====================================================
  // FILE SELECT
  // =====================================================

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];

    setError("");
    setSuccess("");

    if (!file) {
      return;
    }

    const allowedExtensions = [
      ".zip", ".py", ".js", ".jsx", ".ts", ".tsx",
      ".java", ".c", ".cpp", ".cs", ".go", ".php",
      ".rb", ".rs", ".html", ".css", ".sql",
    ];

    const extension =
      "." + file.name.split(".").pop().toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      setError(
        "Unsupported file type. Please select a ZIP project or a supported code file."
      );
      setSelectedFile(null);
      event.target.value = "";
      return;
    }

    const maxSize = 100 * 1024 * 1024;

    if (file.size > maxSize) {
      setError("File size must be less than 100 MB.");
      setSelectedFile(null);
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  // =====================================================
  // OPEN FILE PICKER
  // =====================================================

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  // =====================================================
  // REMOVE FILE
  // =====================================================

  const removeFile = () => {
    setSelectedFile(null);
    setError("");
    setSuccess("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // =====================================================
  // START ANALYSIS
  // =====================================================

  const handleStartAnalysis = async () => {
    setError("");
    setSuccess("");

    // Project name required
    if (!projectName.trim()) {
      setError("Please enter a project name first.");
      return;
    }

    // File required
    if (!selectedFile) {
      setError("Please select a ZIP project or code file first.");
      return;
    }

    // Logged-in user is required.
    if (!userId) {
      setError(
        "User information not found. Please login again."
      );
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("file", selectedFile);
      formData.append("user_id", String(userId));
      formData.append("project_name", projectName.trim());

      const response = await fetch(
        `${import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"}/api/analyze/`,
        {
          method: "POST",
          body: formData,
        }
      );

      let data;

      try {
        data = await response.json();
      } catch {
        throw new Error("Invalid response from backend.");
      }

      if (!response.ok) {
        throw new Error(
          data?.detail ||
            data?.message ||
            "Analysis failed."
        );
      }

      console.log("Analysis response:", data);

      setSuccess(
        "Project uploaded and analysis completed successfully."
      );

      // Save latest analysis
      localStorage.setItem(
        "latestAnalysis",
        JSON.stringify(data)
      );

      // If backend returns analysis_id,
      // go to analysis result page.
      if (data.analysis_id) {
        navigate(`/analysis/${data.analysis_id}`);
      } else if (data.id) {
        navigate(`/analysis/${data.id}`);
      } else {
        setSuccess(
          "Analysis completed successfully."
        );
      }
    } catch (err) {
      console.error("Analysis error:", err);

      setError(
        err.message ||
          "Something went wrong while analyzing the project."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="new-analysis-page">

      {/* =================================================
          SIDEBAR
      ================================================= */}

      <Sidebar active="new-analysis" />

      {/* =================================================
          MAIN
      ================================================= */}

      <main className="analysis-main">

        {/* TOP BAR */}

        <div className="analysis-topbar">

          <button className="analysis-mobile-menu">
            <Icon name="menu" size={28} />
          </button>

          <div className="analysis-topbar-actions">

            <button className="analysis-notification">
              <Icon name="bell" size={24} />
            </button>

            <div className="analysis-top-avatar">
              Q
            </div>

          </div>

        </div>

        {/* WAVE */}

        <div className="analysis-wave">
          <span />
          <span />
          <span />
        </div>

        {/* =================================================
            HEADING
        ================================================= */}

        <section className="analysis-heading">

          <div>

            <span className="analysis-eyebrow">
              CODE ANALYSIS
            </span>

            <h1>
              Start a new <span>analysis.</span>
            </h1>

            <p>
              Upload your project or connect a repository
              to analyze your code with AI-powered intelligence.
            </p>

          </div>

        </section>

        {/* =================================================
            OPTIONS
        ================================================= */}

        <section className="analysis-options">

          {/* =================================================
              UPLOAD PROJECT
          ================================================= */}

          <div className="analysis-card upload-card">

            <div className="analysis-card-header">

              <div className="analysis-card-icon cyan">
                <Icon name="upload" size={27} />
              </div>

              <span className="analysis-recommended">
                RECOMMENDED
              </span>

            </div>

            <h2>
              Upload a project
            </h2>

            <p>
              Upload a ZIP project or a single source-code file
              and let CodeLensAI analyze code quality, security
              and performance.
            </p>

            {/* HIDDEN INPUT */}

            <input
              ref={fileInputRef}
              type="file"
              accept=".zip,.py,.js,.jsx,.ts,.tsx,.java,.c,.cpp,.cs,.go,.php,.rb,.rs,.html,.css,.sql"
              onChange={handleFileSelect}
              style={{ display: "none" }}
            />

            {/* PROJECT NAME */}

            <div className="analysis-project-name">

              <div className="analysis-project-name-label-row">

                <label htmlFor="project-name">
                  Project name
                </label>

                <span className="analysis-project-name-required">
                  Required
                </span>

              </div>

              <div className="analysis-project-name-input">

                <Icon
                  name="file"
                  size={18}
                />

                <input
                  id="project-name"
                  type="text"
                  value={projectName}
                  onChange={(event) => {
                    setProjectName(event.target.value);
                    setError("");
                    setSuccess("");
                  }}
                  placeholder="e.g. AI Code Reviewer"
                  maxLength={80}
                  autoComplete="off"
                />

                <span className="analysis-project-name-count">
                  {projectName.length}/80
                </span>

              </div>

              <small>
                Give your codebase a clear name so you can easily find it
                in your project workspace later.
              </small>

            </div>

            {/* FILE UPLOAD */}

            {!selectedFile ? (

              <div
                className="analysis-upload-box"
                onClick={openFilePicker}
              >

                <div className="analysis-upload-icon">
                  <Icon name="upload" size={32} />
                </div>

                <h3>
                  Drop your project or file here
                </h3>

                <span>
                  ZIP project or single code file
                </span>

                <button
                  type="button"
                  className="analysis-primary-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    openFilePicker();
                  }}
                >
                  Choose Project

                  <Icon
                    name="arrow"
                    size={18}
                  />
                </button>

              </div>

            ) : (

              <div className="analysis-selected-file">

                <div className="analysis-selected-file-icon">
                  <Icon name="file" size={28} />
                </div>

                <div className="analysis-selected-file-info">

                  <strong>
                    {selectedFile.name}
                  </strong>

                  <span>
                    ZIP Project •{" "}
                    {(
                      selectedFile.size /
                      1024 /
                      1024
                    ).toFixed(2)}
                    {" "}MB
                  </span>

                </div>

                <button
                  type="button"
                  className="analysis-remove-file"
                  onClick={removeFile}
                >
                  <Icon
                    name="close"
                    size={20}
                  />
                </button>

              </div>

            )}

            {/* ERROR */}

            {error && (
              <div className="analysis-message error">
                {error}
              </div>
            )}

            {/* SUCCESS */}

            {success && (
              <div className="analysis-message success">
                {success}
              </div>
            )}

            {/* START ANALYSIS */}

            <button
              type="button"
              className="analysis-start-btn"
              onClick={handleStartAnalysis}
              disabled={
                loading ||
                !userId ||
                !projectName.trim()
              }
            >

              {loading ? (

                <>
                  <span className="analysis-spinner" />
                  Analyzing project...
                </>

              ) : (

                <>
                  Start Analysis

                  <Icon
                    name="arrow"
                    size={18}
                  />
                </>

              )}

            </button>

            {/* SUPPORTED */}

            <div className="analysis-supported">

              <span>
                <Icon name="check" size={15} />
                ZIP & single files
              </span>

              <span>
                <Icon name="check" size={15} />
                Multiple languages
              </span>

              <span>
                <Icon name="check" size={15} />
                Max 100 MB
              </span>

            </div>

          </div>

          {/* =================================================
              GITHUB
          ================================================= */}

          <div className="analysis-card github-analysis-card">

            <div className="analysis-card-header">

              <div className="analysis-card-icon purple">
                <Icon
                  name="github"
                  size={27}
                />
              </div>

            </div>

            <h2>
              Analyze GitHub
            </h2>

            <p>
              Connect your GitHub repository and analyze
              your codebase automatically without uploading
              files manually.
            </p>

            <div className="analysis-github-box">

              <Icon
                name="github"
                size={32}
              />

              <div>

                <strong>
                  Analyze your repository
                </strong>

                <span>
                  Analyze public or private repositories
                </span>

              </div>

            </div>

            <button
              type="button"
              className="analysis-github-btn"
              onClick={() => navigate("/github")}
            >
              Analyze GitHub

              <Icon
                name="arrow"
                size={18}
              />
            </button>

            <div className="analysis-secure">

              <Icon
                name="check"
                size={15}
              />

              Secure OAuth connection

            </div>

          </div>

        </section>

        {/* =================================================
            AI INTELLIGENCE
        ================================================= */}

        <section className="analysis-intelligence">

          <div className="analysis-intelligence-header">

            <span className="analysis-eyebrow">
              AI CODE INTELLIGENCE
            </span>

            <h2>
              What will we analyze?
            </h2>

            <p>
              CodeLensAI examines your project across
              multiple areas to give you actionable insights.
            </p>

          </div>

          <div className="analysis-feature-grid">

            <div className="analysis-feature">

              <span>
                01
              </span>

              <div>

                <h3>
                  Code Quality
                </h3>

                <p>
                  Detect code smells, duplication
                  and maintainability problems.
                </p>

              </div>

            </div>

            <div className="analysis-feature">

              <span>
                02
              </span>

              <div>

                <h3>
                  Security
                </h3>

                <p>
                  Identify vulnerabilities and
                  potentially unsafe code.
                </p>

              </div>

            </div>

            <div className="analysis-feature">

              <span>
                03
              </span>

              <div>

                <h3>
                  Performance
                </h3>

                <p>
                  Find inefficient implementations
                  and optimization opportunities.
                </p>

              </div>

            </div>

            <div className="analysis-feature">

              <span>
                04
              </span>

              <div>

                <h3>
                  AI Recommendations
                </h3>

                <p>
                  Get intelligent suggestions
                  for improving your code.
                </p>

              </div>

            </div>

          </div>

        </section>

      </main>

    </div>
  );
}

export default NewAnalysis;