/**
 * OtpPanel.jsx  (internal shared component)
 *
 * Renders the OTP entry UI used by both VerifyOtp and VerifyResetOtp.
 * Not exported as a route-level component — just a shared panel.
 */

import { useRef, useEffect, useState } from "react";
import { Modal, Input, Button, Typography, Alert, Tag } from "antd";
import {
  SafetyCertificateOutlined,
  ClockCircleOutlined,
  WarningOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

export default function OtpPanel({
  title,
  subtitle,
  email,
  onClose,
  onVerify,      // async (otp: string) => void — throws on error
  onResend,      // async () => void — throws on error
}) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const [expiryTimer, setExpiryTimer] = useState(900); // 15 min
  const inputsRef = useRef([]);

  /* ---------- timers ---------- */
  useEffect(() => {
    if (expiryTimer <= 0) {
      setError("OTP has expired. Please request a new one.");
      return;
    }
    const t = setTimeout(() => setExpiryTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [expiryTimer]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  const formatTime = (s) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const isExpired = expiryTimer === 0;
  const isExpiringSoon = expiryTimer > 0 && expiryTimer <= 60;

  /* ---------- input handlers ---------- */
  const handleChange = (val, index) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp];
    next[index] = val;
    setOtp(next);
    if (val && index < 5) inputsRef.current[index + 1]?.focus();
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  /* ---------- verify ---------- */
  const handleSubmit = async () => {
    if (isExpired) { setError("OTP expired. Request a new one."); return; }
    const finalOtp = otp.join("");
    if (finalOtp.length < 6) { setError("Please enter all 6 digits"); return; }
    try {
      setLoading(true);
      setError("");
      await onVerify(finalOtp);
    } catch (err) {
      setError(err.response?.data?.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- resend ---------- */
  const handleResend = async () => {
    setError("");
    setSuccessMsg("");
    try {
      setResendLoading(true);
      await onResend();
      setSuccessMsg("New OTP sent to your email!");
      setResendTimer(60);
      setExpiryTimer(900);
      setOtp(["", "", "", "", "", ""]);
      inputsRef.current[0]?.focus();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend OTP");
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <Modal
      open
      onCancel={onClose}
      footer={null}
      centered
      width={420}
      styles={{ body: { padding: "8px 0 0" } }}
    >
      {/* Header */}
      <div className="text-center mb-5">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-50 mb-4">
          <SafetyCertificateOutlined className="text-2xl text-primary" />
        </div>
        <Title level={3} className="!mb-1 !text-text-main">
          {title}
        </Title>
        <Text type="secondary" className="!text-sm block">
          {subtitle}
        </Text>
        <Text strong className="text-primary text-sm block mt-1">
          {email}
        </Text>
      </div>

      {/* Expiry timer */}
      <div
        className={[
          "flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border mb-4 transition-all",
          isExpiringSoon
            ? "border-warning bg-orange-50"
            : "border-border bg-blue-50",
        ].join(" ")}
      >
        <ClockCircleOutlined
          className={isExpiringSoon ? "text-warning" : "text-primary"}
        />
        <Text className="!text-xs !text-text-muted">OTP expires in:</Text>
        <Text
          strong
          className={`!text-base ${isExpiringSoon ? "!text-warning" : "!text-primary"}`}
        >
          {formatTime(expiryTimer)}
        </Text>
      </div>

      {/* Alerts */}
      {isExpiringSoon && !isExpired && (
        <Alert
          type="warning"
          icon={<WarningOutlined />}
          message="OTP expires soon — enter it quickly!"
          showIcon
          className="mb-4 !rounded-lg"
        />
      )}
      {error && (
        <Alert type="error" message={error} showIcon className="mb-4 !rounded-lg" />
      )}
      {successMsg && (
        <Alert type="success" message={successMsg} showIcon className="mb-4 !rounded-lg" />
      )}

      {/* OTP inputs */}
      <div className="flex justify-center gap-2.5 mb-6">
        {otp.map((digit, index) => (
          <Input
            key={index}
            ref={(el) => (inputsRef.current[index] = el?.input ?? el)}
            value={digit}
            onChange={(e) => handleChange(e.target.value, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            maxLength={1}
            inputMode="numeric"
            disabled={loading || isExpired}
            status={error ? "error" : ""}
            className={[
              "!w-11 !h-12 !text-center !text-xl !font-bold !rounded-lg !p-0",
              digit ? "!border-primary !bg-blue-50" : "",
            ].join(" ")}
          />
        ))}
      </div>

      {/* Verify button */}
      <Button
        type="primary"
        block
        size="large"
        loading={loading}
        disabled={isExpired}
        onClick={handleSubmit}
        className="!rounded-lg !font-semibold !h-11"
      >
        {isExpired ? "OTP Expired" : "Verify OTP"}
      </Button>

      {/* Resend section */}
      <div className="mt-5 pt-4 border-t border-border text-center">
        <Text type="secondary" className="!text-sm block mb-2">
          Didn't receive the code?
        </Text>
        <Button
          type="link"
          loading={resendLoading}
          disabled={resendLoading || resendTimer > 0 || isExpired}
          onClick={handleResend}
          className="!font-bold !text-sm !p-0"
        >
          {resendTimer > 0
            ? `Resend in ${resendTimer}s`
            : "Resend OTP"}
        </Button>
      </div>
    </Modal>
  );
}