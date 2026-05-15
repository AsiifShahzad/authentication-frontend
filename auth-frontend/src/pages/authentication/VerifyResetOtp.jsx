import OtpPanel from "./OtpPanel";
import { verifyResetOtp, resendOtp } from "../../services/authApi";

export default function VerifyResetOtp({ email, onClose, onNext }) {
  const handleVerify = async (otp) => {
    const response = await verifyResetOtp({ email, otp });
    console.log("Reset OTP verified:", response);
    onNext({ email, otp });
  };

  const handleResend = async () => {
    const response = await resendOtp(email);
    console.log("OTP resent:", response);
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