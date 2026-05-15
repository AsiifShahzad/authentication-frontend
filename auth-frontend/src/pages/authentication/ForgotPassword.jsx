import { useState } from "react";
import { forgotPassword } from "../../services/authApi";
import "../../styles/AuthModal.css";

export default function ForgotPassword({ onClose, onNext }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email) {
      setError("Please enter your email");
      return;
    }

    try {
      setLoading(true);
      const response = await forgotPassword(email);
      console.log("OTP sent:", response);
      onNext({ email });
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Failed to send OTP"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-overlay">
      <div className="auth-modal">
        <button className="auth-close-btn" onClick={onClose}>
          ✕
        </button>

        <div className="auth-header">
          <h2 className="auth-title">Forgot Password</h2>
          <p className="auth-subtitle">
            Enter your email to receive an OTP
          </p>
        </div>

        {error && (
          <div className="auth-error-msg" style={{ display: "block", marginBottom: "16px" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-form-group">
            <label className="auth-label">Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="auth-input"
              disabled={loading}
            />
          </div>
          <button
            type="submit"
            className="auth-submit-btn"
            disabled={loading}
            style={{ marginTop: "8px" }}
          >
            {loading ? "Sending..." : "Send OTP"}
          </button>
        </form>
      </div>
    </div>
  );
}