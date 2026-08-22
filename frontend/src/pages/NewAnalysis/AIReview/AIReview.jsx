import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Sidebar from "../../../components/Sidebar/Sidebar";
import "./AIReview.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

/* =========================================================
   SVG ICON COMPONENT
========================================================= */

const Icon = ({ name, size = 18 }) => {
  const paths = {
    sparkles: (
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    ),

    arrowRight: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),

    arrowLeft: (
      <>
        <path d="M19 12H5" />
        <path d="m11 18-6-6 6-6" />
      </>
    ),

    file: (
      <>
        <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
        <polyline points="14 2 14 8 20 8" />
      </>
    ),

    check: (
      <>
        <polyline points="20 6 9 17 4 12" />
      </>
    ),

    x: (
      <>
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
      </>
    ),

    code: (
      <>
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </>
    ),

    warning: (
      <>
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </>
    ),

    cpu: (
      <>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <rect x="9" y="9" width="6" height="6" />

        <line x1="9" y1="1" x2="9" y2="4" />
        <line x1="15" y1="1" x2="15" y2="4" />

        <line x1="9" y1="20" x2="9" y2="23" />
        <line x1="15" y1="20" x2="15" y2="23" />

        <line x1="20" y1="9" x2="23" y2="9" />
        <line x1="20" y1="15" x2="23" y2="15" />

        <line x1="1" y1="9" x2="4" y2="9" />
        <line x1="1" y1="15" x2="4" y2="15" />
      </>
    ),

    refresh: (
      <>
        <path d="M21.5 2v6h-6" />
        <path d="M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
      </>
    ),

    download: (
      <>
        <path d="M12 3v12" />
        <path d="m7 10 5 5 5-5" />
        <path d="M4 20h16" />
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
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
};


/* =========================================================
   MAIN COMPONENT
========================================================= */

function AIReview() {
  const { analysisId } = useParams();
  const navigate = useNavigate();

  const [uploadId, setUploadId] = useState("");
  const [projectId, setProjectId] = useState(null);

  const [downloadsHistory, setDownloadsHistory] = useState([]);
  const [downloadsLoading, setDownloadsLoading] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [errorTitle, setErrorTitle] = useState("Unable to load AI review");
  const [actionLoading, setActionLoading] = useState({});

  // Modals & filtering
  const [rejectModal, setRejectModal] = useState({
    isOpen: false,
    review: null,
    reason: "",
  });

  const [viewCodeModal, setViewCodeModal] = useState({
    isOpen: false,
    review: null,
  });

  const [filterStatus, setFilterStatus] = useState("pending");

  const [reanalyzing, setReanalyzing] = useState(false);

  // Real code-quality score for this analysis, taken from the
  // backend (same number History shows) — NOT a guessed value.
  const [initialScore, setInitialScore] = useState(null);
  const [currentScore, setCurrentScore] = useState(null);


/* =========================================================
   GET UPLOAD ID
========================================================= */

  useEffect(() => {
    const params = new URLSearchParams(
      window.location.search
    );

    const fromUrl =
      params.get("upload_id") ||
      params.get("uploadId") ||
      params.get("upload");

    let fromStorage = "";

    try {
      fromStorage =
        localStorage.getItem("upload_id") ||
        localStorage.getItem("uploadId") ||
        localStorage.getItem("current_upload_id") ||
        localStorage.getItem("currentUploadId") ||
        "";
    } catch (storageError) {
      console.warn(
        "Could not read upload ID from localStorage:",
        storageError
      );
    }

    const resolvedUploadId =
      fromUrl ||
      fromStorage ||
      "";

    setUploadId(resolvedUploadId);

    fetchReviews();
  }, [analysisId]);


/* =========================================================
   RUN RE-ANALYSIS
========================================================= */

  const handleRunReanalysis = async () => {
    try {
      setReanalyzing(true);
      setError("");

      const response = await fetch(
        `${API_BASE}/api/analyze/reanalyze/${analysisId}`,
        {
          method: "POST",
        }
      );

      const data = await response
        .json()
        .catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail ||
          data.message ||
          "Re-analysis failed."
        );
      }

      if (data.success === false) {
        throw new Error(
          data.message ||
          "Re-analysis failed."
        );
      }

      const newAnalysisId =
        data.new_analysis_id ||
        data.analysis_id ||
        data.analysis?.analysis_id ||
        data.analysis?.id;

      if (
        newAnalysisId &&
        Number(newAnalysisId) !== Number(analysisId)
      ) {
        navigate(
          `/analysis/${newAnalysisId}/review`
        );

        return;
      }

      await fetchReviews();

    } catch (err) {
      console.error(
        "Re-analysis error:",
        err
      );

      setError(
        err.message ||
        "Re-analysis failed."
      );

    } finally {
      setReanalyzing(false);
    }
  };


