import "./Navbar.css";
import { Link } from "react-router-dom";

function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span className="logo-mark">&lt;/&gt;</span>
          <span className="logo-text">
            CodeLens<span>AI</span>
          </span>
        </Link>

        <nav className="navbar-links">
          <Link to="/product">Product</Link>
          <Link to="/features">Features</Link>
          <Link to="/how-it-works">How It Works</Link>
          <Link to="/pricing">Pricing</Link>
          <Link to="/contact">Contact Us</Link>
        </nav>

        <div className="navbar-actions">
          <Link to="/login" className="login-btn">
            Log In
          </Link>

          <Link to="/signup" className="get-started-btn">
            Get Started
          </Link>
        </div>

        <button
          className="mobile-menu-btn"
          aria-label="Open menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;