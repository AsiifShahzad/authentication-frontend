import OtpPanel from "./OtpPanel";
import { verifyEmailOtp, resendOtp } from "../../services/authApi";
import { useNotificationStore } from "../../store/notificationStore";

export default function VerifyOtp({ email, onSuccess }) {
  const { showError } = useNotificationStore();

  const handleVerify = async (otp) => {
    try {
      const response = await verifyEmailOtp({ email, otp });
      console.log("OTP verified:", response);
      if (onSuccess) onSuccess(response);
    } catch (err) {
      showError(err.response?.data?.message || "OTP verification failed");
      throw err; // Re-throw to let OtpPanel handle the error display
    }
  };

  const handleResend = async () => {
    try {
      const response = await resendOtp(email);
      console.log("OTP resent:", response);
    } catch (err) {
      showError(err.response?.data?.message || "Failed to resend OTP");
      throw err;
    }
  };

  return (
    <OtpPanel
      title="Verify Your Email"
      subtitle="Enter the 6-digit code sent to:"
      email={email}
      onVerify={handleVerify}
      onResend={handleResend}
    />
  );
}