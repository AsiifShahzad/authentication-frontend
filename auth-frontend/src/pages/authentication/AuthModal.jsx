import ForgotPassword from "./ForgotPassword";
import VerifyResetOtp from "./VerifyResetOtp";
import ResetPassword from "./ResetPassword";

import { useState } from "react";
import "../../styles/AuthModal.css";

import VerifyOtp from "./VerifyOtp";

import {
  signupUser,
  loginUser,
  resendOtp,
} from "../../services/authApi";

export default function AuthModal({
  onClose,
  onLoginSuccess,
}) {

  const [mode, setMode] = useState("signup");

  const [showPassword, setShowPassword] =
    useState(false);

  const [errors, setErrors] = useState({});

  const [
    showOtpVerification,
    setShowOtpVerification,
  ] = useState(false);

  const [signupEmail, setSignupEmail] =
    useState("");

  const [authStep, setAuthStep] =
    useState("initial");

  const [
    forgotPasswordData,
    setForgotPasswordData,
  ] = useState(null);

  const [
    showForgotPassword,
    setShowForgotPassword,
  ] = useState(false);

  const [unverifiedEmail, setUnverifiedEmail] =
    useState(null);

  const [
    isResendingVerification,
    setIsResendingVerification,
  ] = useState(false);

  const [message, setMessage] = useState({
    type: null,
    text: "",
  });

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });

  /* =====================================================
     HANDLE INPUT CHANGE
  ===================================================== */

  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {

      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  /* =====================================================
     VALIDATE FORM
  ===================================================== */

  const validateForm = () => {

    const newErrors = {};

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      mode === "signup" &&
      !formData.username.trim()
    ) {
      newErrors.username =
        "Username is required";
    }

    if (!emailRegex.test(formData.email)) {
      newErrors.email =
        "Please enter a valid email";
    }

    if (formData.password.length < 8) {
      newErrors.password =
        "Password must be at least 8 characters";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  /* =====================================================
     HANDLE SUBMIT
  ===================================================== */

  const handleSubmit = async (e) => {

    e.preventDefault();

    setMessage({
      type: null,
      text: "",
    });

    if (!validateForm()) return;

    try {

      /* ================= SIGNUP ================= */

      if (mode === "signup") {

        const response =
          await signupUser(formData);

        console.log(
          "Signup success:",
          response
        );

        setSignupEmail(formData.email);

        setShowOtpVerification(true);

        setMessage({
          type: "success",
          text: "OTP sent to your email",
        });
      }

      /* ================= LOGIN ================= */

      else {

        const response =
          await loginUser(formData);

        console.log(
          "Login success:",
          response
        );

        localStorage.setItem(
          "token",
          response.token
        );

        setMessage({
          type: "success",
          text: "Login successful",
        });

        setTimeout(() => {

          if (onLoginSuccess) {
            onLoginSuccess();
          } else {
            onClose();
          }

        }, 1500);
      }

    } catch (error) {

      console.error(error);

      const errorMessage =
        error.response?.data?.message ||
        "Something went wrong";

      const isUnverifiedError =
        errorMessage
          .toLowerCase()
          .includes("not verified") ||
        errorMessage
          .toLowerCase()
          .includes("verify");

      if (
        isUnverifiedError &&
        mode === "login"
      ) {

        setUnverifiedEmail(
          formData.email
        );

      } else {

        setMessage({
          type: "error",
          text: errorMessage,
        });
      }
    }
  };

  /* =====================================================
     TOGGLE MODE
  ===================================================== */

  const toggleMode = () => {

    setMode((prev) =>
      prev === "signup"
        ? "login"
        : "signup"
    );

    setFormData({
      username: "",
      email: "",
      password: "",
    });

    setErrors({});

    setMessage({
      type: null,
      text: "",
    });
  };

  /* =====================================================
     FORGOT PASSWORD FLOW
  ===================================================== */

  const handleForgotPasswordNext = (
    data
  ) => {

    setForgotPasswordData(data);

    setAuthStep("verifyOtp");
  };

  const handleVerifyOtpNext = (
    data
  ) => {

    setForgotPasswordData(data);

    setAuthStep("resetPassword");
  };

  const handleResetPasswordSuccess =
    () => {

      setMessage({
        type: "success",
        text:
          "Password reset successfully",
      });

      setTimeout(() => {

        setShowForgotPassword(false);

        setAuthStep("initial");

        setForgotPasswordData(null);

        setMode("login");

      }, 1500);
    };

  /* =====================================================
     RESEND VERIFICATION
  ===================================================== */

  const handleResendVerificationEmail =
    async () => {

      try {

        setIsResendingVerification(
          true
        );

        const response =
          await resendOtp(
            unverifiedEmail
          );

        console.log(
          "Verification OTP resent:",
          response
        );

        setMessage({
          type: "success",
          text:
            "Verification code sent to your email",
        });

        setTimeout(() => {

          setSignupEmail(
            unverifiedEmail
          );

          setShowOtpVerification(
            true
          );

          setUnverifiedEmail(null);

        }, 1200);

      } catch (error) {

        console.error(error);

        setMessage({
          type: "error",
          text:
            error.response?.data
              ?.message ||
            "Failed to resend verification code",
        });

      } finally {

        setIsResendingVerification(
          false
        );
      }
    };

  return (
    <div className="auth-overlay">

      <div className="auth-modal">

        {/* MESSAGE */}

        {message.text && (
          <div
            style={{
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "15px",
              fontSize: "14px",
              fontWeight: "500",
              background:
                message.type === "success"
                  ? "#d4edda"
                  : "#f8d7da",
              color:
                message.type === "success"
                  ? "#155724"
                  : "#721c24",
            }}
          >
            {message.text}
          </div>
        )}

        {/* CLOSE */}

        <button
          className="auth-close-btn"
          onClick={onClose}
        >
          ✕
        </button>

        {/* UNVERIFIED EMAIL */}

        {unverifiedEmail && (

          <div
            style={{
              padding: "20px",
              borderRadius: "10px",
              background:
                "rgba(245,124,0,0.06)",
            }}
          >

            <h3
              style={{
                color: "#F57C00",
              }}
            >
              Email Not Verified
            </h3>

            <p>
              Your email:
              <strong>
                {" "}
                {unverifiedEmail}
              </strong>
            </p>

            <button
              onClick={
                handleResendVerificationEmail
              }
              className="auth-submit-btn"
              disabled={
                isResendingVerification
              }
            >
              {isResendingVerification
                ? "Sending..."
                : "Resend Verification Code"}
            </button>
          </div>
        )}

        {/* FORGOT PASSWORD FLOW */}

        {showForgotPassword &&
          authStep === "initial" && (

            <ForgotPassword
              onClose={() => {
                setShowForgotPassword(
                  false
                );

                setAuthStep("initial");

                setForgotPasswordData(
                  null
                );
              }}
              onNext={
                handleForgotPasswordNext
              }
            />
          )}

        {showForgotPassword &&
          authStep === "verifyOtp" && (

            <VerifyResetOtp
              email={
                forgotPasswordData.email
              }
              onClose={() => {
                setShowForgotPassword(
                  false
                );

                setAuthStep("initial");

                setForgotPasswordData(
                  null
                );
              }}
              onNext={
                handleVerifyOtpNext
              }
            />
          )}

        {showForgotPassword &&
          authStep ===
            "resetPassword" && (

            <ResetPassword
              email={
                forgotPasswordData.email
              }
              otp={
                forgotPasswordData.otp
              }
              onClose={() => {
                setShowForgotPassword(
                  false
                );

                setAuthStep("initial");

                setForgotPasswordData(
                  null
                );
              }}
              onSuccess={
                handleResetPasswordSuccess
              }
            />
          )}

        {/* OTP VERIFICATION */}

        {!showForgotPassword &&
        !unverifiedEmail &&
        showOtpVerification ? (

          <VerifyOtp
            email={signupEmail}
            onClose={onClose}
            onSuccess={() => {

              setMessage({
                type: "success",
                text:
                  "Email verified successfully",
              });

              setTimeout(() => {

                setShowOtpVerification(
                  false
                );

                setMode("login");

                setFormData({
                  username: "",
                  email: "",
                  password: "",
                });

              }, 1500);
            }}
          />

        ) : !showForgotPassword &&
          !unverifiedEmail ? (

          <>
            {/* HEADER */}

            <div className="auth-header">

              <h2 className="auth-title">
                {mode === "signup"
                  ? "Create Account"
                  : "Welcome Back"}
              </h2>

              <p className="auth-subtitle">
                {mode === "signup"
                  ? "Join millions learning online"
                  : "Sign in to your account"}
              </p>
            </div>

            {/* FORM */}

            <form
              onSubmit={handleSubmit}
              className="auth-form"
            >

              {mode === "signup" && (

                <div className="auth-form-group">

                  <label
                    htmlFor="username"
                    className="auth-label"
                  >
                    Full Name
                  </label>

                  <input
                    id="username"
                    name="username"
                    type="text"
                    placeholder="Enter your full name"
                    value={
                      formData.username
                    }
                    onChange={
                      handleChange
                    }
                    className={`auth-input ${
                      errors.username
                        ? "auth-input-error"
                        : ""
                    }`}
                  />

                  {errors.username && (

                    <span className="auth-error-msg">
                      {
                        errors.username
                      }
                    </span>
                  )}
                </div>
              )}

              {/* EMAIL */}

              <div className="auth-form-group">

                <label
                  htmlFor="email"
                  className="auth-label"
                >
                  Email Address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={
                    handleChange
                  }
                  className={`auth-input ${
                    errors.email
                      ? "auth-input-error"
                      : ""
                  }`}
                />

                {errors.email && (

                  <span className="auth-error-msg">
                    {errors.email}
                  </span>
                )}
              </div>

              {/* PASSWORD */}

              <div className="auth-form-group">

                <label
                  htmlFor="password"
                  className="auth-label"
                >
                  Password
                </label>

                <div className="auth-password-wrapper">

                  <input
                    id="password"
                    name="password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    placeholder="Enter your password"
                    value={
                      formData.password
                    }
                    onChange={
                      handleChange
                    }
                    className={`auth-input ${
                      errors.password
                        ? "auth-input-error"
                        : ""
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(
                        (p) => !p
                      )
                    }
                    className="auth-toggle-password"
                  >
                    {showPassword
                      ? "Hide"
                      : "Show"}
                  </button>
                </div>

                {errors.password && (

                  <span className="auth-error-msg">
                    {errors.password}
                  </span>
                )}
              </div>

              {/* SUBMIT */}

              <button
                type="submit"
                className="auth-submit-btn"
              >
                {mode === "signup"
                  ? "Create Account"
                  : "Sign In"}
              </button>
            </form>

            {/* FORGOT PASSWORD */}

            {mode === "login" && (

              <button
                type="button"
                onClick={() =>
                  setShowForgotPassword(
                    true
                  )
                }
                style={{
                  marginTop: "12px",
                  background: "none",
                  border: "none",
                  color: "#007bff",
                  cursor: "pointer",
                }}
              >
                Forgot Password?
              </button>
            )}

            {/* SWITCH */}

            <div className="auth-switch">

              <p className="auth-switch-text">

                {mode === "signup"
                  ? "Already have an account?"
                  : "Don't have an account?"}
              </p>

              <button
                type="button"
                onClick={toggleMode}
                className="auth-switch-btn"
              >
                {mode === "signup"
                  ? "Sign In"
                  : "Create Account"}
              </button>
            </div>

            {/* FOOTER */}

            <div className="auth-footer">

              <a href="#privacy">
                Privacy Policy
              </a>

              <span className="auth-footer-separator">
                •
              </span>

              <a href="#terms">
                Terms of Service
              </a>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}