/* =========================================================
   FETCH AI REVIEWS
========================================================= */

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setError("");
      setErrorTitle("Unable to load AI review");

      const response = await fetch(
        `${API_BASE}/api/analyses/${analysisId}/ai-review`
      );

      const data = await response
        .json()
        .catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail ||
          data.message ||
          "Failed to load AI review."
        );
      }

      const fetchedIssues =
        Array.isArray(data.issues)
          ? data.issues
          : [];

      if (data.project_id) {
        setProjectId(data.project_id);
      }

      if (data.upload_id && !uploadId) {
        setUploadId(data.upload_id);
      }

      // Real score for THIS analysis record, same one shown
      // in History. Only set initialScore the first time we
      // load the page so it doesn't drift on a manual refresh.
      if (typeof data.score === "number") {
        setInitialScore((prev) =>
          prev === null ? data.score : prev
        );
        setCurrentScore(data.score);
      }


      /*
       * IMPORTANT
       *
       * Do NOT fallback to static issues.
       *
       * Static Issue records don't contain real
       * current_code and suggested_code.
       *
       * Converting them into AI reviews was causing
       * fake code to appear in the AI Review page.
       */

      const validReviews =
        fetchedIssues.map((item) => ({
          ...item,

          id: item.id,

          file_path:
            item.file_path ||
            item.filename ||
            "Unknown file",

          line:
            item.line ??
            item.line_number ??
            null,

          category:
            item.category ||
            "Code Quality",

          severity:
            String(
              item.severity ||
              "medium"
            ).toLowerCase(),

          title:
            item.title ||
            item.message ||
            "Code improvement suggestion",

          problem:
            item.problem ||
            item.message ||
            "No problem description available.",

          reason:
            item.reason ||
            item.recommendation ||
            "No explanation available.",

          current_code:
            item.current_code ||
            "",

          suggested_code:
            item.suggested_code ||
            "",

          why_better:
            item.why_better ||
            item.recommendation ||
            "",

          status:
            item.status ||
            "pending",
        }));

      setReviews(validReviews);

    } catch (err) {
      console.error(
        "AI review loading error:",
        err
      );

      setReviews([]);

      setErrorTitle("AI Review error");
      setError(
        err.message ||
        "Unable to load AI review."
      );

    } finally {
      setLoading(false);
    }
  };


/* =========================================================
   FETCH RECENT DOWNLOADS (newest first)
========================================================= */

  const fetchDownloadsHistory = async (
    overrideProjectId
  ) => {
    const effectiveProjectId =
      overrideProjectId || projectId;

    try {
      setDownloadsLoading(true);

      const params = new URLSearchParams();

      if (effectiveProjectId) {
        params.set(
          "project_id",
          effectiveProjectId
        );
      } else {
        params.set(
          "analysis_id",
          analysisId
        );
      }

      const response = await fetch(
        `${API_BASE}/api/download/history?${params.toString()}`
      );

      const data = await response
        .json()
        .catch(() => ({}));

      if (
        response.ok &&
        data &&
        data.success
      ) {
        setDownloadsHistory(
          Array.isArray(data.downloads)
            ? data.downloads
            : []
        );
      }
    } catch (err) {
      console.error(
        "Downloads history error:",
        err
      );
    } finally {
      setDownloadsLoading(false);
    }
  };


  useEffect(() => {
    fetchDownloadsHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysisId, projectId]);



