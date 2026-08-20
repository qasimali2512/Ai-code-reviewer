import {
  FiFolder,
  FiPlus,
  FiGithub,
  FiMoreHorizontal,
  FiArrowRight,
  FiBarChart2,
  FiFileText,
  FiAlertCircle,
  FiBell,
  FiCode,
  FiLoader
} from "react-icons/fi";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../../components/Sidebar/Sidebar";
import "./Projects.css";

const API_BASE =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000";

function getLoggedInUser() {
  try {
    return JSON.parse(
      localStorage.getItem("user") || "null"
    );
  } catch {
    return null;
  }
}


function Projects() {

  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [creating, setCreating] = useState(false);


  const user = getLoggedInUser();

  const userId = user?.id;


  // =====================================================
  // LOAD PROJECTS FROM DATABASE
  // =====================================================

  const loadProjects = async () => {

    if (!userId) {

      setLoading(false);

      setError(
        "User information not found. Please login again."
      );

      return;
    }


    try {

      setLoading(true);
      setError("");


      // =====================================================
      // 1. LOAD REAL PROJECTS FROM DATABASE
      // =====================================================

      const response = await fetch(
        `${API_BASE}/api/projects?user_id=${encodeURIComponent(
          userId
        )}`
      );


      const data = await response.json();


      if (!response.ok) {

        throw new Error(
          data?.detail ||
          "Unable to load projects."
        );

      }


      const projectList =
        Array.isArray(data?.projects)
          ? data.projects
          : [];


      // =====================================================
      // 2. LOAD REAL ANALYSES + ISSUES FOR EACH PROJECT
      // =====================================================

      const projectsWithStats =
        await Promise.all(
          projectList.map(
            async (project) => {

              try {

                const analysesResponse =
                  await fetch(
                    `${API_BASE}/api/projects/${project.id}/analyses`
                  );


                const analysesData =
                  await analysesResponse.json();


                if (!analysesResponse.ok) {

                  throw new Error(
                    analysesData?.detail ||
                    "Unable to load project analyses."
                  );

                }


                const analyses =
                  Array.isArray(
                    analysesData?.analyses
                  )
                    ? analysesData.analyses
                    : Array.isArray(
                        analysesData
                      )
                      ? analysesData
                      : [];


                // -------------------------------------------------
                // REAL FILE COUNT FROM ANALYSIS RECORDS
                // -------------------------------------------------

                const filesAnalyzed =
                  analyses.reduce(
                    (total, analysis) =>
                      total +
                      Number(
                        analysis?.files_analyzed ??
                        analysis?.summary?.files_analyzed ??
                        0
                      ),
                    0
                  );


                // -------------------------------------------------
                // REAL ISSUE COUNT FROM DATABASE ISSUE RECORDS
                // -------------------------------------------------

                const issueCounts =
                  await Promise.all(
                    analyses.map(
                      async (analysis) => {

                        if (!analysis?.id) {
                          return Number(
                            analysis?.total_issues ??
                            analysis?.summary?.total_issues ??
                            0
                          );
                        }


                        try {

                          const issuesResponse =
                            await fetch(
                              `${API_BASE}/api/analyses/${analysis.id}/issues`
                            );


                          const issuesData =
                            await issuesResponse.json();


                          if (!issuesResponse.ok) {

                            return Number(
                              analysis?.total_issues ??
                              analysis?.summary?.total_issues ??
                              0
                            );

                          }


                          if (
                            Array.isArray(
                              issuesData?.issues
                            )
                          ) {

                            return issuesData.issues.length;

                          }


                          if (
                            Array.isArray(
                              issuesData
                            )
                          ) {

                            return issuesData.length;

                          }


                          return Number(
                            issuesData?.total ??
                            issuesData?.count ??
                            analysis?.total_issues ??
                            analysis?.summary?.total_issues ??
                            0
                          );

                        } catch {

                          return Number(
                            analysis?.total_issues ??
                            analysis?.summary?.total_issues ??
                            0
                          );

                        }

                      }
                    )
                  );


                const issuesFound =
                  issueCounts.reduce(
                    (total, count) =>
                      total + Number(count || 0),
                    0
                  );


                // -------------------------------------------------
                // LATEST REAL ANALYSIS SCORE
                // -------------------------------------------------

                const sortedAnalyses =
                  [...analyses].sort(
                    (a, b) =>
                      new Date(
                        b?.created_at ||
                        b?.updated_at ||
                        0
                      ) -
                      new Date(
                        a?.created_at ||
                        a?.updated_at ||
                        0
                      )
                  );


                const latestAnalysis =
                  sortedAnalyses[0] ||
                  analyses[analyses.length - 1] ||
                  null;


                const latestScore =
                  latestAnalysis?.score ??
                  latestAnalysis?.summary?.score ??
                  project?.score ??
                  null;


                return {

                  ...project,

                  // These values are now based on real DB/API data.
                  analysis_count:
                    analyses.length,

                  files_analyzed:
                    filesAnalyzed,

                  issues_found:
                    issuesFound,

                  score:
                    latestScore !== null &&
                    latestScore !== undefined
                      ? Number(latestScore)
                      : null,

                };

              } catch (projectError) {

                console.error(
                  `Project ${project.id} details loading error:`,
                  projectError
                );


                // Keep the project card visible even if its
                // detail endpoint is unavailable.
                return {

                  ...project,

                  analysis_count:
                    Number(
                      project?.analysis_count || 0
                    ),

                  files_analyzed:
                    Number(
                      project?.files_analyzed || 0
                    ),

                  issues_found:
                    Number(
                      project?.issues_found || 0
                    ),

                  score:
                    project?.score !== null &&
                    project?.score !== undefined
                      ? Number(project.score)
                      : null,

                };

              }

            }
          )
        );


      setProjects(
        projectsWithStats
      );


    } catch (err) {

      console.error(
        "Projects loading error:",
        err
      );


      setError(
        err.message ||
        "Unable to load projects."
      );

    } finally {

      setLoading(false);

    }

  };


  // =====================================================
  // LOAD PROJECTS WHEN PAGE OPENS
  // =====================================================

  useEffect(() => {

    loadProjects();

  }, [userId]);


  // =====================================================
  // CREATE NEW PROJECT
  // =====================================================

  const createProject = async () => {

    if (!userId) {

      setError(
        "Please login again before creating a project."
      );

      return;
    }


    const projectName = window.prompt(
      "Enter project name:"
    );


    if (!projectName) {
      return;
    }


    const name = projectName.trim();


    if (!name) {

      setError(
        "Project name cannot be empty."
      );

      return;
    }


    try {

      setCreating(true);

      setError("");


      const params = new URLSearchParams();

      params.append(
        "name",
        name
      );

      params.append(
        "user_id",
        String(userId)
      );


      const response = await fetch(
        `${API_BASE}/projects?${params.toString()}`,
        {
          method: "POST"
        }
      );


      const data = await response.json();


      if (!response.ok) {

        throw new Error(
          data?.detail ||
          data?.message ||
          "Unable to create project."
        );

      }


      // -------------------------------------------------
      // DATABASE GENERATED PROJECT ID
      // -------------------------------------------------

      if (data?.id) {

        localStorage.setItem(
          "selectedProjectId",
          String(data.id)
        );

      }


      // Reload projects from database

      await loadProjects();


    } catch (err) {

      console.error(
        "Project creation error:",
        err
      );


      setError(
        err.message ||
        "Unable to create project."
      );

    } finally {

      setCreating(false);

    }

  };


  // =====================================================
  // OPEN PROJECT
  // =====================================================

  const openProject = (projectId) => {

    localStorage.setItem(
      "selectedProjectId",
      String(projectId)
    );


    navigate(
      `/project/${projectId}`
    );

  };


  // =====================================================
  // START ANALYSIS FOR PROJECT
  // =====================================================

  const analyzeProject = (projectId) => {

    localStorage.setItem(
      "selectedProjectId",
      String(projectId)
    );


    navigate(
      "/new-analysis"
    );

  };


  // =====================================================
  // STATISTICS
  // =====================================================

  const totalProjects =
    projects.length;


  const totalAnalyses =
    projects.reduce(
      (total, project) =>
        total +
        Number(
          project.analysis_count || 0
        ),
      0
    );


  const totalFiles =
    projects.reduce(
      (total, project) =>
        total +
        Number(
          project.files_analyzed || 0
        ),
      0
    );


  const totalIssues =
    projects.reduce(
      (total, project) =>
        total +
        Number(
          project.issues_found || 0
        ),
      0
    );


  return (

    <div className="projects-page">

      {/* =================================================
          SHARED DASHBOARD SIDEBAR
      ================================================= */}

      <Sidebar active="projects" />


      {/* =================================================
          MAIN
      ================================================= */}

      <main className="projects-main">


        {/* =================================================
            HEADER
        ================================================= */}

        <div className="projects-header">

          <div>

            <span className="section-label">
              WORKSPACE
            </span>


            <h1>
              Your Projects
            </h1>


            <p>
              Manage your codebases, analyze projects, and track your
              code quality with AI.
            </p>

          </div>


          <div className="header-user">

            <FiBell />

            <div className="header-avatar">
              {(
                user?.name ||
                user?.full_name ||
                "Q"
              )
                .charAt(0)
                .toUpperCase()}
            </div>

          </div>

        </div>


        {/* =================================================
            ERROR
        ================================================= */}

        {error && (

          <div
            style={{
              marginBottom: "20px",
              padding: "12px 16px",
              borderRadius: "10px",
              background:
                "rgba(255, 80, 80, 0.10)",
              border:
                "1px solid rgba(255, 80, 80, 0.25)",
              color: "#ffb8b8"
            }}
          >
            {error}
          </div>

        )}


        {/* =================================================
            STATS
        ================================================= */}

        <section className="project-stats">


          <div className="project-stat cyan">

            <div className="stat-icon">
              <FiFolder />
            </div>


            <div>

              <span>
                Total projects
              </span>

              <strong>
                {totalProjects}
              </strong>

            </div>

          </div>


          <div className="project-stat purple">

            <div className="stat-icon">
              <FiBarChart2 />
            </div>


            <div>

              <span>
                Total analyses
              </span>

              <strong>
                {totalAnalyses}
              </strong>

            </div>

          </div>


          <div className="project-stat blue">

            <div className="stat-icon">
              <FiFileText />
            </div>


            <div>

              <span>
                Files analyzed
              </span>

              <strong>
                {totalFiles}
              </strong>

            </div>

          </div>


          <div className="project-stat orange">

            <div className="stat-icon">
              <FiAlertCircle />
            </div>


            <div>

              <span>
                Issues found
              </span>

              <strong>
                {totalIssues}
              </strong>

            </div>

          </div>


        </section>


        {/* =================================================
            PROJECTS
        ================================================= */}

        <section className="projects-section">


          <div className="section-heading">


            <div>

              <h2>

                <FiFolder />

                Your Projects

              </h2>


              <p>
                All your projects from the database.
              </p>

            </div>


            <button
              className="new-project-btn"
              onClick={createProject}
              disabled={creating}
            >

              {creating ? (
                <FiLoader
                  style={{
                    animation:
                      "spin 1s linear infinite"
                  }}
                />
              ) : (
                <FiPlus />
              )}


              {creating
                ? "Creating..."
                : "New Project"}

            </button>


          </div>


          {/* =================================================
              LOADING
          ================================================= */}

          {loading ? (

            <div
              style={{
                minHeight: "250px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "12px",
                color: "#9fb6c5"
              }}
            >

              <FiLoader
                style={{
                  animation:
                    "spin 1s linear infinite"
                }}
              />

              Loading projects...

            </div>

          ) : projects.length === 0 ? (

            /* =================================================
                EMPTY
            ================================================= */

            <div
              style={{
                minHeight: "250px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                color: "#9fb6c5"
              }}
            >

              <FiFolder
                size={42}
                style={{
                  marginBottom: "15px",
                  opacity: 0.6
                }}
              />


              <h3
                style={{
                  color: "#ffffff",
                  marginBottom: "8px"
                }}
              >
                No projects yet
              </h3>


              <p>
                Create your first project to start analyzing code.
              </p>


              <button
                className="new-project-btn"
                onClick={createProject}
              >

                <FiPlus />

                Create Project

              </button>

            </div>

          ) : (

            /* =================================================
                PROJECT GRID
            ================================================= */

            <div className="projects-grid">


              {projects.map((project) => {


                const score =
                  project.score !== null &&
                  project.score !== undefined
                    ? Number(project.score)
                    : null;


                return (

                  <article
                    className="project-card"
                    key={project.id}
                  >


                    {/* =====================================
                        CARD TOP
                    ===================================== */}

                    <div className="project-card-top">


                      <div className="project-icon">
                        <FiCode />
                      </div>


                      <button
                        className="more-btn"
                        onClick={() =>
                          openProject(
                            project.id
                          )
                        }
                      >

                        <FiMoreHorizontal />

                      </button>


                    </div>


                    {/* =====================================
                        PROJECT NAME
                    ===================================== */}

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent:
                          "space-between",
                        gap: "10px"
                      }}
                    >

                      <h3>
                        {project.name}
                      </h3>

                    </div>


                    <span className="language">

                      {project.language ||
                        "Unknown"}

                    </span>


                    {/* =====================================
                        PROJECT DETAILS
                    ===================================== */}

                    <div className="project-details">


                      <div>

                        <span>
                          Files
                        </span>

                        <strong>
                          {project.files_analyzed ||
                            0}
                        </strong>

                      </div>


                      <div>

                        <span>
                          Issues
                        </span>

                        <strong>
                          {project.issues_found ??
                            0}
                        </strong>

                      </div>


                      <div>

                        <span>
                          Score
                        </span>

                        <strong className="score">

                          {score !== null
                            ? score
                            : "—"}

                        </strong>

                      </div>


                    </div>


                    {/* =====================================
                        PROGRESS
                    ===================================== */}

                    {score !== null && (

                      <div className="project-progress">

                        <span
                          style={{
                            width:
                              `${Math.max(
                                0,
                                Math.min(
                                  score,
                                  100
                                )
                              )}%`
                          }}
                        />

                      </div>

                    )}


                    {/* =====================================
                        FOOTER
                    ===================================== */}

                    <div className="project-footer">


                      <span>

                        {project.created_at
                          ? `Created ${new Date(
                              project.created_at
                            ).toLocaleDateString()}`
                          : "Recently created"}

                      </span>


                      <button
                        onClick={() =>
                          analyzeProject(
                            project.id
                          )
                        }
                      >

                        Analyze

                        <FiArrowRight />

                      </button>


                    </div>


                  </article>

                );

              })}


            </div>

          )}


        </section>


        {/* =================================================
            QUICK START
        ================================================= */}

        <section className="quick-start">


          <span className="section-label">
            QUICK START
          </span>


          <h2>
            Start analyzing your next project
          </h2>


          <div className="quick-start-grid">


            {/* =============================================
                CREATE PROJECT
            ============================================= */}

            <div className="quick-start-card cyan-card">


              <div className="quick-start-icon">
                <FiPlus />
              </div>


              <div className="quick-start-content">

                <h3>
                  Create a new project
                </h3>


                <p>
                  Create your project first and start analyzing code.
                </p>

              </div>


              <button
                onClick={createProject}
              >

                Start

                <FiArrowRight />

              </button>


            </div>


            {/* =============================================
                ANALYZE GITHUB
            ============================================= */}

            <div className="quick-start-card purple-card">


              <div className="quick-start-icon">
                <FiGithub />
              </div>


              <div className="quick-start-content">

                <h3>
                  Analyze GitHub
                </h3>


                <p>
                  Analyze a GitHub repository and review your code automatically.
                </p>

              </div>


              <button
                onClick={() =>
                  navigate("/github")
                }
              >

                Analyze

                <FiArrowRight />

              </button>


            </div>


          </div>


        </section>


      </main>

    </div>

  );

}


export default Projects;