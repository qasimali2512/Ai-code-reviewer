import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const API_BASE_URL =
        import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

      const response = await fetch(
        `${API_BASE_URL}/api/auth/login`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Login failed."
        );
      }

      localStorage.setItem(
        "access_token",
        data.token
      );

      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      navigate("/dashboard");
    } catch (error) {
      setError(
        error.message ||
          "Unable to connect to the server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">

      {/* Animated background */}
      <div className="login-grid"></div>

      <div className="login-glow login-glow-1"></div>
      <div className="login-glow login-glow-2"></div>
      <div className="login-glow login-glow-3"></div>

      <div className="login-dots login-dots-left"></div>
      <div className="login-dots login-dots-right"></div>

      <span className="login-particle particle-1"></span>
      <span className="login-particle particle-2"></span>
      <span className="login-particle particle-3"></span>
      <span className="login-particle particle-4"></span>
      <span className="login-particle particle-5"></span>

      <div className="login-shell">

        <div className="login-card">

          <div className="login-card-shine"></div>

          {/* Badge */}
          <div className="login-badge">
            <span className="badge-dot"></span>
            CODELENS AI
          </div>

          {/* Heading */}
          <div className="login-header">
            <h1>
              Welcome <span>back.</span>
            </h1>

            <p>
              Sign in to continue analyzing and
              improving your code.
            </p>

            <div className="heading-decoration">
              <span></span>
              <i></i>
              <span></span>
            </div>
          </div>

          {/* Form */}
          <form
            className="login-form"
            onSubmit={handleSubmit}
          >

            {/* Email */}
            <div className="login-field">

              <label htmlFor="email">
                Email address
              </label>

              <div className="input-wrapper">

                <svg
                  className="input-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <rect
                    x="3"
                    y="5"
                    width="18"
                    height="14"
                    rx="2"
                  />

                  <path d="M3 7l9 6 9-6" />
                </svg>

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                />

              </div>

            </div>

            {/* Password */}
            <div className="login-field">

              <div className="password-label-row">

                <label htmlFor="password">
                  Password
                </label>

              </div>

              <div className="input-wrapper">

                <svg
                  className="input-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <rect
                    x="4"
                    y="10"
                    width="16"
                    height="11"
                    rx="2"
                  />

                  <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                </svg>

                <input
                  id="password"
                  name="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword(
                      !showPassword
                    )
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </button>

              </div>

            </div>

            {/* Error */}
            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            {/* Remember + Forgot */}
            <div className="login-options">

              <label className="remember-option">

                <input
                  type="checkbox"
                  id="remember"
                />

                <span className="custom-check"></span>

                <span>
                  Remember me
                </span>

              </label>

              <Link
                to="/forgot-password"
                className="forgot-link"
              >
                Forgot password?
              </Link>

            </div>

            {/* Sign In */}
            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >

              <span>
                {loading
                  ? "Signing in..."
                  : "Sign In"}
              </span>

              {!loading && (
                <span className="submit-arrow">
                  →
                </span>
              )}

              {loading && (
                <span className="login-spinner"></span>
              )}

            </button>

          </form>

          {/* Signup */}
          <div className="signup-text">
            Don't have an account?{" "}
            <Link to="/signup">
              Create account
            </Link>
          </div>

        </div>

      </div>

    </main>
  );
}

export default Login;