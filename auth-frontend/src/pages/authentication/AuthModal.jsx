import { useState, useEffect, useRef } from "react";
import { Form } from "antd";
import { Modal, Input, Button, Typography, Alert, Divider, Space } from "antd";
import { UserOutlined, MailOutlined, LockOutlined, WarningOutlined } from "@ant-design/icons";
import ForgotPassword from "./ForgotPassword";
import VerifyResetOtp from "./VerifyResetOtp";
import ResetPassword from "./ResetPassword";
import VerifyOtp from "./VerifyOtp";
import { signupUser, loginUser, resendOtp } from "../../services/authApi";
import { useAuthStore } from "../../store/authStore";
import { useNotificationStore } from "../../store/notificationStore";

const { Title, Text, Link } = Typography;

export default function AuthModal() {
  const [form] = Form.useForm();
  const isMountedRef = useRef(true);

  // Local form workflow state
  const [mode, setMode] = useState("signup");
  const [currentStep, setCurrentStep] = useState("initial");
  const [email, setEmail] = useState("");
  const [otpEmail, setOtpEmail] = useState("");
  const [forgotPasswordData, setForgotPasswordData] = useState(null);
  const [unverifiedEmail, setUnverifiedEmail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isResendingOtp, setIsResendingOtp] = useState(false);
  const [showOtpVerification, setShowOtpVerification] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const { isAuthenticated, setUser } = useAuthStore();
  const { message, showMessage, clearMessage, showSuccess, showError } = useNotificationStore();

  // Cleanup on unmount - prevent memory leaks
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Helper function to reset auth flow state
  const resetAuthFlow = () => {
    if (isMountedRef.current) {
      setMode("signup");
      setCurrentStep("initial");
      setEmail("");
      setOtpEmail("");
      setForgotPasswordData(null);
      setUnverifiedEmail(null);
      setLoading(false);
      setIsResendingOtp(false);
      setShowOtpVerification(false);
      setShowForgotPassword(false);
    }
  };


  // Handle username - remove numbers in real-time
  const handleUsernameChange = (e) => {
    const value = e.target.value;
    const filteredValue = value.replace(/[0-9]/g, ""); // Remove all digits
    e.target.value = filteredValue;
    form.setFieldValue("username", filteredValue);
  };

  // ============= SIGNUP & LOGIN FLOW =============
  const handleSubmit = async (values) => {
    clearMessage();
    try {
      setLoading(true);
      if (mode === "signup") {
        const response = await signupUser(values);
        if (isMountedRef.current) {
          setShowOtpVerification(true);
          setOtpEmail(values.email);
          showSuccess("OTP sent to your email");
        }
      } else {
        const response = await loginUser(values);
        if (isMountedRef.current) {
          setUser(response.user, response.token);
          showSuccess("Login successful");
        }
      }
    } catch (error) {
      if (isMountedRef.current) {
        const errorMessage = error.response?.data?.message || "Something went wrong";
        const isUnverified =
          errorMessage.toLowerCase().includes("not verified") ||
          errorMessage.toLowerCase().includes("verify");

        if (isUnverified && mode === "login") {
          setUnverifiedEmail(values.email);
        } else {
          showError(errorMessage);
        }
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  // ============= MODE TOGGLE =============
  const handleToggleMode = () => {
    setMode((prevMode) => (prevMode === "signup" ? "login" : "signup"));
    form.resetFields();
    clearMessage();
  };

  // ============= FORGOT PASSWORD FLOW =============
  const handleForgotPasswordNext = (data) => {
    setForgotPasswordData(data);
    setCurrentStep("verifyOtp");
  };

  const handleVerifyOtpNext = (data) => {
    setForgotPasswordData(data);
    setCurrentStep("resetPassword");
  };

  const handleResetPasswordSuccess = () => {
    showSuccess("Password reset successfully");
    const timer = setTimeout(() => {
      if (isMountedRef.current) {
        setShowForgotPassword(false);
        setCurrentStep("initial");
        setForgotPasswordData(null);
        setMode("login");
      }
    }, 1200);
  };

  // ============= RESEND VERIFICATION =============
  const handleResendVerificationEmail = async () => {
    try {
      setIsResendingOtp(true);
      await resendOtp(unverifiedEmail);
      if (isMountedRef.current) {
        showSuccess("Verification code sent!");
        const timer = setTimeout(() => {
          if (isMountedRef.current) {
            setShowOtpVerification(true);
            setOtpEmail(unverifiedEmail);
            setUnverifiedEmail(null);
          }
        }, 1200);
      }
    } catch (error) {
      if (isMountedRef.current) {
        showError(error.response?.data?.message || "Failed to resend code");
      }
    } finally {
      if (isMountedRef.current) {
        setIsResendingOtp(false);
      }
    }
  };

  // ============= RENDER CONDITIONAL FLOWS =============

  // Forgot password initial step
  if (showForgotPassword && currentStep === "initial") {
    return (
      <ForgotPassword
        onClose={() => {
          setShowForgotPassword(false);
          setCurrentStep("initial");
          setForgotPasswordData(null);
        }}
        onNext={handleForgotPasswordNext}
      />
    );
  }

  // Forgot password OTP verification step
  if (showForgotPassword && currentStep === "verifyOtp") {
    return (
      <VerifyResetOtp
        email={forgotPasswordData.email}
        onClose={() => {
          setShowForgotPassword(false);
          setCurrentStep("initial");
          setForgotPasswordData(null);
        }}
        onNext={handleVerifyOtpNext}
      />
    );
  }

  // Forgot password reset step
  if (showForgotPassword && currentStep === "resetPassword") {
    return (
      <ResetPassword
        email={forgotPasswordData.email}
        otp={forgotPasswordData.otp}
        onClose={() => {
          setShowForgotPassword(false);
          setCurrentStep("initial");
          setForgotPasswordData(null);
        }}
        onSuccess={handleResetPasswordSuccess}
      />
    );
  }

  // Email OTP verification
  if (showOtpVerification) {
    return (
      <VerifyOtp
        email={otpEmail}
        onSuccess={() => {
          showSuccess("Email verified successfully");
          setTimeout(() => {
            form.resetFields();
            setMode("login");
            setOtpEmail("");
            setShowOtpVerification(false);
          }, 1200);
        }}
      />
    );
  }

  // ============= MAIN AUTH MODAL =============
  return (
    <Modal
      open={!isAuthenticated}
      onCancel={() => {
        // Modal can be closed by clicking X, but user must authenticate to proceed
        // You can add a confirm dialog here if needed
      }}
      footer={null}
      centered
      width={480}
      styles={{ body: { padding: "8px 0 0" } }}
      closable
      maskClosable={false}
    >
      {/* Global message */}
      {message.text && (
        <Alert
          type={message.type || "info"}
          message={message.text}
          showIcon
          className="mb-5 !rounded-lg"
          closable
        />
      )}
      {/* Unverified email banner */}
      {unverifiedEmail && (
        <div className="p-5 rounded-xl bg-orange-50 border border-orange-200 mb-2">
          <Space direction="vertical" className="w-full">
            <Space>
              <WarningOutlined className="text-warning text-lg" />
              <Text strong className="!text-warning">
                Email Not Verified
              </Text>
            </Space>
            <Text className="!text-sm !text-text-muted">
              Your account email{" "}
              <Text strong>{unverifiedEmail}</Text>{" "}
              has not been verified yet.
            </Text>
            <Button
              type="primary"
              loading={isResendingOtp}
              onClick={handleResendVerificationEmail}
              className="!rounded-lg !mt-1"
            >
              Resend Verification Code
            </Button>
          </Space>
        </div>
      )}

      {!unverifiedEmail && (
        <>
          {/* Header */}
          <div className="text-center mb-6">
            <Title level={3} className="!mb-1 !text-text-main">
              {mode === "signup" ? "Create Account" : "Welcome Back"}
            </Title>
            <Text type="secondary" className="!text-sm">
              {mode === "signup"
                ? "Join millions learning online"
                : "Sign in to your account"}
            </Text>
          </div>

          {/* Form */}
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            size="large"
            requiredMark={false}
          >
            {/* Username (signup only) */}
            {mode === "signup" && (
              <Form.Item
                name="username"
                label={<Text strong className="!text-[13px]">Full Name</Text>}
                rules={[
                  { required: true, message: "Username is required" },
                  {
                    pattern: /^[a-zA-Z\s]*$/,
                    message: "Username can only contain letters and spaces",
                  },
                ]}
              >
                <Input
                  prefix={<UserOutlined className="text-text-muted" />}
                  placeholder="Enter your full name"
                  className="!rounded-lg"
                  onChange={handleUsernameChange}
                />
              </Form.Item>
            )}

            {/* Email */}
            <Form.Item
              name="email"
              label={<Text strong className="!text-[13px]">Email Address</Text>}
              rules={[
                { required: true, message: "Email is required" },
                { type: "email", message: "Please enter a valid email" },
              ]}
            >
              <Input
                prefix={<MailOutlined className="text-text-muted" />}
                placeholder="Enter your email"
                className="!rounded-lg"
              />
            </Form.Item>

            {/* Password */}
            <Form.Item
              name="password"
              label={<Text strong className="!text-[13px]">Password</Text>}
              rules={[
                { required: true, message: "Password is required" },
                { min: 8, message: "Password must be at least 8 characters" },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined className="text-text-muted" />}
                placeholder="Enter your password"
                className="!rounded-lg"
              />
            </Form.Item>

            {/* Forgot password link (login mode) */}
            {mode === "login" && (
              <div className="text-right -mt-3 mb-4">
                <Button
                  type="link"
                  onClick={() => {
                    setForgotPasswordData(null);
                    setCurrentStep("initial");
                    setShowForgotPassword(true);
                  }}
                  className="!p-0 !text-sm !font-semibold"
                >
                  Forgot Password?
                </Button>
              </div>
            )}

            {/* Submit */}
            <Form.Item className="!mb-0">
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                size="large"
                className="!rounded-lg !font-semibold !h-11"
              >
                {mode === "signup" ? "Create Account" : "Sign In"}
              </Button>
            </Form.Item>
          </Form>

          {/* Switch mode */}
          <Divider className="!my-5" />
          <div className="text-center mb-4">
            <Text type="secondary" className="!text-sm">
              {mode === "signup"
                ? "Already have an account? "
                : "Don't have an account? "}
            </Text>
            <Button
              type="link"
              onClick={handleToggleMode}
              className="!p-0 !font-bold !text-sm"
            >
              {mode === "signup" ? "Sign In" : "Create Account"}
            </Button>
          </div>

          {/* Footer */}
          <div className="flex justify-center items-center gap-2 text-xs text-text-light">
            <Link href="#privacy" className="!text-xs">
              Privacy Policy
            </Link>
            <span className="text-border">•</span>
            <Link href="#terms" className="!text-xs">
              Terms of Service
            </Link>
          </div>
        </>
      )}
    </Modal>
  );
}