/* =========================================================
   APPLY AI SUGGESTION
========================================================= */

  const handleApply = async (review) => {
    if (!review) {
      return;
    }

    const currentCode =
      typeof review.current_code === "string"
        ? review.current_code
        : "";

    const suggestedCode =
      typeof review.suggested_code === "string"
        ? review.suggested_code
        : "";


    /*
     * =====================================================
     * VALIDATE CURRENT CODE
     * =====================================================
     */

    if (!currentCode.trim()) {
      setErrorTitle("AI suggestion unavailable");
      setError(
        "This AI suggestion does not contain the original source code. Please run AI review again."
      );

      return;
    }


    /*
     * =====================================================
     * VALIDATE SUGGESTED CODE
     * =====================================================
     */

    if (!suggestedCode.trim()) {
      setErrorTitle("AI suggestion unavailable");
      setError(
        "This AI suggestion does not contain a suggested replacement. Please run AI review again."
      );

      return;
    }


    /*
     * Prevent old fake/static fallback data.
     */

    if (
      currentCode
        .trim()
        .startsWith("// File:")
    ) {
      setError(
        "This suggestion does not contain real source code. Please run AI review again."
      );

      return;
    }

    if (
      suggestedCode
        .trim()
        .startsWith("// Suggested fix")
    ) {
      setError(
        "This suggestion does not contain real replacement code. Please run AI review again."
      );

      return;
    }


    try {
      setError("");

      setActionLoading(
        (prev) => ({
          ...prev,
          [review.id]: "applying",
        })
      );


      const response = await fetch(
        `${API_BASE}/api/review/apply-file`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            review_issue_id:
              review.id,

            upload_id:
              uploadId || null,

            file_path:
              review.file_path,

            issue: {
              line_number:
                review.line,

              line:
                review.line,

              category:
                review.category,

              severity:
                review.severity,

              title:
                review.title,

              message:
                review.title,

              problem:
                review.problem,

              reason:
                review.reason,

              recommendation:
                review.why_better ||
                review.reason,

              current_code:
                currentCode,

              suggested_code:
                suggestedCode,

              why_better:
                review.why_better,
            },
          }),
        }
      );


      const data =
        await response
          .json()
          .catch(() => ({}));


      /*
       * ===================================================
       * BACKEND ERROR
       * ===================================================
       */

      if (!response.ok) {
        const detail =
          typeof data.detail === "string"
            ? data.detail
            : data.detail?.message ||
              data.message ||
              "Could not apply the AI suggestion.";

        throw new Error(detail);
      }


      if (data.success === false) {
        throw new Error(
          data.message ||
          "Could not apply the AI suggestion."
        );
      }


      /*
       * ===================================================
       * MARK ACCEPTED
       *
       * Stay on this page instead of navigating away —
       * the user needs to see and use the "Download
       * Updated File" button for the file that was just
       * fixed. We keep the new_analysis_id around so the
       * user can jump to the re-analyzed results later,
       * on demand, instead of being forced there
       * immediately (which was hiding the download option).
       * ===================================================
       */

      const newAnalysisId =
        data.new_analysis_id ||
        data.analysis?.analysis_id ||
        data.analysis?.id ||
        null;

      // The re-analysis that just ran after applying this fix
      // returns the new, real score. Reflect it immediately so
      // the widget isn't stuck showing a stale/fake number.
      const freshScore =
        typeof data.score === "number"
          ? data.score
          : typeof data.analysis?.score === "number"
          ? data.analysis.score
          : null;

      if (freshScore !== null) {
        setCurrentScore(freshScore);
      }

      const effectiveUploadId =
        data.upload_id ||
        uploadId ||
        "";

      setReviews(
        (prev) =>
          prev.map(
            (item) =>
              item.id === review.id
                ? {
                    ...item,

                    status:
                      "accepted",

                    updated_code:
                      data.updated_code ||
                      data.updatedCode ||
                      suggestedCode,

                    upload_id:
                      effectiveUploadId ||
                      item.upload_id,

                    new_analysis_id:
                      newAnalysisId,
                  }
                : item
          )
      );

      if (effectiveUploadId) {
        setUploadId(effectiveUploadId);
      }

      // Refresh the downloads panel so the file we
      // just fixed is ready to be downloaded right away.
      fetchDownloadsHistory();

    } catch (err) {
      console.error(
        "Apply error:",
        err
      );

      setErrorTitle("Could not apply AI suggestion");
      setError(
        err.message ||
        "Could not apply the AI suggestion."
      );

    } finally {
      setActionLoading(
        (prev) => ({
          ...prev,
          [review.id]: null,
        })
      );
    }
  };


/* =========================================================
   GO TO RE-ANALYZED RESULTS
   (explicit, user-triggered — no more auto-redirect)
========================================================= */

  const handleGoToNewAnalysis = (
    newAnalysisId
  ) => {
    if (!newAnalysisId) {
      return;
    }

    navigate(
      `/analysis/${newAnalysisId}/review`
    );
  };


/* =========================================================
   DOWNLOAD UPDATED FILE
========================================================= */

/* =========================================================
   BUILD QUERY PARAMS (skips empty values so optional
   int fields on the backend don't receive "" and 422)
========================================================= */

  const buildParams = (fields) => {
    const params = new URLSearchParams();

    Object.entries(fields).forEach(
      ([key, value]) => {
        if (
          value !== null &&
          value !== undefined &&
          value !== ""
        ) {
          params.set(key, value);
        }
      }
    );

    return params;
  };


  const handleDownloadFile = (review) => {
    if (!review || !review.file_path) {
      return;
    }

    const fallbackUploadId =
      review.upload_id ||
      uploadId ||
      "";

    // analysis_id is authoritative. The backend resolves the
    // current upload belonging to this exact analysis.
    if (!analysisId && !fallbackUploadId) {
      setError(
        "Could not determine which project this file belongs to. Please re-run the analysis."
      );
      return;
    }

    const params = buildParams({
      analysis_id: analysisId,
      project_id: projectId,
      relative_path: review.file_path,
    });

    if (!analysisId) {
      params.set(
        "upload_id",
        fallbackUploadId
      );
    }

    const downloadUrl =
      `${API_BASE}/api/download/file?${params.toString()}`;

    window.open(
      downloadUrl,
      "_blank"
    );

    window.setTimeout(
      fetchDownloadsHistory,
      900
    );
  };




