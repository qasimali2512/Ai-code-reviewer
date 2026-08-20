import React, {
  useEffect,
  useState,
} from "react";

import {
  settingsAPI,
} from "../../services/api";

import Sidebar from "../../components/Sidebar/Sidebar";

import "./Settings.css";


function Settings() {

  // =====================================================
  // STATE
  // =====================================================

  const [loading, setLoading] =
    useState(true);

  const [savingProfile, setSavingProfile] =
    useState(false);

  const [savingPassword, setSavingPassword] =
    useState(false);

  const [savingPreferences, setSavingPreferences] =
    useState(false);

  const [activeSection, setActiveSection] =
    useState("profile");

  const [successMessage, setSuccessMessage] =
    useState("");

  const [errorMessage, setErrorMessage] =
    useState("");


  // =====================================================
  // PROFILE
  // =====================================================

  const [profile, setProfile] =
    useState({
      name: "",
      email: "",
    });


  // =====================================================
  // PASSWORD
  // =====================================================

  const [passwords, setPasswords] =
    useState({
      current_password: "",
      new_password: "",
      confirm_password: "",
    });


  // =====================================================
  // PREFERENCES
  // =====================================================

  const [preferences, setPreferences] =
    useState({
      theme: "dark",
      language: "English",
      compact_mode: false,

      email_notifications: true,
      analysis_notifications: true,
      security_alerts: true,
      marketing_emails: false,
    });


  // =====================================================
  // LOAD SETTINGS
  // =====================================================

  useEffect(() => {

    loadSettings();

  }, []);


  async function loadSettings() {

    try {

      setLoading(true);

      clearMessages();

      const response =
        await settingsAPI.get();

      const user =
        response?.user || {};

      const settings =
        response?.settings || {};


      setProfile({
        name:
          user.name || "",

        email:
          user.email || "",
      });


      setPreferences({

        theme:
          settings.theme ||
          "dark",

        language:
          settings.language ||
          "English",

        compact_mode:
          Boolean(
            settings.compact_mode
          ),

        email_notifications:
          settings.email_notifications !==
          false,

        analysis_notifications:
          settings.analysis_notifications !==
          false,

        security_alerts:
          settings.security_alerts !==
          false,

        marketing_emails:
          Boolean(
            settings.marketing_emails
          ),
      });

    } catch (error) {

      console.error(
        "Settings loading error:",
        error
      );

      setErrorMessage(
        error?.message ||
        "Unable to load your settings."
      );

    } finally {

      setLoading(false);
    }
  }


  // =====================================================
  // MESSAGES
  // =====================================================

  function clearMessages() {

    setSuccessMessage("");

    setErrorMessage("");
  }


  function showSuccess(message) {

    setSuccessMessage(message);

    setErrorMessage("");

    window.setTimeout(() => {
      setSuccessMessage("");
    }, 3500);
  }


  function showError(message) {

    setErrorMessage(message);

    setSuccessMessage("");
  }


  // =====================================================
  // PROFILE CHANGE
  // =====================================================

  function handleProfileChange(event) {

    const {
      name,
      value,
    } = event.target;

    setProfile(
      previous => ({
        ...previous,

        [name]:
          value,
      })
    );
  }


  // =====================================================
  // PASSWORD CHANGE
  // =====================================================

  function handlePasswordChange(event) {

    const {
      name,
      value,
    } = event.target;

    setPasswords(
      previous => ({
        ...previous,

        [name]:
          value,
      })
    );
  }


  // =====================================================
  // PREFERENCES CHANGE
  // =====================================================

  function handlePreferenceChange(event) {

    const {
      name,
      value,
      checked,
      type,
    } = event.target;

    setPreferences(
      previous => ({
        ...previous,

        [name]:
          type === "checkbox"
            ? checked
            : value,
      })
    );
  }


  // =====================================================
  // SAVE PROFILE
  // =====================================================

  async function handleProfileSubmit(event) {

    event.preventDefault();

    clearMessages();

    const name =
      profile.name.trim();

    const email =
      profile.email.trim();


    if (!name) {

      showError(
        "Please enter your full name."
      );

      return;
    }


    if (!email) {

      showError(
        "Please enter your email address."
      );

      return;
    }


    try {

      setSavingProfile(true);

      const response =
        await settingsAPI.updateProfile({
          name,
          email,
        });


      if (response?.user) {

        const updatedUser =
          response.user;


        setProfile({

          name:
            updatedUser.name ||
            name,

          email:
            updatedUser.email ||
            email,
        });


        localStorage.setItem(
          "user",
          JSON.stringify(
            updatedUser
          )
        );
      }


      showSuccess(
        "Profile updated successfully."
      );

    } catch (error) {

      console.error(
        "Profile update error:",
        error
      );

      showError(
        error?.message ||
        "Unable to update your profile."
      );

    } finally {

      setSavingProfile(false);
    }
  }


  // =====================================================
  // CHANGE PASSWORD
  // =====================================================

  async function handlePasswordSubmit(event) {

    event.preventDefault();

    clearMessages();


    if (
      !passwords.current_password
    ) {

      showError(
        "Please enter your current password."
      );

      return;
    }


    if (
      passwords.new_password.length < 8
    ) {

      showError(
        "New password must contain at least 8 characters."
      );

      return;
    }


    if (
      passwords.new_password !==
      passwords.confirm_password
    ) {

      showError(
        "New password and confirmation password do not match."
      );

      return;
    }


    try {

      setSavingPassword(true);


      await settingsAPI.updatePassword({

        current_password:
          passwords.current_password,

        new_password:
          passwords.new_password,
      });


      setPasswords({

        current_password: "",

        new_password: "",

        confirm_password: "",
      });


      showSuccess(
        "Password updated successfully."
      );

    } catch (error) {

      console.error(
        "Password update error:",
        error
      );

      showError(
        error?.message ||
        "Unable to update your password."
      );

    } finally {

      setSavingPassword(false);
    }
  }


  // =====================================================
  // SAVE PREFERENCES
  // =====================================================

  async function handlePreferencesSubmit(event) {

    event.preventDefault();

    clearMessages();


    try {

      setSavingPreferences(true);


      const response =
        await settingsAPI.updatePreferences(
          preferences
        );


      if (response?.settings) {

        setPreferences(
          previous => ({
            ...previous,

            ...response.settings,
          })
        );
      }


      showSuccess(
        "Preferences saved successfully."
      );

    } catch (error) {

      console.error(
        "Preferences update error:",
        error
      );

      showError(
        error?.message ||
        "Unable to save your preferences."
      );

    } finally {

      setSavingPreferences(false);
    }
  }


  // =====================================================
  // SECTION NAVIGATION
  // =====================================================

  function selectSection(section) {

    setActiveSection(section);

    clearMessages();


    const element =
      document.getElementById(
        `settings-${section}`
      );


    if (element) {

      element.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }


  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {

    return (
      <div className="settings-shell">

        <Sidebar />

        <main className="settings-main">

          <div className="settings-loading">

            <div className="settings-loader" />

            <span>
              Loading settings...
            </span>

          </div>

        </main>

      </div>
    );
  }


  // =====================================================
  // PAGE
  // =====================================================

  return (
    <div className="settings-shell">

      {/* =================================================
          SIDEBAR
      ================================================= */}

      <Sidebar />


      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <main className="settings-main">

        <div className="settings-wrapper">


          {/* =================================================
              PAGE HEADER
          ================================================= */}

          <header className="settings-page-header">

            <div className="settings-header-copy">

              <div className="settings-badge">

                <span className="settings-badge-dot" />

                ACCOUNT SETTINGS

              </div>

              <h1>
                Settings
              </h1>

              <p>
                Manage your profile, security,
                preferences and notifications.
              </p>

            </div>

          </header>


          {/* =================================================
              ALERTS
          ================================================= */}

          {successMessage && (

            <div className="settings-alert success">

              <span className="alert-icon">
                ✓
              </span>

              <span>
                {successMessage}
              </span>

            </div>
          )}


          {errorMessage && (

            <div className="settings-alert error">

              <span className="alert-icon">
                !
              </span>

              <span>
                {errorMessage}
              </span>

            </div>
          )}


          {/* =================================================
              CONTENT LAYOUT
          ================================================= */}

          <div className="settings-content">


            {/* =================================================
                SETTINGS NAVIGATION
            ================================================= */}

            <aside className="settings-navigation">

              <button
                type="button"
                className={
                  activeSection === "profile"
                    ? "settings-nav-item active"
                    : "settings-nav-item"
                }
                onClick={() =>
                  selectSection("profile")
                }
              >

                <span className="nav-item-icon">
                  ◉
                </span>

                <span>

                  <strong>
                    Profile
                  </strong>

                  <small>
                    Personal information
                  </small>

                </span>

              </button>


              <button
                type="button"
                className={
                  activeSection === "security"
                    ? "settings-nav-item active"
                    : "settings-nav-item"
                }
                onClick={() =>
                  selectSection("security")
                }
              >

                <span className="nav-item-icon">
                  ◈
                </span>

                <span>

                  <strong>
                    Security
                  </strong>

                  <small>
                    Password & account
                  </small>

                </span>

              </button>


              <button
                type="button"
                className={
                  activeSection === "appearance"
                    ? "settings-nav-item active"
                    : "settings-nav-item"
                }
                onClick={() =>
                  selectSection("appearance")
                }
              >

                <span className="nav-item-icon">
                  ✦
                </span>

                <span>

                  <strong>
                    Appearance
                  </strong>

                  <small>
                    Theme & layout
                  </small>

                </span>

              </button>


              <button
                type="button"
                className={
                  activeSection === "notifications"
                    ? "settings-nav-item active"
                    : "settings-nav-item"
                }
                onClick={() =>
                  selectSection("notifications")
                }
              >

                <span className="nav-item-icon">
                  ◌
                </span>

                <span>

                  <strong>
                    Notifications
                  </strong>

                  <small>
                    Alerts & updates
                  </small>

                </span>

              </button>


              <div className="settings-nav-footer">

                <span className="nav-footer-dot" />

                <span>
                  Settings are synced
                  with your account
                </span>

              </div>

            </aside>


            {/* =================================================
                SETTINGS PANELS
            ================================================= */}

            <div className="settings-panels">


              {/* =================================================
                  PROFILE
              ================================================= */}

              <section
                id="settings-profile"
                className="settings-card"
              >

                <div className="settings-card-heading">

                  <div className="card-heading-icon profile-icon">
                    ◉
                  </div>

                  <div>

                    <h2>
                      Profile Information
                    </h2>

                    <p>
                      Keep your account information
                      up to date.
                    </p>

                  </div>

                </div>


                <form
                  onSubmit={
                    handleProfileSubmit
                  }
                >

                  <div className="settings-fields">

                    <div className="settings-field">

                      <label htmlFor="settings-name">
                        Full Name
                      </label>

                      <div className="input-wrapper">

                        <span className="input-icon">
                          ◉
                        </span>

                        <input
                          id="settings-name"
                          name="name"
                          type="text"
                          value={
                            profile.name
                          }
                          onChange={
                            handleProfileChange
                          }
                          placeholder="Your full name"
                          autoComplete="name"
                        />

                      </div>

                    </div>


                    <div className="settings-field">

                      <label htmlFor="settings-email">
                        Email Address
                      </label>

                      <div className="input-wrapper">

                        <span className="input-icon">
                          @
                        </span>

                        <input
                          id="settings-email"
                          name="email"
                          type="email"
                          value={
                            profile.email
                          }
                          onChange={
                            handleProfileChange
                          }
                          placeholder="you@example.com"
                          autoComplete="email"
                        />

                      </div>

                    </div>

                  </div>


                  <div className="settings-card-footer">

                    <span>
                      Changes will be saved
                      to your account.
                    </span>

                    <button
                      type="submit"
                      className="settings-save-button"
                      disabled={
                        savingProfile
                      }
                    >

                      {savingProfile
                        ? "Saving..."
                        : "Save Profile"}

                    </button>

                  </div>

                </form>

              </section>


              {/* =================================================
                  SECURITY
              ================================================= */}

              <section
                id="settings-security"
                className="settings-card"
              >

                <div className="settings-card-heading">

                  <div className="card-heading-icon security-icon">
                    ◈
                  </div>

                  <div>

                    <h2>
                      Account Security
                    </h2>

                    <p>
                      Protect your account with
                      a strong password.
                    </p>

                  </div>

                </div>


                <form
                  onSubmit={
                    handlePasswordSubmit
                  }
                >

                  <div className="settings-fields">

                    <div className="settings-field full">

                      <label htmlFor="current-password">
                        Current Password
                      </label>

                      <div className="input-wrapper">

                        <span className="input-icon">
                          •
                        </span>

                        <input
                          id="current-password"
                          name="current_password"
                          type="password"
                          value={
                            passwords.current_password
                          }
                          onChange={
                            handlePasswordChange
                          }
                          placeholder="Enter current password"
                          autoComplete="current-password"
                        />

                      </div>

                    </div>


                    <div className="settings-field">

                      <label htmlFor="new-password">
                        New Password
                      </label>

                      <div className="input-wrapper">

                        <span className="input-icon">
                          •
                        </span>

                        <input
                          id="new-password"
                          name="new_password"
                          type="password"
                          value={
                            passwords.new_password
                          }
                          onChange={
                            handlePasswordChange
                          }
                          placeholder="Minimum 8 characters"
                          autoComplete="new-password"
                        />

                      </div>

                    </div>


                    <div className="settings-field">

                      <label htmlFor="confirm-password">
                        Confirm Password
                      </label>

                      <div className="input-wrapper">

                        <span className="input-icon">
                          •
                        </span>

                        <input
                          id="confirm-password"
                          name="confirm_password"
                          type="password"
                          value={
                            passwords.confirm_password
                          }
                          onChange={
                            handlePasswordChange
                          }
                          placeholder="Repeat new password"
                          autoComplete="new-password"
                        />

                      </div>

                    </div>

                  </div>


                  <div className="settings-password-note">

                    <span>
                      ✓
                    </span>

                    Password must contain
                    at least 8 characters.

                  </div>


                  <div className="settings-card-footer">

                    <span>
                      Your current password
                      is required.
                    </span>

                    <button
                      type="submit"
                      className="settings-save-button"
                      disabled={
                        savingPassword
                      }
                    >

                      {savingPassword
                        ? "Updating..."
                        : "Update Password"}

                    </button>

                  </div>

                </form>

              </section>


              {/* =================================================
                  APPEARANCE
              ================================================= */}

              <section
                id="settings-appearance"
                className="settings-card"
              >

                <div className="settings-card-heading">

                  <div className="card-heading-icon appearance-icon">
                    ✦
                  </div>

                  <div>

                    <h2>
                      Appearance
                    </h2>

                    <p>
                      Customize the CodeLensAI
                      workspace experience.
                    </p>

                  </div>

                </div>


                <form
                  onSubmit={
                    handlePreferencesSubmit
                  }
                >

                  <div className="settings-fields">

                    <div className="settings-field">

                      <label htmlFor="settings-theme">
                        Theme
                      </label>

                      <select
                        id="settings-theme"
                        name="theme"
                        value={
                          preferences.theme
                        }
                        onChange={
                          handlePreferenceChange
                        }
                      >

                        <option value="dark">
                          Dark
                        </option>

                        <option value="light">
                          Light
                        </option>

                        <option value="system">
                          System
                        </option>

                      </select>

                    </div>


                    <div className="settings-field">

                      <label htmlFor="settings-language">
                        Language
                      </label>

                      <select
                        id="settings-language"
                        name="language"
                        value={
                          preferences.language
                        }
                        onChange={
                          handlePreferenceChange
                        }
                      >

                        <option value="English">
                          English
                        </option>

                        <option value="Urdu">
                          Urdu
                        </option>

                      </select>

                    </div>

                  </div>


                  <div className="settings-toggle-row">

                    <div>

                      <strong>
                        Compact Mode
                      </strong>

                      <p>
                        Use a denser workspace
                        layout for more content.
                      </p>

                    </div>


                    <label className="settings-switch">

                      <input
                        type="checkbox"
                        name="compact_mode"
                        checked={
                          preferences.compact_mode
                        }
                        onChange={
                          handlePreferenceChange
                        }
                      />

                      <span />

                    </label>

                  </div>


                  <div className="settings-card-footer">

                    <span>
                      Your appearance preferences
                      are stored automatically.
                    </span>

                    <button
                      type="submit"
                      className="settings-save-button"
                      disabled={
                        savingPreferences
                      }
                    >

                      {savingPreferences
                        ? "Saving..."
                        : "Save Appearance"}

                    </button>

                  </div>

                </form>

              </section>


              {/* =================================================
                  NOTIFICATIONS
              ================================================= */}

              <section
                id="settings-notifications"
                className="settings-card"
              >

                <div className="settings-card-heading">

                  <div className="card-heading-icon notification-icon">
                    ◌
                  </div>

                  <div>

                    <h2>
                      Notifications
                    </h2>

                    <p>
                      Decide what CodeLensAI
                      should notify you about.
                    </p>

                  </div>

                </div>


                <form
                  onSubmit={
                    handlePreferencesSubmit
                  }
                >

                  <div className="notification-list">


                    <div className="notification-row">

                      <div>

                        <strong>
                          Email Notifications
                        </strong>

                        <p>
                          Receive important
                          account notifications.
                        </p>

                      </div>


                      <label className="settings-switch">

                        <input
                          type="checkbox"
                          name="email_notifications"
                          checked={
                            preferences.email_notifications
                          }
                          onChange={
                            handlePreferenceChange
                          }
                        />

                        <span />

                      </label>

                    </div>


                    <div className="notification-row">

                      <div>

                        <strong>
                          Analysis Notifications
                        </strong>

                        <p>
                          Get notified when a code
                          analysis has completed.
                        </p>

                      </div>


                      <label className="settings-switch">

                        <input
                          type="checkbox"
                          name="analysis_notifications"
                          checked={
                            preferences.analysis_notifications
                          }
                          onChange={
                            handlePreferenceChange
                          }
                        />

                        <span />

                      </label>

                    </div>


                    <div className="notification-row">

                      <div>

                        <strong>
                          Security Alerts
                        </strong>

                        <p>
                          Receive alerts about
                          important security issues.
                        </p>

                      </div>


                      <label className="settings-switch">

                        <input
                          type="checkbox"
                          name="security_alerts"
                          checked={
                            preferences.security_alerts
                          }
                          onChange={
                            handlePreferenceChange
                          }
                        />

                        <span />

                      </label>

                    </div>


                    <div className="notification-row">

                      <div>

                        <strong>
                          Product Updates
                        </strong>

                        <p>
                          Receive occasional news
                          and product updates.
                        </p>

                      </div>


                      <label className="settings-switch">

                        <input
                          type="checkbox"
                          name="marketing_emails"
                          checked={
                            preferences.marketing_emails
                          }
                          onChange={
                            handlePreferenceChange
                          }
                        />

                        <span />

                      </label>

                    </div>

                  </div>


                  <div className="settings-card-footer">

                    <span>
                      You can change these
                      preferences anytime.
                    </span>

                    <button
                      type="submit"
                      className="settings-save-button"
                      disabled={
                        savingPreferences
                      }
                    >

                      {savingPreferences
                        ? "Saving..."
                        : "Save Notifications"}

                    </button>

                  </div>

                </form>

              </section>

            </div>

          </div>

        </div>

      </main>

    </div>
  );
}


export default Settings;