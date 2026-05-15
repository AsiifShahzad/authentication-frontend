import { useState } from "react";
import { authTheme } from "../../styles/authTheme";
import "./AuthModal.css";
import VerifyOtp from "./VerifyOtp";
import {
  signupUser,
  loginUser,
} from "../services/authApi";

export default function AuthModal({ onClose, onLoginSuccess }) {
  const [mode, setMode] = useState("signup"); // signup | login
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [showOtpVerification, setShowOtpVerification] = useState(false);
  const [signupEmail, setSignupEmail] = useState("");

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (mode === "signup" && !formData.name.trim()) {
      newErrors.name = "Full name is required";
    }

    if (!emailRegex.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }

    if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

 const handleSubmit = async (e) => {
  e.preventDefault();

  try {

    if (mode === "signup") {

      if (formData.password.length < 8) {
        alert("Password must be at least 8 characters");
        return;
      }

      const response = await signupUser(formData);

      console.log("Signup success:", response);

      // Store email and show OTP verification page
      setSignupEmail(formData.email);
      setShowOtpVerification(true);

    }

    else {

      const response = await loginUser(formData);

      console.log("Login success:", response);

      // store JWT token
      localStorage.setItem(
        "token",
        response.token
      );

      // Call the onLoginSuccess callback to redirect
      if (onLoginSuccess) {
        onLoginSuccess();
      } else {
        alert("Login successful");
        onClose();
      }
    }

  } catch (error) {

    console.error(error);

    alert(
      error.response?.data?.message ||
      "Something went wrong"
    );
  }
};

  const toggleMode = () => {
    setMode((prev) => (prev === "signup" ? "login" : "signup"));
    setFormData({ name: "", email: "", password: "" });
    setErrors({});
  };

  return (
    <div className="auth-overlay">
      <div className="auth-modal">
        {/* Close button */}
        <button className="auth-close-btn" onClick={onClose} title="Close">
          ✕
        </button>

        {/* Show OTP Verification Page or Signup/Login Form */}
        {showOtpVerification ? (
          <VerifyOtp
            email={signupEmail}
            onClose={onClose}
            onSuccess={() => {
              alert("Email verified successfully!");
              onClose();
            }}
          />
        ) : (
          <>
            {/* Header */}
            <div className="auth-header">
              <h2 className="auth-title">
                {mode === "signup" ? "Create Account" : "Welcome Back"}
              </h2>
              <p className="auth-subtitle">
                {mode === "signup"
                  ? "Join millions learning online"
                  : "Sign in to your account"}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              {/* Name (signup only) */}
              {mode === "signup" && (
                <div className="auth-form-group">
                  <label htmlFor="username" className="auth-label">
                    Full Name
                  </label>

                  <input
                    id="username"
                    name="username"
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.username || ""}
                    onChange={handleChange}
                    className={`auth-input ${errors.username ? "auth-input-error" : ""}`}
                  />

                  {errors.username && (
                    <span className="auth-error-msg">
                      {errors.username}
                    </span>
                  )}
                </div>
              )}

              {/* Email */}
              <div className="auth-form-group">
                <label htmlFor="email" className="auth-label">
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`auth-input ${errors.email ? "auth-input-error" : ""}`}
                />
                {errors.email && (
                  <span className="auth-error-msg">{errors.email}</span>
                )}
              </div>

              {/* Password */}
              <div className="auth-form-group">
                <label htmlFor="password" className="auth-label">
                  Password
                </label>
                <div className="auth-password-wrapper">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    className={`auth-input ${errors.password ? "auth-input-error" : ""}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="auth-toggle-password"
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                {errors.password && (
                  <span className="auth-error-msg">{errors.password}</span>
                )}
              </div>

              {/* Submit Button */}
              <button type="submit" className="auth-submit-btn">
                {mode === "signup" ? "Create Account" : "Sign In"}
              </button>
            </form>

            {/* Switch Mode */}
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
                {mode === "signup" ? "Sign In" : "Create Account"}
              </button>
            </div>

            {/* Footer */}
            <div className="auth-footer">
              <a href="#privacy">Privacy Policy</a>
              <span className="auth-footer-separator">•</span>
              <a href="#terms">Terms of Service</a>
            </div>
          </>
        )}
      </div>
    </div>
  );
}