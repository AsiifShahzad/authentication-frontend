import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import OtpPanel from "./OtpPanel";
import { verifyResetOtp, resendOtp } from "../../services/authApi";
import { useNotifications } from "../../store/notificationStore";

export default function VerifyResetOtp({ email, onClose, onNext }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { showError } = useNotifications();
  
  const routeEmail = location.state?.email;
  const activeEmail = email || routeEmail;
  const normalizedEmail = activeEmail?.trim().toLowerCase();

  useEffect(() => {
    if (!normalizedEmail) {
      navigate("/auth/forgot-password", { replace: true });
    }
  }, [normalizedEmail, navigate]);

  if (!normalizedEmail) return null;

  const handleVerify = async (otp) => {
    try {
      await verifyResetOtp({ email: normalizedEmail, otp });
      if (onNext) {
        onNext({ email: normalizedEmail, otp });
      } else {
        navigate("/auth/reset-password", { state: { email: normalizedEmail, otp } });
      }
    } catch (err) {
      showError(err.response?.data?.message || "OTP verification failed");
      throw err;
    }
  };

  const handleResend = async () => {
    try {
      await resendOtp(normalizedEmail);
    } catch (err) {
      showError(err.response?.data?.message || "Failed to resend OTP");
      throw err;
    }
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      navigate("/auth/forgot-password");
    }
  };

  return (
    <OtpPanel
      title="Verify OTP"
      subtitle="Enter the 6-digit code sent to:"
      email={normalizedEmail}
      onClose={handleClose}
      onVerify={handleVerify}
      onResend={handleResend}
      isModal={false}
    />
  );
}