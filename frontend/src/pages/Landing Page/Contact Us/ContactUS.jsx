import { useState } from "react";
import "./ContactUs.css";

function ContactUs() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    setSubmitted(true);

    setTimeout(() => {
      setSubmitted(false);
      e.target.reset();
    }, 3000);
  };

  return (
    <main className="contact-page">

      {/* Background */}
      <div className="contact-bg-grid"></div>

      <div className="contact-bg-glow contact-glow-one"></div>
      <div className="contact-bg-glow contact-glow-two"></div>

      <div className="contact-dots contact-dots-left"></div>
      <div className="contact-dots contact-dots-right"></div>

      <div className="contact-particle particle-one"></div>
      <div className="contact-particle particle-two"></div>
      <div className="contact-particle particle-three"></div>


      {/* =========================================
          CONTACT SECTION
      ========================================= */}

      <section className="contact-main">

        <div className="contact-layout">

          {/* =====================================
              LEFT SIDE
          ===================================== */}

          <div className="contact-content">

            <div className="contact-eyebrow">
              <span className="eyebrow-dot"></span>
              GET IN TOUCH
            </div>


            <h1 className="contact-title">
              Let's build
              <br />

              <span>something</span>
              <br />

              <span className="contact-title-gradient">
                amazing together.
              </span>
            </h1>


            <p className="contact-description">
              Have a question, feedback, or just want to say hello?
              We'd love to hear from you. Our team is ready to help
              you with anything you need.
            </p>


            {/* Features */}

            <div className="contact-features">

              <div className="contact-feature">

                <div className="feature-icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M22 2L11 13" />
                    <path d="M22 2L15 22L11 13L2 9L22 2Z" />
                  </svg>
                </div>

                <div>
                  <strong>Quick Response</strong>
                  <span>We reply within 24h</span>
                </div>

              </div>


              <div className="contact-feature">

                <div className="feature-icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </div>

                <div>
                  <strong>Secure & Private</strong>
                  <span>Your data is safe with us</span>
                </div>

              </div>


              <div className="contact-feature">

                <div className="feature-icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M12 2a9 9 0 0 0-9 9v4a3 3 0 0 0 3 3h2v-7H4" />
                    <path d="M12 2a9 9 0 0 1 9 9v4a3 3 0 0 1-3 3h-2v-7h5" />
                    <path d="M8 18a4 4 0 0 0 4 3h1" />
                  </svg>
                </div>

                <div>
                  <strong>24/7 Support</strong>
                  <span>We're here anytime</span>
                </div>

              </div>

            </div>


            {/* Code Decoration */}

            <div className="contact-code-decoration">

              <div className="code-window-top">

                <div className="code-dots">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>

                <span>contact.js</span>

              </div>

              <div className="code-lines">

                <div>
                  <span className="line-number">01</span>
                  <span className="code-purple">const</span>
                  <span className="code-white"> support </span>
                  <span className="code-blue">=</span>
                  <span className="code-green">
                    "always available"
                  </span>
                </div>

                <div>
                  <span className="line-number">02</span>
                  <span className="code-purple">await</span>
                  <span className="code-white">
                    {" "}sendMessage
                  </span>
                  <span className="code-blue">()</span>
                </div>

                <div>
                  <span className="line-number">03</span>
                  <span className="code-comment">
                    // Let's build something great
                  </span>
                </div>

              </div>

            </div>

          </div>


          {/* =====================================
              RIGHT SIDE
          ===================================== */}

          <div className="contact-right">


            {/* ===================================
                BIG FORM CARD
            =================================== */}

            <div className="contact-form-card">

              <div className="form-card-glow"></div>


              {/* Heading */}

              <div className="form-heading">

                <div className="form-heading-icon">

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7A8.38 8.38 0 0 1 4 11.5 8.5 8.5 0 0 1 8.7 3.9 8.38 8.38 0 0 1 12.5 3h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                  </svg>

                </div>

                <div>

                  <h2>
                    Send us a message
                  </h2>

                  <p>
                    Fill out the form below and we'll get back to you
                    as soon as possible.
                  </p>

                </div>

              </div>


              {/* =================================
                  FORM
              ================================= */}

              <form onSubmit={handleSubmit}>

                {/* Row 1 */}

                <div className="contact-form-row">

                  <div className="contact-form-group">

                    <label htmlFor="contact-name">
                      Your Name
                    </label>

                    <div className="contact-input-wrapper">

                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      >
                        <path d="M20 21a8 8 0 0 0-16 0" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>

                      <input
                        id="contact-name"
                        type="text"
                        placeholder="Enter your name"
                        required
                      />

                    </div>

                  </div>


                  <div className="contact-form-group">

                    <label htmlFor="contact-email">
                      Your Email
                    </label>

                    <div className="contact-input-wrapper">

                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      >
                        <rect
                          x="3"
                          y="5"
                          width="18"
                          height="14"
                          rx="2"
                        />

                        <path d="m3 7 9 6 9-6" />
                      </svg>

                      <input
                        id="contact-email"
                        type="email"
                        placeholder="Enter your email"
                        required
                      />

                    </div>

                  </div>

                </div>


                {/* Row 2 */}

                <div className="contact-form-row">

                  <div className="contact-form-group">

                    <label htmlFor="contact-subject">
                      Subject
                    </label>

                    <div className="contact-input-wrapper">

                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      >
                        <path d="M4 4h16v16H4z" />
                        <path d="M8 8h8M8 12h6M8 16h4" />
                      </svg>

                      <input
                        id="contact-subject"
                        type="text"
                        placeholder="What is this regarding?"
                        required
                      />

                    </div>

                  </div>


                  <div className="contact-form-group">

                    <label htmlFor="contact-company">
                      Company <span>(Optional)</span>
                    </label>

                    <div className="contact-input-wrapper">

                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                      >
                        <path d="M3 21h18" />
                        <path d="M5 21V5h10v16" />
                        <path d="M15 9h4v12" />
                        <path d="M8 8h3M8 12h3M8 16h3" />
                      </svg>

                      <input
                        id="contact-company"
                        type="text"
                        placeholder="Your company name"
                      />

                    </div>

                  </div>

                </div>


                {/* Message */}

                <div className="contact-form-group">

                  <label htmlFor="contact-message">
                    Your Message
                  </label>

                  <div className="contact-textarea-wrapper">

                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    >
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
                    </svg>

                    <textarea
                      id="contact-message"
                      rows="6"
                      placeholder="Write your message here..."
                      required
                    ></textarea>

                  </div>

                </div>


                {/* Smaller centered button */}

                <button
                  type="submit"
                  className={`contact-submit-button ${
                    submitted ? "submitted" : ""
                  }`}
                >

                  <span>
                    {submitted
                      ? "Message Sent"
                      : "Send Message"}
                  </span>

                  <span className="submit-arrow">
                    {submitted ? "✓" : "→"}
                  </span>

                </button>


                {/* Success */}

                {submitted && (
                  <div className="contact-success-message">

                    <span>✓</span>

                    <p>
                      Thanks! Your message has been submitted
                      successfully.
                    </p>

                  </div>
                )}


                {/* Privacy */}

                <div className="contact-privacy">

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>

                  <span>
                    We respect your privacy. Your information is
                    safe with us.
                  </span>

                </div>

              </form>

            </div>


            {/* ===================================
                CONTACT CARDS BELOW FORM
            =================================== */}

            <div className="contact-info-cards">


              {/* EMAIL */}

              <div className="contact-info-card">

                <div className="info-card-icon">

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <rect
                      x="3"
                      y="5"
                      width="18"
                      height="14"
                      rx="2"
                    />

                    <path d="m3 7 9 6 9-6" />
                  </svg>

                </div>

                <div className="info-card-content">

                  <span>Email Us</span>

                  <strong>
                    qasimali2512@gmail.com
                  </strong>

                  <small>
                    We'll respond within 24h
                  </small>

                </div>

                <i className="info-card-status"></i>

              </div>


              {/* CALL */}

              <div className="contact-info-card">

                <div className="info-card-icon">

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z" />
                  </svg>

                </div>

                <div className="info-card-content">

                  <span>Call Us</span>

                  <strong>
                    +92 (341) 627-6546
                  </strong>

                  <small>
                    Mon - Fri, 9AM - 6PM
                  </small>

                </div>

                <i className="info-card-status"></i>

              </div>


              {/* OFFICE */}

              <div className="contact-info-card">

                <div className="info-card-icon">

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>

                </div>

                <div className="info-card-content">

                  <span>Our Office</span>

                  <strong>
                    123 Code Street
                  </strong>

                  <small>
                    San Francisco, CA 94107
                  </small>

                </div>

                <i className="info-card-status"></i>

              </div>

            </div>

          </div>

        </div>

      </section>

    </main>
  );
}

export default ContactUs;