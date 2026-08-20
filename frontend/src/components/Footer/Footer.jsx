import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <div className="footer-logo">
            <span>&lt;/&gt;</span>
            CodeLens<span>AI</span>
          </div>

          <p>
            AI-powered code intelligence for developers who care about writing
            better software.
          </p>
        </div>

        <div className="footer-links">
          <div className="footer-column">
            <h3>Product</h3>
            <a href="#features">Features</a>
            <a href="#analysis">Code Analysis</a>
            <a href="#optimization">Optimization</a>
            <a href="#security">Security</a>
          </div>

          <div className="footer-column">
            <h3>Resources</h3>
            <a href="#docs">Documentation</a>
            <a href="#guides">Guides</a>
            <a href="#github">GitHub</a>
            <a href="#support">Support</a>
          </div>

          <div className="footer-column">
            <h3>Company</h3>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
            <a href="#privacy">Privacy</a>
            <a href="#terms">Terms</a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026 CodeLens AI. All rights reserved.</span>

        <div className="footer-socials">
          <a href="#github">GitHub</a>
          <a href="#linkedin">LinkedIn</a>
          <a href="#twitter">X</a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;