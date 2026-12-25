
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import ServerWarmupBanner from "./components/ServerWarmupBanner";

import History from "./pages/History/History";

// ===============================================
// LANDING PAGES
// ===============================================

import Landing from "./pages/Landing Page/Landing/Landing";
import Product from "./pages/Landing Page/Product/Product";
import Features from "./pages/Landing Page/Features/Features";
import HowItWorks from "./pages/Landing Page/HowItWorks/HowItWorks";
import Pricing from "./pages/Landing Page/Pricing/Pricing";
import ContactUs from "./pages/Landing Page/Contact Us/ContactUS";


// ===============================================
// AUTHENTICATION
// ===============================================

import Login from "./pages/Login/Login";
import Signup from "./pages/Signup/Signup";


// ===============================================
// DASHBOARD PAGES
// ===============================================

import Dashboard from "./pages/Dashboard/Dashboard";
import Projects from "./pages/Projects/Projects";
import NewAnalysis from "./pages/NewAnalysis/NewAnalysis";
import GitHubAnalysis from "./pages/GitHubAnalysis/GitHubAnalysis";
import CodeCleaner from "./pages/CodeCleaner/CodeCleaner";


// ===============================================
// PROJECT / ANALYSIS
// ===============================================

import ProjectOverview from "./pages/ProjectOverview/ProjectOverview";

import AnalysisOverview from "./pages/NewAnalysis/AnalysisOverview/AnalysisOverview";

import AnalysisIssues from "./pages/NewAnalysis/AnalysisIssues/AnalysisIssues";

import AIReview from "./pages/NewAnalysis/AIReview/AIReview";

import AIReviewEntry from "./pages/NewAnalysis/AIReview/AIReviewEntry";

import Refactoring from "./pages/Refactoring/Refactoring";


// ===============================================
// APPLICATION PAGES
// ===============================================

import Downloads from "./pages/Downloads/Downloads";

import Settings from "./pages/Settings/Settings";



/* =========================================================
   APP CONTENT
========================================================= */

function AppContent() {

  const location = useLocation();


  /* =====================================================
     DASHBOARD / APPLICATION PAGES

     Navbar and Footer are hidden on these pages.
  ===================================================== */

  const isDashboardPage =
    location.pathname === "/dashboard" ||

    location.pathname === "/projects" ||

    location.pathname === "/new-analysis" ||

    location.pathname === "/github" ||

    location.pathname === "/history" ||

    location.pathname === "/downloads" ||

    location.pathname === "/settings" ||

    location.pathname === "/ai-review" ||

    location.pathname === "/code-cleaner" ||

    location.pathname === "/refactoring" ||

    // Project Overview
    location.pathname.startsWith("/project/") ||

    // Analysis Overview / Issues / Review /
    // Refactoring
    location.pathname.startsWith("/analysis/");


  return (
    <>


      {/* =================================================
          LANDING NAVBAR

          Hide on dashboard/application pages
      ================================================= */}

      {!isDashboardPage && (
        <Navbar />
      )}


      {/* =================================================
          ROUTES
      ================================================= */}

      <Routes>


        {/* ===============================================
            LANDING PAGES
        =============================================== */}

        <Route
          path="/"
          element={<Landing />}
        />


        <Route
          path="/product"
          element={<Product />}
        />


        <Route
          path="/features"
          element={<Features />}
        />


        <Route
          path="/how-it-works"
          element={<HowItWorks />}
        />


        <Route
          path="/pricing"
          element={<Pricing />}
        />


        {/* Keep both existing contact routes */}
        <Route
          path="/contact"
          element={<ContactUs />}
        />


        <Route
          path="/Contact Us"
          element={<ContactUs />}
        />



        {/* ===============================================
            AUTHENTICATION
        =============================================== */}

        <Route
          path="/login"
          element={<Login />}
        />


        <Route
          path="/signup"
          element={<Signup />}
        />



        {/* ===============================================
            DASHBOARD
        =============================================== */}

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />



        {/* ===============================================
            PROJECTS
        =============================================== */}

        <Route
          path="/projects"
          element={<Projects />}
        />



        {/* ===============================================
            NEW ANALYSIS
        =============================================== */}

        <Route
          path="/new-analysis"
          element={<NewAnalysis />}
        />



        {/* ===============================================
            GITHUB ANALYSIS
        =============================================== */}

        <Route
          path="/github"
          element={<GitHubAnalysis />}
        />



        {/* ===============================================
            CODE CLEANER
        =============================================== */}

        <Route
          path="/code-cleaner"
          element={<CodeCleaner />}
        />



        {/* ===============================================
            HISTORY
        =============================================== */}

        <Route
          path="/history"
          element={<History />}
        />



        {/* ===============================================
            DOWNLOADS
        =============================================== */}

        <Route
          path="/downloads"
          element={<Downloads />}
        />



        {/* ===============================================
            SETTINGS
        =============================================== */}

        <Route
          path="/settings"
          element={<Settings />}
        />



        {/* ===============================================
            PROJECT OVERVIEW
        =============================================== */}

        <Route
          path="/project/:projectId"
          element={<ProjectOverview />}
        />



        {/* ===============================================
            ANALYSIS OVERVIEW
        =============================================== */}

        <Route
          path="/analysis/:analysisId"
          element={<AnalysisOverview />}
        />



        {/* ===============================================
            ANALYSIS ISSUES
        =============================================== */}

        <Route
          path="/analysis/:analysisId/issues"
          element={<AnalysisIssues />}
        />



        {/* ===============================================
            AI REVIEW
        =============================================== */}

        <Route
          path="/analysis/:analysisId/review"
          element={<AIReview />}
        />


        <Route
          path="/analysis/:analysisId/ai-review"
          element={<AIReview />}
        />


        {/* Global AI Review entry */}
        <Route
          path="/ai-review"
          element={<AIReviewEntry />}
        />



        {/* ===============================================
            REFACTORING
        =============================================== */}

        <Route
          path="/analysis/:analysisId/refactoring"
          element={<Refactoring />}
        />


      </Routes>



      {/* =================================================
          LANDING FOOTER

          Hide on dashboard/application pages
      ================================================= */}

      {!isDashboardPage && (
        <Footer />
      )}

    </>
  );
}



/* =========================================================
   APP
========================================================= */

function App() {

  return (

    <BrowserRouter>
      <ServerWarmupBanner />

      <AppContent />

    </BrowserRouter>

  );
}


export default App;

