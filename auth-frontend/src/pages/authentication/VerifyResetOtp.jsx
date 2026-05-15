import { useState, useRef, useEffect } from "react";
import { verifyResetOtp, resendOtp } from "../../services/authApi";
import "../../styles/AuthModal.css";

export default function VerifyResetOtp({ email, onClose, onNext }) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendMessage, setResendMessage] = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const [otpExpirationTimer, setOtpExpirationTimer] = useState(900); // 15 minutes = 900 seconds
  const inputsRef = useRef([]);

  // Countdown timer for OTP expiration (15 minutes)
  useEffect(() => {
    if (otpExpirationTimer > 0) {
      const timer = setTimeout(() => setOtpExpirationTimer(otpExpirationTimer - 1), 1000);
      return () => clearTimeout(timer);
    } else if (otpExpirationTimer === 0) {
      setError("OTP has expired. Please request a new one.");
    }
  }, [otpExpirationTimer]);

  // Countdown timer for resend button (60 seconds)
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const isOtpExpired = otpExpirationTimer === 0;
  const isOtpExpiringSoon = otpExpirationTimer > 0 && otpExpirationTimer <= 60;

  const handleChange = (value, index) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async () => {
    if (isOtpExpired) {
      setError("OTP has expired. Please request a new one.");
      return;
    }

    const finalOtp = otp.join("");
    if (finalOtp.length < 6) {
      setError("Please enter complete OTP");
      return;
    }

    try {
      setLoading(true);
      const response = await verifyResetOtp({
        email,
        otp: finalOtp,
      });
      console.log("OTP verified:", response);
      onNext({ email, otp: finalOtp });
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "OTP verification failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setResendMessage("");

    try {
      setResendLoading(true);
      const response = await resendOtp(email);
      console.log("OTP resent:", response);
      setResendMessage("OTP sent successfully to your email!");
      setResendTimer(60); // 60 second countdown before next resend
      setOtpExpirationTimer(900); // Reset OTP expiration to 15 minutes
      setOtp(["", "", "", "", "", ""]); // Clear OTP inputs
      inputsRef.current[0]?.focus(); // Focus first input
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Failed to resend OTP"
      );
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="auth-overlay">
      <div className="auth-modal">
        <button className="auth-close-btn" onClick={onClose}>
          ✕
        </button>

        <div className="auth-header">
          <h2 className="auth-title">Verify OTP</h2>
          <p className="auth-subtitle">
            Enter the 6-digit code sent to:
          </p>
          <p style={{ fontSize: "14px", fontWeight: "600", color: "#0066CC", marginTop: "8px" }}>
            {email}
          </p>
        </div>

        {/* OTP Expiration Timer */}
        <div style={{
          ...styles.timerBox,
          borderColor: isOtpExpiringSoon ? "#F57C00" : "#E0E0E0",
          backgroundColor: isOtpExpiringSoon ? "rgba(245, 124, 0, 0.05)" : "rgba(0, 102, 204, 0.05)"
        }}>
          <span style={{ fontSize: "12px", color: "#666666" }}>OTP expires in:</span>
          <span style={{
            fontSize: "16px",
            fontWeight: "700",
            color: isOtpExpiringSoon ? "#F57C00" : "#0066CC",
            marginLeft: "6px"
          }}>
            {formatTime(otpExpirationTimer)}
          </span>
        </div>

        {/* Warning when OTP expiring soon */}
        {isOtpExpiringSoon && !isOtpExpired && (
          <div style={{ 
            display: "block", 
            marginBottom: "16px", 
            color: "#F57C00", 
            fontSize: "13px",
            padding: "10px",
            backgroundColor: "rgba(245, 124, 0, 0.1)",
            borderRadius: "6px",
            textAlign: "center",
            border: "1px solid rgba(245, 124, 0, 0.2)"
          }}>
            ⚠️ OTP expires soon. Please enter it quickly.
          </div>
        )}

        {error && (
          <div className="auth-error-msg" style={{ display: "block", marginBottom: "16px" }}>
            {error}
          </div>
        )}

        {resendMessage && (
          <div style={{ 
            display: "block", 
            marginBottom: "16px", 
            color: "#00B4A6", 
            fontSize: "13px",
            padding: "10px",
            backgroundColor: "rgba(0, 180, 166, 0.1)",
            borderRadius: "6px",
            textAlign: "center"
          }}>
            {resendMessage}
          </div>
        )}

        <div style={styles.otpBox}>
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputsRef.current[index] = el)}
              value={digit}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className="auth-input"
              style={styles.otpInput}
              maxLength={1}
              disabled={loading || isOtpExpired}
            />
          ))}
        </div>

        <button
          onClick={handleSubmit}
          className="auth-submit-btn"
          disabled={loading || isOtpExpired}
          style={{ marginTop: "8px", opacity: isOtpExpired ? 0.5 : 1 }}
        >
          {loading ? "Verifying..." : isOtpExpired ? "OTP Expired" : "Verify OTP"}
        </button>

        {/* Resend OTP Section */}
        <div style={styles.resendContainer}>
          <p style={styles.resendText}>Didn't receive the code?</p>
          <button
            type="button"
            onClick={handleResend}
            disabled={resendLoading || resendTimer > 0 || isOtpExpired}
            style={{
              ...styles.resendBtn,
              opacity: resendTimer > 0 || resendLoading || isOtpExpired ? 0.5 : 1,
              cursor: resendTimer > 0 || resendLoading || isOtpExpired ? "not-allowed" : "pointer"
            }}
          >
            {resendLoading 
              ? "Sending..." 
              : resendTimer > 0 
              ? `Resend OTP in ${resendTimer}s`
              : "Resend OTP"}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="auth-overlay">
      <div className="auth-modal">
        <button className="auth-close-btn" onClick={onClose}>
          \u2715
        </button>

        <div className="auth-header">
          <h2 className="auth-title">Verify OTP</h2>
          <p className="auth-subtitle">
            Enter the 6-digit code sent to:
          </p>
          <p style={{ fontSize: "14px", fontWeight: "600", color: "#0066CC", marginTop: "8px" }}>
            {email}
          </p>
        </div>

        {error && (
          <div className="auth-error-msg" style={{ display: "block", marginBottom: "16px" }}>
            {error}
          </div>
        )}

        {resendMessage && (
          <div style={{ 
            display: "block", 
            marginBottom: "16px", 
            color: "#00B4A6", 
            fontSize: "13px",
            padding: "10px",
            backgroundColor: "rgba(0, 180, 166, 0.1)",
            borderRadius: "6px",
            textAlign: "center"
          }}>
            {resendMessage}
          </div>
        )}

        <div style={styles.otpBox}>
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputsRef.current[index] = el)}
              value={digit}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className="auth-input"
              style={styles.otpInput}
              maxLength={1}
              disabled={loading}
            />
          ))}
        </div>

        <button
          onClick={handleSubmit}
          className="auth-submit-btn"
          disabled={loading}
          style={{ marginTop: "8px" }}
        >
          {loading ? "Verifying..." : "Verify OTP"}
        </button>

        {/* Resend OTP Section */}
        <div style={styles.resendContainer}>
          <p style={styles.resendText}>Didn't receive the code?</p>
          <button
            type="button"
            onClick={handleResend}
            disabled={resendLoading || resendTimer > 0}
            style={{
              ...styles.resendBtn,
              opacity: resendTimer > 0 || resendLoading ? 0.5 : 1,
              cursor: resendTimer > 0 || resendLoading ? "not-allowed" : "pointer"
            }}
          >
            {resendLoading 
              ? "Sending..." 
              : resendTimer > 0 
              ? `Resend OTP in ${resendTimer}s`
              : "Resend OTP"}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  timerBox: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "10px",
    marginBottom: "16px",
    borderRadius: "6px",
    border: "1px solid #E0E0E0",
    backgroundColor: "rgba(0, 102, 204, 0.05)",
    transition: "all 0.3s ease"
  },
  otpBox: {
    display: "flex",
    justifyContent: "center",
    gap: "8px",
    marginBottom: "20px",
    marginTop: "16px",
  },
  otpInput: {
    width: "45px",
    height: "45px",
    textAlign: "center",
    fontSize: "18px",
    fontWeight: "600",
    padding: "0",
  },
  resendContainer: {
    marginTop: "20px",
    paddingTop: "16px",
    borderTop: "1px solid #E0E0E0",
    textAlign: "center",
  },
  resendText: {
    fontSize: "13px",
    color: "#666666",
    margin: "0 0 8px 0",
  },
  resendBtn: {
    background: "none",
    border: "none",
    color: "#0066CC",
    fontSize: "13px",
    fontWeight: "700",
    cursor: "pointer",
    textDecoration: "underline",
    padding: "0",
    transition: "color 0.2s ease",
  },
};