import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import OtpPanel from "./OtpPanel";
import { verifyEmailOtp, resendOtp } from "../../services/authApi";
import { useNotifications } from "../../store/notificationStore";
import { authActions } from "../../store/authStore";
import { getDashboardBasePath, normalizeRole } from "../../utils/routeHelpers";
import { getAuthFlowRole, setAuthFlowContext } from "../../utils/authFlowState";

export default function VerifyOtp({ email, onVerified, onBack, onResendOtp, isResending }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useNotifications();
  
  const routeEmail = location.state?.email;
  const fromSignup = location.state?.fromSignup;
  const routeRole = normalizeRole(location.state?.role || getAuthFlowRole());

  const activeEmail = email || routeEmail;
  const normalizedEmail = activeEmail?.trim().toLowerCase();

  useEffect(() => {
    if (!normalizedEmail) {
      navigate("/auth/login", { replace: true });
    }
  }, [normalizedEmail, navigate]);

  useEffect(() => {
    if (normalizedEmail) {
      setAuthFlowContext({ email: normalizedEmail, role: routeRole });
    }
  }, [normalizedEmail, routeRole]);

  if (!normalizedEmail) return null;

  const handleVerify = async (otp) => {
    try {
      const response = await verifyEmailOtp({
        email: normalizedEmail,
        role: routeRole,
        otp,
      });
      const data = response?.data ?? response;

      if (onVerified) {
        onVerified(response);
        return;
      }

      if (fromSignup) {
        showSuccess("Email verified successfully! Please sign in.");
        navigate("/auth/login", { state: { email: normalizedEmail, role: routeRole } });
      } else {
        if (data?.user && data?.token) {
          authActions.setUser(data.user, data.token);
          showSuccess("Email verified and logged in successfully!");
          navigate(getDashboardBasePath(data.user.role || routeRole));
        } else {
          showSuccess("Email verified! Please sign in.");
          navigate("/auth/login", { state: { email: normalizedEmail, role: routeRole } });
        }
      }
    } catch (err) {
      showError(err.response?.data?.message || "OTP verification failed");
      throw err;
    }
  };

  const handleResend = async () => {
    try {
      if (onResendOtp) {
        await onResendOtp();
      } else {
        await resendOtp({ email: normalizedEmail, role: routeRole });
      }
    } catch (err) {
      showError(err.response?.data?.message || "Failed to resend OTP");
      throw err;
    }
  };

  return (
    <OtpPanel
      title="Verify Your Email"
      subtitle="Enter the 6-digit code sent to:"
      email={normalizedEmail}
      onVerify={handleVerify}
      onResend={handleResend}
      isModal={false}
    />
  );
}