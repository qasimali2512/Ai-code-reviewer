const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";


// =========================================================
// API URL
// =========================================================

export function getApiUrl() {
  return API_BASE_URL.replace(
    /\/+$/,
    ""
  );
}


// =========================================================
// AUTH HELPERS
// =========================================================

function getToken() {

  return (
    localStorage.getItem(
      "access_token"
    ) ||

    localStorage.getItem(
      "token"
    ) ||

    ""
  );
}


function getUser() {

  try {

    return JSON.parse(
      localStorage.getItem(
        "user"
      ) || "null"
    );

  } catch {

    return null;
  }
}


// =========================================================
// REQUEST HEADERS
// =========================================================

function createHeaders(
  extra = {}
) {

  const token =
    getToken();


  const headers = {

    Accept:
      "application/json",

    ...extra,
  };


  if (token) {

    headers.Authorization =
      `Bearer ${token}`;
  }


  return headers;
}


// =========================================================
// GENERIC REQUEST
// =========================================================

async function request(
  endpoint,
  options = {}
) {

  const response =
    await fetch(
      `${getApiUrl()}${endpoint}`,
      {
        ...options,

        headers:
          createHeaders(
            options.headers || {}
          ),
      }
    );


  let data = null;


  try {

    data =
      await response.json();

  } catch {

    data = null;
  }


  if (!response.ok) {

    const error =
      new Error(
        data?.detail ||
          data?.message ||
          `Request failed with status ${response.status}`
      );


    error.response = {

      status:
        response.status,

      data,
    };


    throw error;
  }


  return data;
}


// =========================================================
// DASHBOARD API
// =========================================================

export const dashboardAPI = {

  async get() {

    const user =
      getUser();


    if (!user?.id) {

      const error =
        new Error(
          "User information not found. Please login again."
        );


      error.response = {

        status: 401,

        data: {

          detail:
            "User information not found.",
        },
      };


      throw error;
    }


    const userId =
      encodeURIComponent(
        user.id
      );


    // =====================================================
    // PROJECTS
    // =====================================================

    const projectData =
      await request(
        `/api/projects?user_id=${userId}`
      );


    const projects =
      Array.isArray(
        projectData?.projects
      )
        ? projectData.projects
        : [];


    const projectStats =
      projectData?.stats || {};


    // =====================================================
    // HISTORY
    // =====================================================

    let historyData = null;


    try {

      historyData =
        await request(
          "/api/history/"
        );

    } catch (historyError) {

      console.warn(
        "Dashboard history loading warning:",
        historyError
      );
    }


    let history = [];


    if (
      Array.isArray(
        historyData?.history
      )
    ) {

      history =
        historyData.history;

    } else if (
      Array.isArray(
        historyData?.analyses
      )
    ) {

      history =
        historyData.analyses;

    } else if (
      Array.isArray(
        historyData?.items
      )
    ) {

      history =
        historyData.items;

    } else if (
      Array.isArray(
        historyData
      )
    ) {

      history =
        historyData;
    }


    // =====================================================
    // NORMALIZE ANALYSES
    // =====================================================

    const recentAnalyses =
      history
        .map(
          (item) => {

            const analysis =
              item?.analysis ||
              item;


            return {

              id:
                analysis?.id ??
                analysis?.analysis_id,


              project_id:
                analysis?.project_id ??
                item?.project_id ??
                null,


              project_name:
                analysis?.project_name ||
                analysis?.project?.name ||
                item?.project_name ||
                "Unknown Project",


              status:
                analysis?.status ||
                "completed",


              score:
                analysis?.score ??
                analysis?.summary?.score ??
                null,


              files_analyzed:
                Number(
                  analysis?.files_analyzed ??
                    analysis?.summary
                      ?.files_analyzed ??
                    0
                ),


              total_functions:
                Number(
                  analysis?.total_functions ??
                    analysis?.summary
                      ?.total_functions ??
                    0
                ),


              complexity:
                Number(
                  analysis?.complexity ??
                    analysis?.summary
                      ?.complexity ??
                    0
                ),


              security_issues:
                Number(
                  analysis?.security_issues ??
                    analysis?.summary
                      ?.security_issues ??
                    0
                ),


              total_issues:
                Number(
                  analysis?.total_issues ??
                    analysis?.summary
                      ?.total_issues ??
                    item?.total_issues ??
                    0
                ),


              languages:
                analysis?.languages ||
                [],


              frameworks:
                analysis?.frameworks ||
                [],


              created_at:
                analysis?.created_at ||
                analysis?.updated_at ||
                item?.created_at ||
                null,


              completed_at:
                analysis?.completed_at ||
                item?.completed_at ||
                null,
            };
          }
        )
        .filter(
          (item) =>
            item.id !==
              undefined &&
            item.id !== null
        )
        .sort(
          (a, b) =>
            new Date(
              b.created_at || 0
            ) -
            new Date(
              a.created_at || 0
            )
        );


    // =====================================================
    // TOTALS
    // =====================================================

    const totalProjects =
      Number(
        projectStats.projects ??
          projects.length
      );


    const totalAnalyses =
      Number(
        projectStats.analyses ??
          recentAnalyses.length
      );


    const totalFiles =
      Number(
        projectStats.files_analyzed ??
          recentAnalyses.reduce(
            (
              total,
              analysis
            ) =>
              total +
              Number(
                analysis.files_analyzed ||
                  0
              ),
            0
          )
      );


    const totalIssues =
      Number(
        projectStats.issues ??
          projectStats.issues_found ??
          recentAnalyses.reduce(
            (
              total,
              analysis
            ) =>
              total +
              Number(
                analysis.total_issues ||
                  0
              ),
            0
          )
      );


    const securityIssues =
      recentAnalyses.reduce(
        (
          total,
          analysis
        ) =>
          total +
          Number(
            analysis.security_issues ||
              0
          ),
        0
      );


    // =====================================================
    // QUALITY SCORE
    // =====================================================

    const analysisScores =
      recentAnalyses
        .map(
          (analysis) =>
            Number(
              analysis.score
            )
        )
        .filter(
          (score) =>
            Number.isFinite(
              score
            )
        );


    const projectScores =
      projects
        .map(
          (project) =>
            Number(
              project?.stats?.score ??
                project?.score
            )
        )
        .filter(
          (score) =>
            Number.isFinite(
              score
            )
        );


    const scores =
      analysisScores.length
        ? analysisScores
        : projectScores;


    const averageScore =
      scores.length
        ? Math.round(
            scores.reduce(
              (
                total,
                score
              ) =>
                total + score,
              0
            ) /
              scores.length
          )
        : 0;


    const quality = {

      score:
        averageScore,

      maintainability:
        averageScore,

      reliability:
        averageScore,

      security:
        averageScore,

      technical_debt:
        averageScore,
    };


    // =====================================================
    // DASHBOARD RESPONSE
    // =====================================================

    return {

      success:
        true,

      user,

      stats: {

        projects:
          totalProjects,

        analyses:
          totalAnalyses,

        files_analyzed:
          totalFiles,

        security_issues:
          securityIssues,

        issues:
          totalIssues,

        trends: {

          projects:
            0,

          analyses:
            0,

          files_analyzed:
            0,

          security_issues:
            0,
        },
      },

      quality,

      recent_projects:
        projects,

      recent_analyses:
        recentAnalyses.slice(
          0,
          10
        ),
    };
  },
};


