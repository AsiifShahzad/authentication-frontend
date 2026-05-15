import { useState, useRef, useEffect } from "react";
import { authTheme } from "../../styles/authTheme";
import "../../styles/AuthModal.css";
import {
  verifyEmailOtp,
  resendOtp,
} from "../../services/authApi";

export default function VerifyOtp({
  email,
  onClose,
  onSuccess,
}) {

  const [otp, setOtp] = useState([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);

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

//HANDLE OTP INPUT CHANGE

  const handleChange = (value, index) => {

    // allow only numbers
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];

    newOtp[index] = value;

    setOtp(newOtp);

    // auto move next
    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

// HANDLE BACKSPACE

  const handleKeyDown = (e, index) => {

    if (
      e.key === "Backspace" &&
      !otp[index] &&
      index > 0
    ) {
      inputsRef.current[index - 1]?.focus();
    }
  };

//VERIFY OTP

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

      const response = await verifyEmailOtp({
        email,
        otp: finalOtp,
      });

      console.log("OTP VERIFIED:", response);

      // callback after success (no alert here)
      if (onSuccess) {
        onSuccess(response);
      }

    } catch (error) {

      console.error(error);

      setError(
        error.response?.data?.message ||
        "OTP verification failed"
      );

    } finally {

      setLoading(false);
    }
  };

//RESEND OTP

  const handleResend = async () => {

    setError("");
    setResendMessage("");

    try {

      setResendLoading(true);

      const response = await resendOtp(email);

      console.log("OTP RESENT:", response);

      setResendMessage("OTP sent successfully to your email!");
      setResendTimer(60); // 60 second countdown
      setOtpExpirationTimer(900); // Reset OTP expiration to 15 minutes
      setOtp(["", "", "", "", "", ""]); // Clear OTP inputs
      inputsRef.current[0]?.focus(); // Focus first input

    } catch (error) {

      console.error(error);

      setError(
        error.response?.data?.message ||
        "Failed to resend OTP"
      );

    } finally {

      setResendLoading(false);
    }
  };

  return (
    <div style={styles.overlay}>

      <div style={styles.card}>

        {/* CLOSE BUTTON */}
        <button
          style={styles.closeBtn}
          onClick={onClose}
        >
          ✕
        </button>

        {/* TITLE */}
        <h2 style={styles.title}>
          Verify OTP
        </h2>

        {/* SUBTITLE */}
        <p style={styles.subtitle}>
          Enter the 6-digit code sent to:
        </p>

        <p style={styles.emailText}>
          {email}
        </p>

        {/* OTP Expiration Timer */}
        <div style={{
          ...styles.timerBox,
          borderColor: isOtpExpiringSoon ? authTheme.colors.warning : authTheme.colors.border,
          backgroundColor: isOtpExpiringSoon ? "rgba(245, 124, 0, 0.05)" : "rgba(0, 102, 204, 0.05)"
        }}>
          <span style={{ fontSize: "12px", color: authTheme.colors.textSecondary }}>OTP expires in:</span>
          <span style={{
            fontSize: "16px",
            fontWeight: "700",
            color: isOtpExpiringSoon ? authTheme.colors.warning : authTheme.colors.primary,
            marginLeft: "6px"
          }}>
            {formatTime(otpExpirationTimer)}
          </span>
        </div>

        {/* Warning when OTP expiring soon */}
        {isOtpExpiringSoon && !isOtpExpired && (
          <p style={{
            ...styles.warningMsg,
            color: authTheme.colors.warning,
            backgroundColor: "rgba(245, 124, 0, 0.1)",
            borderColor: "rgba(245, 124, 0, 0.2)"
          }}>
            ⚠️ OTP expires soon. Please enter it quickly.
          </p>
        )}

        {error && (
          <p style={{...styles.errorMsg, color: authTheme.colors.error}}>
            {error}
          </p>
        )}

        {resendMessage && (
          <p style={{...styles.successMsg, color: authTheme.colors.success}}>
            {resendMessage}
          </p>
        )}

        {/* OTP INPUTS */}
        <div style={styles.otpBox}>

          {otp.map((digit, index) => (

            <input
              key={index}
              ref={(el) =>
                (inputsRef.current[index] = el)
              }
              value={digit}
              onChange={(e) =>
                handleChange(
                  e.target.value,
                  index
                )
              }
              onKeyDown={(e) =>
                handleKeyDown(e, index)
              }
              style={styles.input}
              maxLength={1}
              disabled={loading || isOtpExpired}
            />
          ))}
        </div>

        {/* VERIFY BUTTON */}
        <button
          onClick={handleSubmit}
          style={{...styles.verifyBtn, opacity: isOtpExpired ? 0.5 : 1}}
          disabled={loading || isOtpExpired}
        >
          {loading
            ? "Verifying..."
            : isOtpExpired ? "OTP Expired"
            : "Verify OTP"}
        </button>

        {/* RESEND */}
        <p style={styles.resendText}>

          Didn’t receive code?

          <button
            type="button"
            onClick={handleResend}
            style={{
              ...styles.resendBtn,
              opacity: resendTimer > 0 || resendLoading || isOtpExpired ? 0.5 : 1,
              cursor: resendTimer > 0 || resendLoading || isOtpExpired ? "not-allowed" : "pointer"
            }}
            disabled={resendLoading || resendTimer > 0 || isOtpExpired}
          >
            {resendLoading 
              ? "Sending..." 
              : resendTimer > 0 
              ? `Resend in ${resendTimer}s`
              : "Resend OTP"}
          </button>
        </p>

      </div>
    </div>
  );
}

