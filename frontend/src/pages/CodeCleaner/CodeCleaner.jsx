import { useMemo, useRef, useState } from "react";

import {
  FiArchive,
  FiCheckCircle,
  FiCode,
  FiDownload,
  FiFileText,
  FiGithub,
  FiLoader,
  FiRefreshCw,
  FiUploadCloud,
  FiZap,
} from "react-icons/fi";

import Sidebar from "../../components/Sidebar/Sidebar";

import {
  cleanFile,
  cleanText,
  downloadCleanedGithub,
  downloadCleanedZip,
  downloadBlob,
} from "../../services/cleanerApi";

import "./CodeCleaner.css";


const LANGUAGES = [
  ["python", "Python"],
  ["javascript", "JavaScript"],
  ["typescript", "TypeScript"],
  ["html", "HTML"],
  ["css", "CSS"],
  ["json", "JSON"],
  ["yaml", "YAML"],
  ["markdown", "Markdown"],
];


function CodeCleaner() {

  const fileInput = useRef(null);
  const zipInput = useRef(null);

  const [mode, setMode] = useState("github");

  const [githubUrl, setGithubUrl] =
    useState("");

  const [branch, setBranch] =
    useState("main");

  const [language, setLanguage] =
    useState("python");

  const [code, setCode] =
    useState("");

  const [file, setFile] =
    useState(null);

  const [result, setResult] =
    useState(null);

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");


  const issueCount = useMemo(() => {

    if (!result) {
      return 0;
    }

    if (Array.isArray(result.rules)) {

      return result.rules.reduce(
        (sum, rule) =>
          sum + Number(rule.issues || 0),
        0
      );
    }

    return (
      result.rules_applied?.length || 0
    );

  }, [result]);


  const resetResult = () => {

    setResult(null);
    setError("");
    setMessage("");
  };


  const runTextClean = async () => {

    resetResult();

    if (!code.trim()) {

      setError(
        "Paste some code first."
      );

      return;
    }

    setBusy(true);

    try {

      const data = await cleanText(
        code,
        language
      );

      setResult(data);

      setMessage(
        data.changed
          ? "Code cleaned successfully."
          : "Code is already clean."
      );

    } catch (err) {

      setError(
        err?.message ||
        "Code cleaning failed."
      );

    } finally {

      setBusy(false);
    }
  };


  const runFileClean = async () => {

    resetResult();

    if (!file) {

      setError(
        "Choose a source file first."
      );

      return;
    }

    setBusy(true);

    try {

      const data = await cleanFile(
        file
      );

      setResult(data);

      setMessage(
        data.changed
          ? "File cleaned successfully."
          : "File is already clean."
      );

    } catch (err) {

      setError(
        err?.message ||
        "File cleaning failed."
      );

    } finally {

      setBusy(false);
    }
  };


  const downloadCleanedSingleFile = () => {

    const cleanedCode =
      result?.cleaned_code;

    if (!cleanedCode) {

      setError(
        "No cleaned file is available."
      );

      return;
    }

    const filename =
      result?.filename ||
      file?.name ||
      "codelens-cleaned-file.txt";

    const blob = new Blob(
      [cleanedCode],
      {
        type:
          "text/plain;charset=utf-8",
      }
    );

    downloadBlob(
      blob,
      filename
    );

    setMessage(
      "Updated cleaned file downloaded."
    );
  };


  const runZipDownload = async () => {

    resetResult();

    const selected =
      zipInput.current?.files?.[0];

    if (!selected) {

      setError(
        "Choose a ZIP project first."
      );

      return;
    }

    setBusy(true);

    try {

      const blob =
        await downloadCleanedZip(
          selected
        );

      downloadBlob(
        blob,
        "codelens-cleaned-project.zip"
      );

      setMessage(
        "Cleaned ZIP downloaded successfully."
      );

    } catch (err) {

      setError(
        err?.message ||
        "ZIP cleaning failed."
      );

    } finally {

      setBusy(false);
    }
  };


  const runGithubDownload = async () => {

    resetResult();

    if (!githubUrl.trim()) {

      setError(
        "Enter a GitHub repository URL first."
      );

      return;
    }

    setBusy(true);

    try {

      const blob =
        await downloadCleanedGithub(
          githubUrl.trim(),
          branch.trim()
        );

      downloadBlob(
        blob,
        "codelens-github-cleaned-project.zip"
      );

      setMessage(
        "GitHub project cleaned and downloaded successfully."
      );

    } catch (err) {

      setError(
        err?.message ||
        "GitHub cleaning failed."
      );

    } finally {

      setBusy(false);
    }
  };


  return (
    <div className="cleaner-page">

      <Sidebar active="cleaner" />

      <main className="cleaner-main">

        <header className="cleaner-header">

          <div>

            <span>
              CODE QUALITY
            </span>

            <h1>
              Code Cleaner
            </h1>

            <p>
              Clean comments, secrets,
              unused imports, nested
              conditions and formatting
              using deterministic rules.
            </p>

          </div>

          <div className="cleaner-badge">

            <FiZap />

            Rule-Based

          </div>

        </header>


        {(error || message) && (

          <div
            className={
              `cleaner-alert ${
                error
                  ? "error"
                  : "success"
              }`
            }
          >

            {error
              ? <FiRefreshCw />
              : <FiCheckCircle />
            }

            <span>
              {error || message}
            </span>

          </div>

        )}


        <section className="cleaner-workspace">

          <div className="cleaner-card">

            <div className="cleaner-tabs">

              <button
                className={
                  mode === "github"
                    ? "active"
                    : ""
                }
                onClick={() => {
                  setMode("github");
                  resetResult();
                }}
              >
                <FiGithub />
                GitHub
              </button>


              <button
                className={
                  mode === "zip"
                    ? "active"
                    : ""
                }
                onClick={() => {
                  setMode("zip");
                  resetResult();
                }}
              >
                <FiArchive />
                ZIP Project
              </button>


              <button
                className={
                  mode === "text"
                    ? "active"
                    : ""
                }
                onClick={() => {
                  setMode("text");
                  resetResult();
                }}
              >
                <FiCode />
                Single Text
              </button>


              <button
                className={
                  mode === "file"
                    ? "active"
                    : ""
                }
                onClick={() => {
                  setMode("file");
                  resetResult();
                }}
              >
                <FiFileText />
                Single File
              </button>

            </div>


            {mode === "github" && (

              <div className="cleaner-form">

                <label>
                  GitHub Repository URL
                </label>

                <div className="cleaner-input">

                  <FiGithub />

                  <input
                    value={githubUrl}
                    onChange={(e) =>
                      setGithubUrl(
                        e.target.value
                      )
                    }
                    placeholder="https://github.com/username/repository"
                  />

                </div>


                <label>
                  Branch
                  <small>
                    optional
                  </small>
                </label>

                <input
                  className="cleaner-native-input"
                  value={branch}
                  onChange={(e) =>
                    setBranch(
                      e.target.value
                    )
                  }
                  placeholder="main"
                />


                <button
                  className="cleaner-primary"
                  onClick={
                    runGithubDownload
                  }
                  disabled={busy}
                >

                  {busy
                    ? <FiLoader className="spin" />
                    : <FiDownload />
                  }

                  {busy
                    ? "Cleaning repository..."
                    : "Clean & Download ZIP"
                  }

                </button>

              </div>

            )}


            {mode === "zip" && (

              <div className="cleaner-form">

                <label>
                  ZIP Project
                </label>

                <label className="drop-zone">

                  <FiUploadCloud />

                  <strong>
                    {
                      zipInput.current
                        ?.files?.[0]
                        ?.name ||
                      "Choose a ZIP project"
                    }
                  </strong>

                  <span>
                    Project will be
                    cleaned before
                    downloading.
                  </span>

                  <input
                    ref={zipInput}
                    type="file"
                    accept=".zip"
                    onChange={() => {
                      resetResult();
                    }}
                  />

                </label>


                <button
                  className="cleaner-primary"
                  onClick={
                    runZipDownload
                  }
                  disabled={busy}
                >

                  {busy
                    ? <FiLoader className="spin" />
                    : <FiDownload />
                  }

                  {busy
                    ? "Cleaning project..."
                    : "Clean & Download ZIP"
                  }

                </button>

              </div>

            )}


            {mode === "text" && (

              <div className="cleaner-form">

                <div className="label-row">

                  <label>
                    Code
                  </label>

                  <select
                    value={language}
                    onChange={(e) =>
                      setLanguage(
                        e.target.value
                      )
                    }
                  >

                    {LANGUAGES.map(
                      ([value, label]) => (
                        <option
                          key={value}
                          value={value}
                        >
                          {label}
                        </option>
                      )
                    )}

                  </select>

                </div>


                <textarea
                  className="code-editor"
                  value={code}
                  onChange={(e) =>
                    setCode(
                      e.target.value
                    )
                  }
                  placeholder="Paste your code here..."
                  spellCheck="false"
                />


                <button
                  className="cleaner-primary"
                  onClick={
                    runTextClean
                  }
                  disabled={busy}
                >

                  {busy
                    ? <FiLoader className="spin" />
                    : <FiZap />
                  }

                  {busy
                    ? "Cleaning code..."
                    : "Clean Code"
                  }

                </button>

              </div>

            )}


            {mode === "file" && (

              <div className="cleaner-form">

                <label>
                  Source File
                </label>

                <label className="drop-zone">

                  <FiUploadCloud />

                  <strong>
                    {
                      file?.name ||
                      "Choose a source file"
                    }
                  </strong>

                  <span>
                    Python, JavaScript,
                    TypeScript, HTML,
                    CSS, JSON, YAML
                    and Markdown.
                  </span>

                  <input
                    ref={fileInput}
                    type="file"
                    onChange={(e) => {

                      setFile(
                        e.target.files?.[0]
                        || null
                      );

                      resetResult();
                    }}
                  />

                </label>


                <button
                  className="cleaner-primary"
                  onClick={
                    runFileClean
                  }
                  disabled={busy}
                >

                  {busy
                    ? <FiLoader className="spin" />
                    : <FiZap />
                  }

                  {busy
                    ? "Cleaning file..."
                    : "Clean File"
                  }

                </button>

              </div>

            )}

          </div>


          <aside className="cleaner-rules-card">

            <div className="rules-heading">

              <FiCheckCircle />

              <div>

                <strong>
                  Cleanup Rules
                </strong>

                <span>
                  Deterministic analysis
                </span>

              </div>

            </div>


            {[
              "Remove unused imports",
              "Remove redundant comments",
              "Remove unused variables",
              "Format code",
              "Simplify complex conditions",
              "Detect duplicate code",
              "Improve naming",
              "Clean dependencies",
              "Redact secrets",
            ].map((rule) => (

              <div
                className="rule-item"
                key={rule}
              >

                <FiCheckCircle />

                <span>
                  {rule}
                </span>

              </div>

            ))}

          </aside>

        </section>


        {result &&
          (
            result.original_code ||
            result.cleaned_code
          ) && (

          <section className="cleaner-result-card">

            <div className="result-header">

              <div>

                <span>
                  RESULT
                </span>

                <h2>
                  {
                    result.filename ||
                    "Cleaned Code"
                  }
                </h2>

              </div>


              <div className="result-stats">

                <b>
                  {issueCount}
                </b>

                <span>
                  detected rules
                </span>


                <button
                  type="button"
                  className="cleaner-result-download"
                  onClick={
                    downloadCleanedSingleFile
                  }
                >

                  <FiDownload />

                  Download Cleaned File

                </button>

              </div>

            </div>


            <div className="code-comparison">

              <div>

                <h3>
                  Before
                </h3>

                <pre>
                  {
                    result.original_code
                    || ""
                  }
                </pre>

              </div>


              <div>

                <h3>
                  After
                </h3>

                <pre>
                  {
                    result.cleaned_code
                    || ""
                  }
                </pre>

              </div>

            </div>

          </section>

        )}

      </main>

    </div>
  );
}


export default CodeCleaner;