/* =========================================================
   DOWNLOAD FULL PROJECT (ZIP)
========================================================= */

  const handleDownloadProjectZip = (
    overrideUploadId
  ) => {
    const fallbackUploadId =
      overrideUploadId ||
      uploadId ||
      "";

    if (!analysisId && !fallbackUploadId) {
      setError(
        "Could not determine which project to download. Please re-run the analysis."
      );
      return;
    }

    const params = buildParams({
      analysis_id: analysisId,
      project_id: projectId,
    });

    if (!analysisId) {
      params.set(
        "upload_id",
        fallbackUploadId
      );
    }

    const downloadUrl =
      `${API_BASE}/api/download/project?${params.toString()}`;

    window.open(
      downloadUrl,
      "_blank"
    );

    window.setTimeout(
      fetchDownloadsHistory,
      900
    );
  };




/* =========================================================
   DOWNLOAD AGAIN (from Recent Downloads list)
========================================================= */

  const handleDownloadAgain = (item) => {
    if (!item || !item.upload_id) {
      setError(
        "This entry is missing upload information and can't be re-downloaded."
      );
      return;
    }

    if (item.download_type === "project") {
      if (item.analysis_id) {
        const params = buildParams({
          analysis_id: item.analysis_id,
          project_id: item.project_id,
        });

        window.open(
          `${API_BASE}/api/download/project?${params.toString()}`,
          "_blank"
        );

        window.setTimeout(
          fetchDownloadsHistory,
          900
        );
      } else {
        handleDownloadProjectZip(
          item.upload_id
        );
      }

      return;
    }

    if (!item.file_path) {
      setError(
        "This entry is missing the file path and can't be re-downloaded."
      );
      return;
    }

    const params = buildParams({
      upload_id: item.upload_id,
      relative_path: item.file_path,
      analysis_id: item.analysis_id,
      project_id: item.project_id,
    });

    window.open(
      `${API_BASE}/api/download/file?${params.toString()}`,
      "_blank"
    );

    window.setTimeout(
      fetchDownloadsHistory,
      900
    );
  };


/* =========================================================
   OPEN REJECT MODAL
========================================================= */

  const openRejectModal = (review) => {
    setRejectModal({
      isOpen: true,
      review: review,
      reason: "",
    });
  };


/* =========================================================
   REJECT SUGGESTION
========================================================= */

  const confirmReject = async () => {
    const review =
      rejectModal.review;

    if (!review) {
      return;
    }

    try {
      setActionLoading(
        (prev) => ({
          ...prev,
          [review.id]: "rejecting",
        })
      );

      setRejectModal({
        isOpen: false,
        review: null,
        reason: "",
      });


      const response = await fetch(
        `${API_BASE}/api/review/reject`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            review_issue_id:
              review.id,

            code:
              review.current_code ||
              "",

            reason:
              rejectModal.reason ||
              "",

            issue: {
              line_number:
                review.line,

              line:
                review.line,

              message:
                review.title,

              title:
                review.title,
            },
          }),
        }
      );


      const data =
        await response
          .json()
          .catch(() => ({}));


      if (!response.ok) {
        throw new Error(
          data.detail ||
          data.message ||
          "Could not reject suggestion."
        );
      }


      setReviews(
        (prev) =>
          prev.map(
            (item) =>
              item.id === review.id
                ? {
                    ...item,
                    status: "rejected",
                  }
                : item
          )
      );

    } catch (err) {
      console.error(
        "Reject error:",
        err
      );

      setErrorTitle("Could not reject suggestion");
      setError(
        err.message ||
        "Could not reject suggestion."
      );

    } finally {
      setActionLoading(
        (prev) => ({
          ...prev,
          [review.id]: null,
        })
      );
    }
  };


/* =========================================================
   SEVERITY CLASS
========================================================= */

  const getSeverityClass = (
    severity
  ) => {
    const value =
      String(
        severity || ""
      ).toLowerCase();

    if (value === "critical") {
      return "severity-critical";
    }

    if (value === "high") {
      return "severity-high";
    }

    if (value === "medium") {
      return "severity-medium";
    }

    return "severity-low";
  };


/* =========================================================
   STATUS CLASS
========================================================= */

  const getStatusClass = (
    status
  ) => {
    const value =
      String(
        status || ""
      ).toLowerCase();

    if (
      value === "accepted" ||
      value === "applied"
    ) {
      return "status-accepted";
    }

    if (value === "rejected") {
      return "status-rejected";
    }

    return "status-pending";
  };


/* =========================================================
   METRICS
========================================================= */

  const fixedCount =
    reviews.filter(
      (r) =>
        r.status === "accepted" ||
        r.status === "applied"
    ).length;

  const rejectedCount =
    reviews.filter(
      (r) =>
        r.status === "rejected"
    ).length;

  const pendingCount =
    reviews.filter(
      (r) =>
        r.status === "pending" ||
        !r.status
    ).length;

  // initialScore / currentScore now come from the backend
  // (set in fetchReviews / after apply-file) instead of being
  // hardcoded or guessed from fixedCount. See useState above.


/* =========================================================
   FILTER REVIEWS
========================================================= */

  const displayedReviews =
    reviews.filter((r) => {

      if (
        filterStatus ===
        "accepted"
      ) {
        return (
          r.status === "accepted" ||
          r.status === "applied"
        );
      }

      if (
        filterStatus ===
        "rejected"
      ) {
        return (
          r.status === "rejected"
        );
      }

      if (
        filterStatus ===
        "pending"
      ) {
        return (
          r.status === "pending" ||
          !r.status
        );
      }

      return true;
    });


