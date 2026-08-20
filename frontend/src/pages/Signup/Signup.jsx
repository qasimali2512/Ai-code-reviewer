import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Signup.css";

function Signup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      setError("Please fill in all fields.");
      return;
    }

    if (formData.password.length < 8) {
      setError(
        "Password must be at least 8 characters."
      );
      return;
    }

    if (
      formData.password !==
      formData.confirmPassword
    ) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const API_BASE_URL =
        import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

      const response = await fetch(
        `${API_BASE_URL}/api/auth/signup`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim(),
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Account creation failed."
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

      setSuccess(
        "Account created successfully. Redirecting to login..."
      );

      setTimeout(() => {
        navigate("/login");
      }, 1000);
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
    <main className="signup-page">

      {/* Animated Background */}
      <div className="signup-grid"></div>

      <div className="signup-glow signup-glow-one"></div>
      <div className="signup-glow signup-glow-two"></div>

      <div className="signup-dots signup-dots-left"></div>
      <div className="signup-dots signup-dots-right"></div>

      <span className="signup-particle signup-particle-one"></span>
      <span className="signup-particle signup-particle-two"></span>
      <span className="signup-particle signup-particle-three"></span>
      <span className="signup-particle signup-particle-four"></span>

      <div className="signup-shell">

        <div className="signup-card">

          <div className="signup-card-glow"></div>

          {/* Badge */}
          <div className="signup-badge">
            <span></span>
            CODELENS AI
          </div>

          {/* Header */}
          <div className="signup-header">

            <h1>
              Create your account.
            </h1>

            <p>
              Start analyzing, reviewing and improving
              your code with AI-powered intelligence.
            </p>

          </div>

          {/* Form */}
          <form
            className="signup-form"
            onSubmit={handleSubmit}
          >

            {/* Name */}
            <div className="signup-field">

              <label htmlFor="name">
                Full name
              </label>

              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                autoComplete="name"
              />

            </div>

            {/* Email */}
            <div className="signup-field">

              <label htmlFor="email">
                Email address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
              />

            </div>

            {/* Password */}
            <div className="signup-field">

              <label htmlFor="password">
                Password
              </label>

              <div className="signup-password">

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
                  placeholder="Create a password"
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      !showPassword
                    )
                  }
                >
                  {showPassword
                    ? "Hide"
                    : "Show"}
                </button>

              </div>

            </div>

            {/* Confirm Password */}
            <div className="signup-field">

              <label htmlFor="confirmPassword">
                Confirm password
              </label>

              <div className="signup-password">

                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  value={
                    formData.confirmPassword
                  }
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(
                      !showConfirmPassword
                    )
                  }
                >
                  {showConfirmPassword
                    ? "Hide"
                    : "Show"}
                </button>

              </div>

            </div>

            {/* Error */}
            {error && (
              <div className="signup-error">
                {error}
              </div>
            )}

            {/* Success */}
            {success && (
              <div className="signup-success">
                {success}
              </div>
            )}

            {/* Terms */}
            <label className="signup-terms">

              <input
                type="checkbox"
                required
              />

              <span>
                I agree to the Terms of Service
                and Privacy Policy.
              </span>

            </label>

            {/* Submit */}
            <button
              type="submit"
              className="signup-submit"
              disabled={loading}
            >

              {loading
                ? "Creating account..."
                : "Create Account"}

              {!loading && (
                <span>→</span>
              )}

            </button>

          </form>

          {/* Login */}
          <div className="signup-login">

            Don't have an account?{" "}

            <Link to="/login">
              Log in
            </Link>

          </div>

        </div>

        <p className="signup-footer">
          Secure developer workspace · CodeLensAI
        </p>

      </div>

    </main>
  );
}

export default Signup;