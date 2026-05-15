
import OtpPanel from "./OtpPanel";
import { verifyEmailOtp, resendOtp } from "../../services/authApi";

export default function VerifyOtp({ email, onClose, onSuccess }) {
  const handleVerify = async (otp) => {
    const response = await verifyEmailOtp({ email, otp });
    console.log("OTP verified:", response);
    if (onSuccess) onSuccess(response);
  };

  const handleResend = async () => {
    const response = await resendOtp(email);
    console.log("OTP resent:", response);
  };

  return (
    <OtpPanel
      title="Verify Your Email"
      subtitle="Enter the 6-digit code sent to:"
      email={email}
      onClose={onClose}
      onVerify={handleVerify}
      onResend={handleResend}
    />
  );
}