/* =========================================================
   LOADING
========================================================= */

  if (loading) {
    return (
      <div className="ai-review-page">

        <Sidebar
          active="new-analysis"
        />

        <main className="ai-review-content">

          <div className="ai-review-loading">

            <div className="loading-ring" />

            <h2>
              Analyzing your code
              with AI...
            </h2>

            <p>
              Preparing intelligent
              suggestions to optimize
              your codebase quality.
            </p>

          </div>

        </main>

      </div>
    );
  }


/* =========================================================
   MAIN UI
========================================================= */

  return (
    <div className="ai-review-page">

      <Sidebar
        active="new-analysis"
      />

      <div className="review-glow review-glow-one" />
      <div className="review-glow review-glow-two" />


      <main className="ai-review-content">


        {/* =================================================
            HEADER
        ================================================= */}

        <section className="review-header">

          <div>

            <span className="review-eyebrow">

              <Icon
                name="sparkles"
                size={14}
              />

              AI CODE INTELLIGENCE

            </span>


            <h1>
              AI Code{" "}
              <span>Review</span>
            </h1>


            <p>
              Intelligent refactoring
              suggestions, performance
              improvements, and security
              advice generated by AI.
            </p>

          </div>


          <div className="review-header-card">

            <div className="ai-icon">

              <Icon
                name="cpu"
                size={24}
              />

            </div>


            <div className="ai-meta-text">

              <span>
                AI REVIEW STATUS
              </span>

              <strong>
                {reviews.length}
                {" "}
                Suggestions
              </strong>

            </div>


            <div className="ai-pulse">
              <span />
            </div>

          </div>

        </section>


        {/* =================================================
            QUICK DOWNLOAD (always visible, top of page)
        ================================================= */}

        <section className="quick-download-bar">

          <div className="quick-download-bar-text">
            <Icon name="download" size={16} />
            <span>
              {uploadId
                ? "Your project is ready — download the current files anytime."
                : "Loading project files..."}
            </span>
          </div>

          <button
            type="button"
            className="quick-download-bar-btn"
            disabled={!uploadId}
            onClick={() =>
              handleDownloadProjectZip()
            }
          >
            <Icon name="download" size={14} />
            Download Project
          </button>

        </section>


        {/* =================================================
            RECENT DOWNLOADS
        ================================================= */}

        {downloadsHistory.length > 0 && (

          <section className="recent-downloads">

            <div className="recent-downloads-head">

              <div className="recent-downloads-title">
                <Icon
                  name="download"
                  size={16}
                />
                <span>Recent Downloads</span>
              </div>

              <button
                type="button"
                className="recent-downloads-refresh"
                onClick={() =>
                  fetchDownloadsHistory()
                }
                disabled={downloadsLoading}
              >
                <Icon
                  name="refresh"
                  size={13}
                />
                {downloadsLoading
                  ? "Refreshing..."
                  : "Refresh"}
              </button>

            </div>


            <div className="recent-downloads-list">

              {downloadsHistory
                .slice(0, 6)
                .map((item) => (

                  <div
                    className="recent-download-item"
                    key={item.id}
                  >

                    <div
                      className={`recent-download-mark ${
                        item.download_type ===
                        "project"
                          ? "project"
                          : "file"
                      }`}
                    >
                      <Icon
                        name={
                          item.download_type ===
                          "project"
                            ? "sparkles"
                            : "code"
                        }
                        size={14}
                      />
                    </div>

                    <div className="recent-download-info">

                      <strong>
                        {item.file_name ||
                          "Unnamed"}
                      </strong>

                      <span>
                        {item.file_path ||
                          (item.download_type ===
                          "project"
                            ? "Full project archive"
                            : "")}
                      </span>

                    </div>

                    <button
                      type="button"
                      className="recent-download-btn"
                      onClick={() =>
                        handleDownloadAgain(
                          item
                        )
                      }
                    >
                      <Icon
                        name="download"
                        size={13}
                      />
                      Download Again
                    </button>

                  </div>

                ))}

            </div>

          </section>

        )}


        {/* =================================================
            ERROR
        ================================================= */}

        {error && (

          <div className="review-error">

            <div className="error-icon">

              <Icon
                name="warning"
                size={28}
              />

            </div>


            <div>

              <strong>
                {errorTitle}
              </strong>

              <p>
                {error}
              </p>

            </div>


            <button
              type="button"
              onClick={fetchReviews}
            >
              Try Again
            </button>

          </div>

        )}


        {/* =================================================
            EMPTY
        ================================================= */}

        {!error &&
          reviews.length === 0 && (

            <section className="empty-review">

              <div className="empty-icon">

                <Icon
                  name="check"
                  size={32}
                />

              </div>


              <h2>
                No AI suggestions found
              </h2>


              <p>
                Great news! AI analyzed
                your code and found no
                additional performance
                or security issues.
              </p>


              <button
                type="button"
                className="empty-back-btn"
                onClick={() =>
                  navigate(
                    `/analysis/${analysisId}`
                  )
                }
              >

                <span>
                  Back to Analysis Overview
                </span>

                <Icon
                  name="arrowRight"
                  size={16}
                />

              </button>

            </section>

          )}


        {/* =================================================
            REVIEWS
        ================================================= */}

        {!error &&
          reviews.length > 0 && (

            <section className="review-list">


              {/* ==========================================
                  SUMMARY
              ========================================== */}

              <div className="summary-banner">

                <div className="summary-banner-top">


                  <div className="banner-title-area">

                    <div className="summary-badge-icon">

                      <Icon
                        name="sparkles"
                        size={22}
                      />

                    </div>


                    <div>

                      <h3>
                        AI Review Complete
                      </h3>

                      <span>
                        {reviews.length}
                        {" "}
                        Total Suggestions
                        Discovered
                      </span>

                    </div>

                  </div>


                  <div className="score-widget">

                    <span className="score-label">
                      CODE QUALITY
                    </span>

                    <div className="score-val">

                      <span className="old-val">
                        {initialScore ?? "—"}
                      </span>

                      <span className="score-arrow">
                        →
                      </span>

                      <span className="new-val">
                        {currentScore ?? initialScore ?? "—"}
                      </span>

                    </div>

                  </div>

                </div>


                {/* COUNTERS */}

                <div className="summary-counters">


                  <div
                    className={`counter-pill fixed ${
                      filterStatus ===
                      "accepted"
                        ? "active"
                        : ""
                    }`}
                    onClick={() =>
                      setFilterStatus(
                        filterStatus ===
                          "accepted"
                          ? "all"
                          : "accepted"
                      )
                    }
                    role="button"
                    tabIndex={0}
                  >

                    <strong>
                      ✓ {fixedCount}
                    </strong>

                    <span>
                      Fixed
                    </span>

                  </div>


                  <div
                    className={`counter-pill rejected ${
                      filterStatus ===
                      "rejected"
                        ? "active"
                        : ""
                    }`}
                    onClick={() =>
                      setFilterStatus(
                        filterStatus ===
                          "rejected"
                          ? "all"
                          : "rejected"
                      )
                    }
                    role="button"
                    tabIndex={0}
                  >

                    <strong>
                      × {rejectedCount}
                    </strong>

                    <span>
                      Rejected
                    </span>

                  </div>


                  <div
                    className={`counter-pill pending ${
                      filterStatus ===
                      "pending"
                        ? "active"
                        : ""
                    }`}
                    onClick={() =>
                      setFilterStatus(
                        filterStatus ===
                          "pending"
                          ? "all"
                          : "pending"
                      )
                    }
                    role="button"
                    tabIndex={0}
                  >

                    <strong>
                      ○ {pendingCount}
                    </strong>

                    <span>
                      Pending
                    </span>

                  </div>

                </div>


                {/* SUMMARY ACTIONS */}

                <div className="summary-banner-actions">

                  <button
                    type="button"
                    className="sum-btn primary"
                    onClick={() =>
                      setFilterStatus(
                        "accepted"
                      )
                    }
                  >
                    View Fixed Issues
                  </button>


                  <button
                    type="button"
                    className="sum-btn secondary"
                    disabled={reanalyzing}
                    onClick={
                      handleRunReanalysis
                    }
                  >

                    <Icon
                      name="refresh"
                      size={14}
                    />

                    {reanalyzing
                      ? "Re-analyzing Project..."
                      : "Run Analysis Again"}

                  </button>


                  <button
                    type="button"
                    className="sum-btn outline"
                    onClick={() =>
                      navigate(
                        `/analysis/${analysisId}`
                      )
                    }
                  >
                    Back to Overview
                  </button>

                </div>

              </div>


              {/* ==========================================
                  LIST HEADER
              ========================================== */}

              <div className="review-list-header">

                <div>

                  <span className="list-eyebrow">
                    SMART SUGGESTIONS
                  </span>

                  <h2>

                    {filterStatus ===
                    "all"
                      ? "Improve your codebase quality"
                      : filterStatus ===
                        "accepted"
                      ? "Fixed Issues"
                      : filterStatus ===
                        "rejected"
                      ? "Rejected Issues"
                      : "Pending Issues"}

                  </h2>

                </div>


                <div className="review-count">

                  <strong>
                    {displayedReviews.length}
                  </strong>

                  <small>
                    {" "}
                    suggestions
                  </small>

                </div>

              </div>


              {/* ==========================================
                  REVIEW CARDS
              ========================================== */}

              {displayedReviews.map(
                (review, index) => (

                  <article
                    className={`review-card ${getSeverityClass(
                      review.severity
                    )}`}
                    key={
                      review.id ||
                      index
                    }
                  >


                    {/* CARD TOP */}

                    <div className="review-card-top">

                      <div className="review-number">

                        {String(
                          index + 1
                        ).padStart(
                          2,
                          "0"
                        )}

                      </div>


                      <div className="review-title-area">


                        <div className="review-tags">


                          <span
                            className={`severity-badge ${getSeverityClass(
                              review.severity
                            )}`}
                          >

                            <span className="badge-dot" />

                            {(
                              review.severity ||
                              "Low"
                            ).toUpperCase()}

                          </span>


                          <span className="category-badge">

                            {review.category ||
                              "Code Quality"}

                          </span>


                          <span
                            className={`status-badge ${getStatusClass(
                              review.status
                            )}`}
                          >

                            {review.status ||
                              "pending"}

                          </span>


                        </div>


                        <h3>
                          {review.title ||
                            "Code improvement suggestion"}
                        </h3>


                        <div className="file-location">

                          <Icon
                            name="file"
                            size={14}
                          />

                          <span className="file-name">
                            {review.file_path ||
                              "Unknown file"}
                          </span>


                          {review.line && (

                            <span className="line-badge">
                              Line{" "}
                              {review.line}
                            </span>

                          )}

                        </div>

                      </div>

                    </div>


                    {/* PROBLEM */}

                    <div className="review-section">

                      <div className="section-label">

                        <span className="label-dot problem-dot" />

                        PROBLEM

                      </div>


                      <p>
                        {review.problem ||
                          "No problem description available."}
                      </p>

                    </div>


                    {/* WHY */}

                    <div className="review-section">

                      <div className="section-label">

                        <span className="label-dot reason-dot" />

                        WHY IT MATTERS

                      </div>


                      <p>
                        {review.reason ||
                          "No explanation available."}
                      </p>

                    </div>


                    {/* CODE COMPARISON */}

                    <div className="code-comparison">


                      {/* CURRENT */}

                      <div className="code-box current-code">

                        <div className="code-header">

                          <span>
                            CURRENT CODE
                          </span>

                          <span className="code-badge before-badge">
                            Before
                          </span>

                        </div>


                        <pre>

                          <code>
                            {review.current_code ||
                              "// Current code unavailable"}
                          </code>

                        </pre>

                      </div>


                      {/* ARROW */}

                      <div className="code-arrow">

                        <Icon
                          name="arrowRight"
                          size={16}
                        />

                      </div>


                      {/* SUGGESTED */}

                      <div className="code-box suggested-code">

                        <div className="code-header">

                          <span>
                            SUGGESTED CODE
                          </span>

                          <span className="code-badge suggested-badge">
                            Improved
                          </span>

                        </div>


                        <pre>

                          <code>
                            {review.suggested_code ||
                              "// Suggested code unavailable"}
                          </code>

                        </pre>

                      </div>

                    </div>


                    {/* WHY BETTER */}

                    <div className="better-box">

                      <div className="better-icon">

                        <Icon
                          name="sparkles"
                          size={18}
                        />

                      </div>


                      <div className="better-text">

                        <span>
                          WHY THIS IS BETTER
                        </span>

                        <p>
                          {review.why_better ||
                            "This suggestion improves readability, maintainability, and code robustness."}
                        </p>

                      </div>

                    </div>


                    {/* ACTIONS */}

                    <div className="review-actions-container">

                      <div className="review-actions">


                        {review.status ===
                          "accepted" ||
                        review.status ===
                          "applied" ? (

                          <button
                            type="button"
                            className="apply-button applied"
                            disabled
                          >

                            <Icon
                              name="check"
                              size={16}
                            />

                            <span>
                              Suggestion Applied
                            </span>

                          </button>

                        ) : review.status ===
                          "rejected" ? (

                          <button
                            type="button"
                            className="reject-button rejected"
                            disabled
                          >

                            <Icon
                              name="x"
                              size={16}
                            />

                            <span>
                              Suggestion Rejected
                            </span>

                          </button>

                        ) : (

                          <>

                            <button
                              type="button"
                              className="apply-button"
                              disabled={
                                !!actionLoading[
                                  review.id
                                ]
                              }
                              onClick={() =>
                                handleApply(
                                  review
                                )
                              }
                            >

                              <Icon
                                name="check"
                                size={16}
                              />

                              <span>

                                {actionLoading[
                                  review.id
                                ] ===
                                "applying"
                                  ? "Applying..."
                                  : "Apply Suggestion"}

                              </span>

                            </button>


                            <button
                              type="button"
                              className="reject-button"
                              disabled={
                                !!actionLoading[
                                  review.id
                                ]
                              }
                              onClick={() =>
                                openRejectModal(
                                  review
                                )
                              }
                            >

                              <Icon
                                name="x"
                                size={16}
                              />

                              <span>

                                {actionLoading[
                                  review.id
                                ] ===
                                "rejecting"
                                  ? "Rejecting..."
                                  : "Reject"}

                              </span>

                            </button>

                          </>

                        )}

                      </div>


                      {/* POST APPLY */}

                      {(review.status ===
                        "accepted" ||
                        review.status ===
                          "applied") && (

                        <div className="post-apply-options">

                          <div className="post-apply-path">
                            <Icon
                              name="file"
                              size={13}
                            />
                            <span>
                              {review.file_path}
                            </span>
                          </div>


                          <div className="post-apply-buttons">


                          <button
                            type="button"
                            className="opt-btn"
                            onClick={() =>
                              setViewCodeModal({
                                isOpen: true,
                                review,
                              })
                            }
                          >

                            <Icon
                              name="code"
                              size={14}
                            />

                            View Updated Code

                          </button>


                          <button
                            type="button"
                            className="opt-btn download-opt-btn"
                            onClick={() =>
                              handleDownloadFile(
                                review
                              )
                            }
                          >

                            <Icon
                              name="download"
                              size={14}
                            />

                            Download This File

                          </button>


                          <button
                            type="button"
                            className="opt-btn download-opt-btn"
                            onClick={() =>
                              handleDownloadProjectZip(
                                review.upload_id
                              )
                            }
                          >

                            <Icon
                              name="download"
                              size={14}
                            />

                            Download Full Project (ZIP)

                          </button>


                          {review.new_analysis_id && (

                            <button
                              type="button"
                              className="opt-btn"
                              onClick={() =>
                                handleGoToNewAnalysis(
                                  review.new_analysis_id
                                )
                              }
                            >

                              <Icon
                                name="refresh"
                                size={14}
                              />

                              View Re-Analyzed Results

                            </button>

                          )}


                          <button
                            type="button"
                            className="opt-btn"
                            onClick={() =>
                              navigate(
                                `/analysis/${analysisId}/issues`
                              )
                            }
                          >

                            <Icon
                              name="file"
                              size={14}
                            />

                            Back to Issues

                          </button>


                          </div>

                        </div>

                      )}

                    </div>

                  </article>

                )
              )}

            </section>

          )}


        {/* =================================================
            BOTTOM NAVIGATION
        ================================================= */}

        <section className="review-next">


          <button
            type="button"
            className="back-analysis"
            onClick={() =>
              navigate(
                `/analysis/${analysisId}`
              )
            }
          >

            <Icon
              name="arrowLeft"
              size={16}
            />

            <span>
              Back to Overview
            </span>

          </button>


          <button
            type="button"
            className="issues-button"
            onClick={() =>
              navigate(
                `/analysis/${analysisId}/issues`
              )
            }
          >

            <span>
              View Static Issues
            </span>

            <Icon
              name="arrowRight"
              size={16}
            />

          </button>


        </section>

      </main>


      {/* ===================================================
          REJECT MODAL
      =================================================== */}

      {rejectModal.isOpen && (

        <div className="modal-overlay">

          <div className="modal-content">


            <div className="modal-header">

              <Icon
                name="warning"
                size={22}
              />

              <h3>
                Reject Suggestion
              </h3>

            </div>


            <p className="modal-description">

              Are you sure you want
              to reject this AI
              suggestion for{" "}

              <strong>
                {
                  rejectModal
                    .review
                    ?.file_path ||
                  "this file"
                }
              </strong>
              ?

            </p>


            <textarea
              className="modal-textarea"
              placeholder="Reason for rejection (optional)..."
              value={
                rejectModal.reason
              }
              onChange={(e) =>
                setRejectModal(
                  (prev) => ({
                    ...prev,
                    reason:
                      e.target.value,
                  })
                )
              }
            />


            <div className="modal-actions">


              <button
                type="button"
                className="modal-cancel-btn"
                onClick={() =>
                  setRejectModal({
                    isOpen: false,
                    review: null,
                    reason: "",
                  })
                }
              >
                Cancel
              </button>


              <button
                type="button"
                className="modal-reject-btn"
                onClick={
                  confirmReject
                }
              >
                Reject Suggestion
              </button>


            </div>

          </div>

        </div>

      )}


      {/* ===================================================
          VIEW UPDATED CODE MODAL
      =================================================== */}

      {viewCodeModal.isOpen && (

        <div className="modal-overlay">

          <div className="modal-content code-modal-content">


            <div className="modal-header">

              <Icon
                name="code"
                size={22}
              />

              <h3>
                Updated Code —{" "}
                {
                  viewCodeModal
                    .review
                    ?.file_path
                }
              </h3>


              <button
                type="button"
                className="modal-close-icon"
                onClick={() =>
                  setViewCodeModal({
                    isOpen: false,
                    review: null,
                  })
                }
              >
                ✕
              </button>

            </div>


            <pre className="modal-code-block">

              <code>
                {
                  viewCodeModal
                    .review
                    ?.updated_code ||
                  viewCodeModal
                    .review
                    ?.suggested_code ||
                  "// Updated code"
                }
              </code>

            </pre>


            <div className="modal-actions">

              <button
                type="button"
                className="modal-cancel-btn"
                onClick={() =>
                  setViewCodeModal({
                    isOpen: false,
                    review: null,
                  })
                }
              >
                Close
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}


export default AIReview;