//STYLES

const styles = {

  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.6)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },

  card: {
    background: authTheme.colors.white,
    padding: "25px",
    borderRadius: authTheme.radius.lg,
    width: "360px",
    textAlign: "center",
    position: "relative",
    boxShadow: authTheme.shadow,
  },

  closeBtn: {
    position: "absolute",
    top: "10px",
    right: "10px",
    border: "none",
    background: "transparent",
    fontSize: "18px",
    cursor: "pointer",
  },

  title: {
    marginBottom: "5px",
    color: authTheme.colors.primary,
  },

  subtitle: {
    fontSize: "13px",
    color: "#6b7280",
    marginBottom: "5px",
  },

  emailText: {
    fontSize: "14px",
    fontWeight: "bold",
    marginBottom: "20px",
    color: authTheme.colors.primary,
  },

  timerBox: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "10px",
    marginBottom: "16px",
    borderRadius: authTheme.radius.sm,
    border: "1px solid",
    backgroundColor: "rgba(0, 102, 204, 0.05)",
    transition: "all 0.3s ease"
  },

  errorMsg: {
    fontSize: "13px",
    marginBottom: "16px",
    padding: "10px",
    backgroundColor: "rgba(211, 47, 47, 0.1)",
    borderRadius: authTheme.radius.sm,
    border: "1px solid rgba(211, 47, 47, 0.2)"
  },

  successMsg: {
    fontSize: "13px",
    marginBottom: "16px",
    padding: "10px",
    backgroundColor: "rgba(0, 180, 166, 0.1)",
    borderRadius: authTheme.radius.sm,
    border: "1px solid rgba(0, 180, 166, 0.2)"
  },

  warningMsg: {
    fontSize: "13px",
    marginBottom: "16px",
    padding: "10px",
    backgroundColor: "rgba(245, 124, 0, 0.1)",
    borderRadius: authTheme.radius.sm,
    border: "1px solid rgba(245, 124, 0, 0.2)"
  },

  otpBox: {
    display: "flex",
    justifyContent: "space-between",
    gap: "8px",
    marginBottom: "20px",
  },

  input: {
    width: "45px",
    height: "45px",
    textAlign: "center",
    fontSize: "18px",
    border: `1px solid ${authTheme.colors.border}`,
    borderRadius: authTheme.radius.sm,
    outline: "none",
  },

  verifyBtn: {
    width: "100%",
    padding: "10px",
    background: authTheme.colors.primary,
    color: authTheme.colors.white,
    border: "none",
    borderRadius: authTheme.radius.md,
    cursor: "pointer",
  },

  resendText: {
    marginTop: "15px",
    fontSize: "13px",
    color: authTheme.colors.text,
  },

  resendBtn: {
    marginLeft: "5px",
    border: "none",
    background: "none",
    color: authTheme.colors.secondary,
    cursor: "pointer",
    fontWeight: "bold",
  },
};