import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../../components/Sidebar/Sidebar";
import "./AIReviewEntry.css";

const API_BASE =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000";

function AIReviewEntry() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(
    "Finding your latest analysis..."
  );
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const resolveLatestAnalysis = async () => {
      try {
        setLoading(true);
        setError("");

        const storedAnalysisId =
          localStorage.getItem("lastGithubAnalysisId") ||
          localStorage.getItem("lastAnalysisId") ||
          localStorage.getItem("currentAnalysisId") ||
          localStorage.getItem("analysis_id") ||
          "";

        if (storedAnalysisId) {
          navigate(
            `/analysis/${storedAnalysisId}/review`,
            { replace: true }
          );
          return;
        }

        setMessage(
          "Loading your latest code analysis..."
        );

        const response = await fetch(
          `${API_BASE}/api/analyses/latest`
        );

        const data = await response
          .json()
          .catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.detail ||
              data.message ||
              "Unable to find a code analysis."
          );
        }

        const latestId =
          data.analysis_id ||
          data.analysis?.id ||
          data.id;

        if (!latestId) {
          throw new Error(
            "No completed analysis is available yet. Run a project or GitHub analysis first."
          );
        }

        localStorage.setItem(
          "lastAnalysisId",
          String(latestId)
        );

        if (!cancelled) {
          navigate(
            `/analysis/${latestId}/review`,
            { replace: true }
          );
        }
      } catch (err) {
        console.error(
          "AI Review entry error:",
          err
        );

        if (!cancelled) {
          setError(
            err?.message ||
              "Unable to open AI Review."
          );
          setLoading(false);
        }
      }
    };

    resolveLatestAnalysis();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  return (
    <div className="ai-review-entry-page">
      <Sidebar active="ai-review" />

      <main className="ai-review-entry-main">
        <div className="ai-review-entry-card">

          <div className="ai-review-entry-icon">
            ✦
          </div>

          <span className="ai-review-entry-label">
            AI CODE REVIEW
          </span>

          <h1>
            {error
              ? "No analysis found"
              : "Opening AI Review"}
          </h1>

          <p>
            {error || message}
          </p>

          {!error && (
            <div className="ai-review-entry-loader">
              <span />
              <span />
              <span />
            </div>
          )}

          {error && (
            <button
              type="button"
              className="ai-review-entry-button"
              onClick={() =>
                navigate("/new-analysis")
              }
            >
              Start New Analysis
            </button>
          )}

        </div>
      </main>
    </div>
  );
}

export default AIReviewEntry;