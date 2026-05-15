import { useState, useRef } from "react";
import { authTheme } from "../../styles/authTheme";

import {
  verifyEmailOtp,
  resendOtp,
} from "../services/authApi";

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

  const inputsRef = useRef([]);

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

    const finalOtp = otp.join("");

    if (finalOtp.length < 6) {
      alert("Please enter complete OTP");
      return;
    }

    try {

      setLoading(true);

      const response = await verifyEmailOtp({
        email,
        otp: finalOtp,
      });

      console.log("OTP VERIFIED:", response);

      alert("Email verified successfully");

      // callback after success
      if (onSuccess) {
        onSuccess(response);
      }

    } catch (error) {

      console.error(error);

      alert(
        error.response?.data?.message ||
        "OTP verification failed"
      );

    } finally {

      setLoading(false);
    }
  };

//RESEND OTP

  const handleResend = async () => {

    try {

      setLoading(true);

      const response = await resendOtp(email);

      console.log("OTP RESENT:", response);

      alert("OTP resent successfully");

    } catch (error) {

      console.error(error);

      alert(
        error.response?.data?.message ||
        "Failed to resend OTP"
      );

    } finally {

      setLoading(false);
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
            />
          ))}
        </div>

        {/* VERIFY BUTTON */}
        <button
          onClick={handleSubmit}
          style={styles.verifyBtn}
          disabled={loading}
        >
          {loading
            ? "Verifying..."
            : "Verify OTP"}
        </button>

        {/* RESEND */}
        <p style={styles.resendText}>

          Didn’t receive code?

          <button
            onClick={handleResend}
            style={styles.resendBtn}
            disabled={loading}
          >
            Resend OTP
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