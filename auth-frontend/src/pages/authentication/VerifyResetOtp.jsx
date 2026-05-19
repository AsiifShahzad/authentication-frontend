import OtpPanel from "./OtpPanel";
import { verifyResetOtp, resendOtp } from "../../services/authApi";
import { useNotificationStore } from "../../store/notificationStore";

export default function VerifyResetOtp({ email, onClose, onNext }) {
  const { showError } = useNotificationStore();

  const handleVerify = async (otp) => {
    try {
      const response = await verifyResetOtp({ email, otp });
      console.log("Reset OTP verified:", response);
      onNext({ email, otp });
    } catch (err) {
      showError(err.response?.data?.message || "OTP verification failed");
      throw err;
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
      title="Verify OTP"
      subtitle="Enter the 6-digit code sent to:"
      email={email}
      onClose={onClose}
      onVerify={handleVerify}
      onResend={handleResend}
    />
  );
}