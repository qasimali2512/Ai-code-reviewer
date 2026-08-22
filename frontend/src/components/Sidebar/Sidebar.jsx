import React, {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import "./Sidebar.css";


const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";


/* =========================================
   ICON COMPONENT
========================================= */

const Icon = ({
  name,
  size = 22,
}) => {

  const paths = {

    home: (
      <>
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V21h14V9.5" />
        <path d="M9 21v-7h6v7" />
      </>
    ),


    folder: (
      <path
        d="
          M3 6.5
          A2.5 2.5 0 0 1 5.5 4
          H10
          l2 2
          h6.5
          A2.5 2.5 0 0 1 21 8.5
          v9
          A2.5 2.5 0 0 1 18.5 20
          h-13
          A2.5 2.5 0 0 1 3 17.5
          z
        "
      />
    ),


    plus: (
      <>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </>
    ),


    github: (
      <path
        d="
          M15 22
          v-4
          a4.8 4.8 0 0 0-1-3.5
          c3.3-.4 6.7-1.6 6.7-7
          A5.4 5.4 0 0 0 19.3 4
          A5 5 0 0 0 19.2.5
          S17.9.1 15 2
          a13.4 13.4 0 0 0-6 0
          C6.1.1 4.8.5 4.8.5
          A5 5 0 0 0 4.7 4
          a5.4 5.4 0 0 0-1.4 3.5
          c0 5.4 3.4 6.6 6.7 7
          A4.8 4.8 0 0 0 9 18
          v4
        "
      />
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
        <path
          d="
            m12 3
            -1.4 5.6
            L5 10
            l5.6 1.4
            L12 17
            l1.4-5.6
            L19 10
            l-5.6-1.4
            z
          "
        />

        <path
          d="
            m19 16
            -.7 2.3
            L16 19
            l2.3.7
            L19 22
            l.7-2.3
            L22 19
            l-2.3-.7
            z
          "
        />
      </>
    ),


    code: (
      <>
        <path d="M8 9 5 12l3 3" />
        <path d="m16 9 3 3-3 3" />
        <path d="m14 6-4 12" />
      </>
    ),


    download: (
      <>
        <path d="M12 3v12" />
        <path d="m7 10 5 5 5-5" />
        <path d="M4 20h16" />
      </>
    ),


    refactor: (
      <>
        <path d="m16 3 4 4-4 4" />
        <path d="M20 7H8a4 4 0 0 0-4 4v1" />
        <path d="m8 21-4-4 4-4" />
        <path d="M4 17h12a4 4 0 0 0 4-4v-1" />
      </>
    ),


    settings: (
      <>
        <circle
          cx="12"
          cy="12"
          r="3"
        />

        <path
          d="
            M19.4 15
            a1.7 1.7 0 0 0 .3 1.9
            l.1.1
            -1.8 1.8
            -.1-.1
            a1.7 1.7 0 0 0-1.9-.3
            1.7 1.7 0 0 0-1 1.5
            v.2
            h-2.6
            v-.2
            a1.7 1.7 0 0 0-1-1.5
            1.7 1.7 0 0 0-1.9.3
            l-.1.1
            -1.8-1.8
            .1-.1
            a1.7 1.7 0 0 0 .3-1.9
            1.7 1.7 0 0 0-1.5-1
            H4
            v-2.6
            h.2
            a1.7 1.7 0 0 0 1.5-1
            1.7 1.7 0 0 0-.3-1.9
            l-.1-.1
            1.8-1.8
            .1.1
            a1.7 1.7 0 0 0 1.9.3
            1.7 1.7 0 0 0 1-1.5
            V4
            h2.6
            v.2
            a1.7 1.7 0 0 0 1 1.5
            1.7 1.7 0 0 0 1.9-.3
            l.1-.1
            1.8 1.8
            -.1.1
            a1.7 1.7 0 0 0-.3 1.9
            1.7 1.7 0 0 0 1.5 1
            h.2
            v2.6
            h-.2
            a1.7 1.7 0 0 0-1.5 1.3
            Z
          "
        />
      </>
    ),


    logout: (
      <>
        <path d="M10 17l5-5-5-5" />
        <path d="M15 12H3" />

        <path
          d="
            M21 19
            V5
            a2 2 0 0 0-2-2
            h-6
          "
        />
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
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
};


/* =========================================
   SIDEBAR
========================================= */

function Sidebar() {

  const location =
    useLocation();

  const navigate =
    useNavigate();


  /* =========================================
     USER STATE
  ========================================= */

  const [user, setUser] =
    useState(null);

  const [loadingUser, setLoadingUser] =
    useState(true);


  /* =========================================
     GET CURRENT USER
  ========================================= */

  useEffect(() => {

    let mounted = true;


    const loadCurrentUser =
      async () => {

        try {

          const token =
            localStorage.getItem(
              "access_token"
            );


          /* ---------------------------------
             No token
          --------------------------------- */

          if (!token) {

            const savedUser =
              localStorage.getItem(
                "user"
              );


            if (
              savedUser &&
              mounted
            ) {

              try {

                setUser(
                  JSON.parse(
                    savedUser
                  )
                );

              } catch {

                setUser(null);
              }
            }

            return;
          }


          /* ---------------------------------
             Backend request
          --------------------------------- */

          const response =
            await fetch(
              `${API_BASE_URL}/api/auth/me`,
              {
                method: "GET",

                headers: {
                  Authorization:
                    `Bearer ${token}`,

                  Accept:
                    "application/json",
                },
              }
            );


          /* ---------------------------------
             Unauthorized
          --------------------------------- */

          if (
            response.status === 401
          ) {

            localStorage.removeItem(
              "access_token"
            );

            localStorage.removeItem(
              "user"
            );


            if (mounted) {
              setUser(null);
            }

            return;
          }


          if (!response.ok) {

            throw new Error(
              "Unable to load current user."
            );
          }


          const data =
            await response.json();


          /* ---------------------------------
             Set real database user
          --------------------------------- */

          if (
            data?.success &&
            data?.user &&
            mounted
          ) {

            setUser(
              data.user
            );


            /*
             * Keep local storage synchronized
             * with database data.
             */

            localStorage.setItem(
              "user",
              JSON.stringify(
                data.user
              )
            );
          }

        } catch (error) {

          console.error(
            "Sidebar user error:",
            error
          );


          /*
           * If API request fails,
           * use previously saved user.
           */

          const savedUser =
            localStorage.getItem(
              "user"
            );


          if (
            savedUser &&
            mounted
          ) {

            try {

              setUser(
                JSON.parse(
                  savedUser
                )
              );

            } catch {

              setUser(null);
            }
          }

        } finally {

          if (mounted) {

            setLoadingUser(
              false
            );
          }
        }
      };


    loadCurrentUser();


    return () => {

      mounted = false;
    };

  }, []);


  /* =========================================
     CURRENT ROUTE
  ========================================= */

  const pathname =
    location.pathname;


  /* =========================================
     ACTIVE ITEM HELPER
  ========================================= */

  const isActive = (page) => {

    switch (page) {

      case "dashboard":

        return (
          pathname ===
          "/dashboard"
        );


      case "projects":

        return (
          pathname ===
            "/projects" ||
          pathname.startsWith(
            "/project/"
          )
        );


      case "new-analysis":

        return (
          pathname ===
          "/new-analysis"
        );


      case "github":

        return (
          pathname ===
          "/github"
        );


      case "history":

        return (
          pathname ===
          "/history"
        );


      case "code-cleaner":

        return (
          pathname ===
          "/code-cleaner"
        );


      case "ai-review":

        return (
          pathname ===
            "/ai-review" ||
          pathname.includes(
            "/ai-review"
          ) ||
          pathname.endsWith(
            "/review"
          )
        );


      case "refactoring":

        return (
          pathname ===
            "/refactoring" ||
          pathname.endsWith(
            "/refactoring"
          )
        );


      case "downloads":

        return (
          pathname ===
          "/downloads"
        );


      case "settings":

        return (
          pathname ===
          "/settings"
        );


      default:

        return false;
    }
  };


  /* =========================================
     GO TO LATEST ANALYSIS

     AI Review and Refactoring need a
     specific analysis ID.
  ========================================= */

  const goToLatestAnalysis =
    async (suffix) => {

      try {

        const response =
          await fetch(
            `${API_BASE_URL}/api/history/`,
            {
              headers: {
                Authorization:
                  `Bearer ${localStorage.getItem("access_token") || ""}`,

                Accept:
                  "application/json",
              },
            }
          );


        const data =
          await response
            .json()
            .catch(() => null);


        const latest =
          data &&
          data.success &&
          Array.isArray(
            data.history
          ) &&
          data.history.length > 0
            ? data.history[0]
            : null;


        const latestId =
          latest &&
          (
            latest.analysis_id ||
            latest.id
          );


        if (latestId) {

          navigate(
            `/analysis/${latestId}/${suffix}`
          );

        } else {

          navigate(
            "/new-analysis"
          );
        }

      } catch (err) {

        console.error(
          "Could not resolve latest analysis:",
          err
        );


        navigate(
          "/history"
        );
      }
    };


  /* =========================================
     NAVIGATION
  ========================================= */

  const navigation = [

    {
      key: "dashboard",
      to: "/dashboard",
      icon: "home",
      label: "Dashboard",
    },

    {
      key: "projects",
      to: "/projects",
      icon: "folder",
      label: "Projects",
    },

    {
      key: "new-analysis",
      to: "/new-analysis",
      icon: "plus",
      label: "New Analysis",
    },

    {
      key: "github",
      to: "/github",
      icon: "github",
      label: "Analyze GitHub",
    },

    {
      key: "history",
      to: "/history",
      icon: "history",
      label: "History",
    },

    {
      key: "code-cleaner",
      to: "/code-cleaner",
      icon: "code",
      label: "Code Cleaner",
    },

    {
      key: "ai-review",
      to: "/ai-review",
      icon: "sparkle",
      label: "AI Review",
    },

    {
      key: "refactoring",
      to: "",
      icon: "refactor",
      label: "Refactoring",
      dynamicLatestAnalysis: true,
    },

    {
      key: "downloads",
      to: "/downloads",
      icon: "download",
      label: "Downloads",
    },

    {
      key: "settings",
      to: "/settings",
      icon: "settings",
      label: "Settings",
    },
  ];


  /* =========================================
     DISPLAY USER
  ========================================= */

  const displayName =
    user?.name ||
    "User";


  const displayEmail =
    user?.email ||
    "";


  const avatarLetter =
    displayName
      .charAt(0)
      .toUpperCase();


  /* =========================================
     LOGOUT
  ========================================= */

  const handleLogout =
    async () => {

      const token =
        localStorage.getItem(
          "access_token"
        );


      /*
       * Tell backend about logout.
       * Even if this request fails,
       * frontend still clears the session.
       */

      if (token) {

        try {

          await fetch(
            `${API_BASE_URL}/api/auth/logout`,
            {
              method: "POST",

              headers: {
                Authorization:
                  `Bearer ${token}`,

                Accept:
                  "application/json",
              },
            }
          );

        } catch (error) {

          console.error(
            "Logout API error:",
            error
          );
        }
      }


      /* ---------------------------------
         Clear local authentication
      --------------------------------- */

      localStorage.removeItem(
        "access_token"
      );

      localStorage.removeItem(
        "user"
      );


      setUser(null);


      /* ---------------------------------
         Go to login
      --------------------------------- */

      navigate(
        "/login",
        {
          replace: true,
        }
      );
    };


  /* =========================================
     RENDER
  ========================================= */

  return (

    <aside className="sidebar">

      {/* =====================================
          BRAND
      ===================================== */}

      <div className="brand">

        <div className="brand-icon">
          &lt;/&gt;
        </div>

        <span>
          CodeLens
          <span>
            AI
          </span>
        </span>

      </div>


      <div className="sidebar-divider" />


      {/* =====================================
          NAVIGATION
      ===================================== */}

      <nav className="side-nav">

        {navigation.map(
          (item) =>
            item.dynamicLatestAnalysis ? (

              <button
                key={item.key}
                type="button"
                onClick={() =>
                  goToLatestAnalysis(
                    "refactoring"
                  )
                }
                className={
                  `nav-item ${
                    isActive(item.key)
                      ? "active"
                      : ""
                  }`
                }
              >

                <Icon
                  name={item.icon}
                />

                <span>
                  {item.label}
                </span>

              </button>

            ) : (

              <Link
                key={item.key}
                to={item.to}
                className={
                  `nav-item ${
                    isActive(item.key)
                      ? "active"
                      : ""
                  }`
                }
              >

                <Icon
                  name={item.icon}
                />

                <span>
                  {item.label}
                </span>

              </Link>

            )
        )}

      </nav>


      {/* =====================================
          PROFILE
      ===================================== */}

      <div className="profile-card">

        <div className="profile-info">

          {/* Avatar */}

          <div className="avatar">

            {loadingUser
              ? "..."
              : avatarLetter}

          </div>


          {/* User details */}

          <div className="profile-text">

            <strong>

              {loadingUser
                ? "Loading..."
                : displayName}

            </strong>


            <small>

              {loadingUser
                ? "Loading..."
                : displayEmail}

            </small>

          </div>


          <span
            className="profile-arrow"
            aria-hidden="true"
          >
            ⌃
          </span>

        </div>


        {/* ===================================
            LOGOUT
        =================================== */}

        <button
          type="button"
          className="logout-btn"
          onClick={
            handleLogout
          }
        >

          <Icon
            name="logout"
            size={20}
          />

          <span>
            Log out
          </span>

        </button>

      </div>

    </aside>
  );
}


export default Sidebar;