// =========================================================
// PROJECT API
// =========================================================

export const projectAPI = {

  async getAll() {

    const user =
      getUser();


    let endpoint =
      "/api/projects";


    if (
      user?.id !==
        undefined &&
      user?.id !==
        null
    ) {

      endpoint +=
        `?user_id=${encodeURIComponent(
          user.id
        )}`;
    }


    return request(
      endpoint
    );
  },


  async get(
    projectId
  ) {

    return request(
      `/api/projects/${projectId}`
    );
  },


  async create(
    name
  ) {

    const user =
      getUser();


    const params =
      new URLSearchParams();


    params.set(
      "name",
      name
    );


    if (
      user?.id !==
        undefined &&
      user?.id !==
        null
    ) {

      params.set(
        "user_id",
        String(
          user.id
        )
      );
    }


    return request(
      `/api/projects?${params.toString()}`,
      {
        method:
          "POST",
      }
    );
  },
};


// =========================================================
// ANALYSIS API
// =========================================================

export const analysisAPI = {

  async getProjectAnalyses(
    projectId
  ) {

    return request(
      `/api/projects/${projectId}/analyses`
    );
  },


  async getIssues(
    analysisId
  ) {

    return request(
      `/api/analyses/${analysisId}/issues`
    );
  },


  async getAIReview(
    analysisId
  ) {

    return request(
      `/api/analyses/${analysisId}/ai-review`
    );
  },


  async getHistory() {

    return request(
      "/api/history/"
    );
  },


  async getHistoryItem(
    analysisId
  ) {

    return request(
      `/api/history/${analysisId}`
    );
  },
};


// =========================================================
// AUTH API
// =========================================================

export const authAPI = {

  async signup(
    payload
  ) {

    return request(
      "/api/auth/signup",
      {
        method:
          "POST",

        headers: {

          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            payload
          ),
      }
    );
  },


  async login(
    payload
  ) {

    return request(
      "/api/auth/login",
      {
        method:
          "POST",

        headers: {

          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            payload
          ),
      }
    );
  },
};


// =========================================================
// SETTINGS API
// =========================================================

export const settingsAPI = {


  // -------------------------------------------------------
  // GET CURRENT USER SETTINGS
  // -------------------------------------------------------

  async get() {

    return request(
      "/api/settings/me"
    );
  },


  // -------------------------------------------------------
  // UPDATE PROFILE
  // -------------------------------------------------------

  async updateProfile(
    payload
  ) {

    return request(
      "/api/settings/profile",
      {
        method:
          "PUT",

        headers: {

          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            payload
          ),
      }
    );
  },


  // -------------------------------------------------------
  // CHANGE PASSWORD
  // -------------------------------------------------------

  async updatePassword(
    payload
  ) {

    return request(
      "/api/settings/password",
      {
        method:
          "PUT",

        headers: {

          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            payload
          ),
      }
    );
  },


  // -------------------------------------------------------
  // UPDATE PREFERENCES
  // -------------------------------------------------------

  async updatePreferences(
    payload
  ) {

    return request(
      "/api/settings/preferences",
      {
        method:
          "PUT",

        headers: {

          "Content-Type":
            "application/json",
        },

        body:
          JSON.stringify(
            payload
          ),
      }
    );
  },

};


// =========================================================
// DEFAULT EXPORT
// =========================================================

const api = {

  getApiUrl,

  dashboardAPI,

  projectAPI,

  analysisAPI,

  authAPI,

  settingsAPI,
};


export default api;