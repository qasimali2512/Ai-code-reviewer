import { useEffect, useState } from "react";
import {
  FiGithub,
  FiArrowRight,
  FiGitBranch,
  FiLock,
  FiGlobe,
  FiCheckCircle,
  FiShield,
  FiZap,
  FiCode,
  FiChevronDown,
  FiLoader,
  FiAlertCircle,
} from "react-icons/fi";
import { useNavigate, useSearchParams } from "react-router-dom";

import Sidebar from "../../components/Sidebar/Sidebar";
import {
  getGithubBranches,
  analyzeGithubRepository,
} from "../../services/githubApi";

import "./GitHubAnalysis.css";

function GitHubAnalysis() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  /* =========================================================
     STATE
  ========================================================= */

  const [githubUrl, setGithubUrl] = useState("");
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("");

  const [loadingBranches, setLoadingBranches] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [repositoryType, setRepositoryType] = useState("public");

  /* =========================================================
     GET PROJECT ID
     
     Priority:
     1. URL ?project_id=123
     2. localStorage project_id
     3. localStorage currentProjectId
     4. localStorage selectedProjectId
     5. localStorage currentProject object
  ========================================================= */

  const getProjectId = () => {
    const urlProjectId =
      searchParams.get("project_id");

    if (urlProjectId) {
      return Number(urlProjectId);
    }

    const storedProjectId =
      localStorage.getItem("project_id");

    if (storedProjectId) {
      return Number(storedProjectId);
    }

    const currentProjectId =
      localStorage.getItem("currentProjectId");

    if (currentProjectId) {
      return Number(currentProjectId);
    }

    const selectedProjectId =
      localStorage.getItem("selectedProjectId");

    if (selectedProjectId) {
      return Number(selectedProjectId);
    }

    try {
      const currentProject =
        JSON.parse(
          localStorage.getItem("currentProject")
        );

      if (currentProject?.id) {
        return Number(currentProject.id);
      }

      if (currentProject?.project_id) {
        return Number(
          currentProject.project_id
        );
      }
    } catch {
      // Ignore invalid localStorage JSON.
    }

    return null;
  };

  /* =========================================================
     LOAD PROJECT ID
  ========================================================= */

  const projectId = getProjectId();

  /* =========================================================
     CLEAR MESSAGES
  ========================================================= */

  useEffect(() => {
    setError("");
    setSuccess("");
  }, [githubUrl]);

  /* =========================================================
     LOAD BRANCHES
  ========================================================= */

  const handleLoadBranches = async () => {
    setError("");
    setSuccess("");
    setBranches([]);
    setSelectedBranch("");

    const url = githubUrl.trim();

    if (!url) {
      setError(
        "Please enter a GitHub repository URL."
      );
      return;
    }

    setLoadingBranches(true);

    try {
      const response =
        await getGithubBranches(url);

      const branchList =
        Array.isArray(response?.branches)
          ? response.branches
          : [];

      if (branchList.length === 0) {
        setError(
          "No branches were found in this repository."
        );
        return;
      }

      setBranches(branchList);

      /*
       * Prefer main, then master, otherwise
       * use the first available branch.
       */
      const defaultBranch =
        branchList.find(
          (branch) =>
            branch.toLowerCase() === "main"
        ) ||
        branchList.find(
          (branch) =>
            branch.toLowerCase() === "master"
        ) ||
        branchList[0];

      setSelectedBranch(defaultBranch);

      setSuccess(
        `${branchList.length} branch${
          branchList.length === 1 ? "" : "es"
        } loaded successfully.`
      );
    } catch (err) {
      setError(
        err?.message ||
          "Unable to load GitHub branches."
      );
    } finally {
      setLoadingBranches(false);
    }
  };

  /* =========================================================
     START ANALYSIS
  ========================================================= */

  const handleStartAnalysis = async () => {
    setError("");
    setSuccess("");

    const url = githubUrl.trim();

    if (!url) {
      setError(
        "Please enter a GitHub repository URL."
      );
      return;
    }

    if (!projectId) {
      setError(
        "Project ID is missing. Please open GitHub Analyze from a project."
      );
      return;
    }

    /*
     * If branches have not been loaded yet,
     * load them first.
     */
    if (branches.length === 0) {
      setLoadingBranches(true);

      try {
        const response =
          await getGithubBranches(url);

        const branchList =
          Array.isArray(response?.branches)
            ? response.branches
            : [];

        if (branchList.length === 0) {
          setError(
            "No branches were found in this repository."
          );
          return;
        }

        setBranches(branchList);

        const defaultBranch =
          branchList.find(
            (branch) =>
              branch.toLowerCase() === "main"
          ) ||
          branchList.find(
            (branch) =>
              branch.toLowerCase() === "master"
          ) ||
          branchList[0];

        setSelectedBranch(defaultBranch);

        /*
         * Continue directly with the selected branch.
         */
        await runAnalysis(
          url,
          defaultBranch
        );
      } catch (err) {
        setError(
          err?.message ||
            "Unable to load repository branches."
        );
      } finally {
        setLoadingBranches(false);
      }

      return;
    }

    if (!selectedBranch) {
      setError(
        "Please select a branch before starting analysis."
      );
      return;
    }

    await runAnalysis(
      url,
      selectedBranch
    );
  };

  /* =========================================================
     RUN ANALYSIS
  ========================================================= */

  const runAnalysis = async (
    url,
    branch
  ) => {
    setAnalyzing(true);
    setError("");
    setSuccess("");

    try {
      const result =
        await analyzeGithubRepository({
          projectId,
          githubUrl: url,
          branch,
        });

      /*
       * Backend returns:
       *
       * {
       *   success: true,
       *   project_id,
       *   analysis_id,
       *   repository_id,
       *   summary,
       *   files
       * }
       */

      if (!result?.success) {
        throw new Error(
          "GitHub analysis could not be completed."
        );
      }

      const analysisId =
        result.analysis_id;

      if (!analysisId) {
        throw new Error(
          "Analysis completed but no analysis ID was returned."
        );
      }

      setSuccess(
        "GitHub repository analyzed successfully."
      );

      /*
       * Save useful IDs for other dashboard pages.
       */
      localStorage.setItem(
        "lastGithubAnalysisId",
        String(analysisId)
      );

      localStorage.setItem(
        "lastGithubProjectId",
        String(projectId)
      );

      /*
       * Open the analysis report.
       *
       * If your result page has a different route,
       * only change this URL.
       */
      navigate(
        `/analysis/${analysisId}`
      );
    } catch (err) {
      setError(
        err?.message ||
          "GitHub analysis failed. Please try again."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  /* =========================================================
     HANDLE ENTER KEY
  ========================================================= */

  const handleUrlKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();

      handleLoadBranches();
    }
  };

  /* =========================================================
     UI
  ========================================================= */

  return (
    <div className="github-analysis-page">

      {/* Shared Dashboard Sidebar */}
      <Sidebar active="github" />

      {/* Main */}
      <main className="github-analysis-main">

        {/* Header */}
        <header className="github-analysis-header">

          <div>
            <span className="github-section-label">
              CODE ANALYSIS
            </span>

            <h1>
              Analyze GitHub
            </h1>

            <p>
              Connect a GitHub repository and let
              CodeLensAI analyze your code automatically.
            </p>
          </div>

          <div className="github-header-badge">
            <FiGithub />
            GitHub
          </div>

        </header>

        {/* =================================================
            STATUS MESSAGE
        ================================================= */}

        {error && (
          <div className="github-analysis-message error">
            <FiAlertCircle />
            <span>{error}</span>
          </div>
        )}

        {success && !analyzing && (
          <div className="github-analysis-message success">
            <FiCheckCircle />
            <span>{success}</span>
          </div>
        )}

        {/* Main Grid */}
        <section className="github-analysis-grid">

          {/* Repository Card */}
          <div className="github-connect-card">

            <div className="github-card-heading">

              <div className="github-card-icon">
                <FiGithub />
              </div>

              <div>
                <h2>
                  Connect Repository
                </h2>

                <p>
                  Enter the URL of the GitHub repository
                  you want to analyze.
                </p>
              </div>

            </div>

            <div className="github-form">

              {/* URL */}
              <label>
                GitHub Repository URL
              </label>

              <div className="github-url-input">

                <FiGithub />

                <input
                  type="text"
                  value={githubUrl}
                  onChange={(event) =>
                    setGithubUrl(
                      event.target.value
                    )
                  }
                  onKeyDown={handleUrlKeyDown}
                  placeholder="https://github.com/username/repository"
                  disabled={
                    loadingBranches ||
                    analyzing
                  }
                />

              </div>

              {/* Repository Type */}
              <div className="github-repository-options">

                <button
                  type="button"
                  className={`github-option ${
                    repositoryType === "public"
                      ? "active"
                      : ""
                  }`}
                  onClick={() => {
                    setRepositoryType(
                      "public"
                    );
                    setError("");
                  }}
                  disabled={analyzing}
                >

                  <div className="option-icon">
                    <FiGlobe />
                  </div>

                  <div>
                    <strong>
                      Public Repository
                    </strong>

                    <span>
                      Analyze any publicly accessible
                      repository.
                    </span>
                  </div>

                </button>

                <button
                  type="button"
                  className={`github-option ${
                    repositoryType === "private"
                      ? "active"
                      : ""
                  }`}
                  onClick={() => {
                    setRepositoryType(
                      "private"
                    );

                    setError(
                      "Private repository analysis requires GitHub authorization."
                    );
                  }}
                  disabled={analyzing}
                >

                  <div className="option-icon">
                    <FiLock />
                  </div>

                  <div>
                    <strong>
                      Private Repository
                    </strong>

                    <span>
                      Connect securely with GitHub
                      authorization.
                    </span>
                  </div>

                </button>

              </div>

              {/* Branch */}
              <div className="github-branch-row">

                <div className="github-field">

                  <label>
                    Branch
                  </label>

                  <div className="github-select">

                    <FiGitBranch />

                    <select
                      value={selectedBranch}
                      onChange={(event) =>
                        setSelectedBranch(
                          event.target.value
                        )
                      }
                      disabled={
                        loadingBranches ||
                        analyzing ||
                        branches.length === 0
                      }
                    >

                      {branches.length === 0 ? (
                        <option value="">
                          Load branches first
                        </option>
                      ) : (
                        branches.map(
                          (branch) => (
                            <option
                              key={branch}
                              value={branch}
                            >
                              {branch}
                            </option>
                          )
                        )
                      )}

                    </select>

                    <FiChevronDown />

                  </div>

                </div>

                {/* Load Branches */}
                <button
                  type="button"
                  className="github-load-branches"
                  onClick={
                    handleLoadBranches
                  }
                  disabled={
                    loadingBranches ||
                    analyzing ||
                    !githubUrl.trim()
                  }
                >

                  {loadingBranches ? (
                    <>
                      <FiLoader className="spin" />
                      Loading...
                    </>
                  ) : (
                    <>
                      <FiGitBranch />
                      Load Branches
                    </>
                  )}

                </button>

              </div>

              {/* Start Analysis */}
              <button
                type="button"
                className="start-github-analysis"
                onClick={
                  handleStartAnalysis
                }
                disabled={
                  analyzing ||
                  loadingBranches ||
                  repositoryType === "private"
                }
              >

                {analyzing ? (
                  <>
                    <FiLoader className="spin" />
                    Analyzing Repository...
                  </>
                ) : (
                  <>
                    <FiZap />
                    Start Analysis
                    <FiArrowRight />
                  </>
                )}

              </button>

              {/* Analysis info */}
              {analyzing && (
                <div className="github-analysis-progress">

                  <div className="progress-icon">
                    <FiGithub />
                  </div>

                  <div>
                    <strong>
                      Analyzing your repository
                    </strong>

                    <span>
                      Cloning, scanning and calculating
                      code quality metrics...
                    </span>
                  </div>

                </div>
              )}

            </div>

          </div>

          {/* =================================================
              RIGHT INFORMATION
          ================================================= */}

          <aside className="github-info-panel">

            <div className="github-info-card">

              <div className="info-card-icon">
                <FiShield />
              </div>

              <h3>
                Your code stays secure
              </h3>

              <p>
                CodeLensAI analyzes your repository
                without changing your source code.
              </p>

              <ul>

                <li>
                  <FiCheckCircle />
                  Read-only repository access
                </li>

                <li>
                  <FiCheckCircle />
                  No code modifications
                </li>

                <li>
                  <FiCheckCircle />
                  Secure analysis process
                </li>

              </ul>

            </div>

            <div className="github-info-card">

              <div className="info-card-icon">
                <FiCode />
              </div>

              <h3>
                Static code analysis
              </h3>

              <p>
                Analyze code quality, complexity,
                security issues, project structure,
                and other code metrics.
              </p>

            </div>

          </aside>

        </section>

        {/* =================================================
            HOW IT WORKS
        ================================================= */}

        <section className="github-how-section">

          <div className="github-section-heading">

            <span>
              HOW IT WORKS
            </span>

            <h2>
              Analyze your repository in three steps
            </h2>

          </div>

          <div className="github-steps">

            <div className="github-step">

              <div className="step-number">
                01
              </div>

              <div>
                <h3>
                  Connect GitHub
                </h3>

                <p>
                  Enter your repository URL and select
                  the branch you want to review.
                </p>
              </div>

            </div>

            <div className="github-step">

              <div className="step-number">
                02
              </div>

              <div>
                <h3>
                  Analyze your code
                </h3>

                <p>
                  CodeLensAI scans your project and
                  identifies potential issues.
                </p>
              </div>

            </div>

            <div className="github-step">

              <div className="step-number">
                03
              </div>

              <div>
                <h3>
                  Review results
                </h3>

                <p>
                  Explore issues, recommendations,
                  and your overall code quality score.
                </p>
              </div>

            </div>

          </div>

        </section>

      </main>

    </div>
  );
}

export default GitHubAnalysis;