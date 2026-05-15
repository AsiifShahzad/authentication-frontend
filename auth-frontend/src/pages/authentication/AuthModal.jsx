/**
 * AuthModal.jsx
 * Ant Design + Tailwind — no vanilla CSS imports.
 * Replaces AuthModal.css entirely.
 */

import { useState } from "react";
import {
  Modal,
  Form,
  Input,
  Button,
  Typography,
  Alert,
  Divider,
  Space,
} from "antd";
import {
  UserOutlined,
  MailOutlined,
  LockOutlined,
  WarningOutlined,
} from "@ant-design/icons";

import ForgotPassword from "./ForgotPassword";
import VerifyResetOtp from "./VerifyResetOtp";
import ResetPassword from "./ResetPassword";
import VerifyOtp from "./VerifyOtp";

import { signupUser, loginUser, resendOtp } from "../../services/authApi";

const { Title, Text, Link } = Typography;

export default function AuthModal({ onClose, onLoginSuccess }) {
  const [mode, setMode] = useState("signup");
  const [form] = Form.useForm();

  const [showOtpVerification, setShowOtpVerification] = useState(false);
  const [signupEmail, setSignupEmail] = useState("");

  const [authStep, setAuthStep] = useState("initial");
  const [forgotPasswordData, setForgotPasswordData] = useState(null);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const [unverifiedEmail, setUnverifiedEmail] = useState(null);
  const [isResendingVerification, setIsResendingVerification] = useState(false);

  const [message, setMessage] = useState({ type: null, text: "" });
  const [loading, setLoading] = useState(false);

  /* =====================================================
     SUBMIT
  ===================================================== */
  const handleSubmit = async (values) => {
    setMessage({ type: null, text: "" });
    try {
      setLoading(true);
      if (mode === "signup") {
        const response = await signupUser(values);
        console.log("Signup success:", response);
        setSignupEmail(values.email);
        setShowOtpVerification(true);
        setMessage({ type: "success", text: "OTP sent to your email" });
      } else {
        const response = await loginUser(values);
        console.log("Login success:", response);
        localStorage.setItem("token", response.token);
        setMessage({ type: "success", text: "Login successful" });
        setTimeout(() => {
          if (onLoginSuccess) onLoginSuccess();
          else onClose();
        }, 1200);
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Something went wrong";
      const isUnverified =
        errorMessage.toLowerCase().includes("not verified") ||
        errorMessage.toLowerCase().includes("verify");

      if (isUnverified && mode === "login") {
        setUnverifiedEmail(values.email);
      } else {
        setMessage({ type: "error", text: errorMessage });
      }
    } finally {
      setLoading(false);
    }
  };

  /* =====================================================
     TOGGLE MODE
  ===================================================== */
  const toggleMode = () => {
    setMode((prev) => (prev === "signup" ? "login" : "signup"));
    form.resetFields();
    setMessage({ type: null, text: "" });
  };

  /* =====================================================
     FORGOT PASSWORD FLOW
  ===================================================== */
  const closeForgotPassword = () => {
    setShowForgotPassword(false);
    setAuthStep("initial");
    setForgotPasswordData(null);
  };

  const handleForgotPasswordNext = (data) => {
    setForgotPasswordData(data);
    setAuthStep("verifyOtp");
  };

  const handleVerifyOtpNext = (data) => {
    setForgotPasswordData(data);
    setAuthStep("resetPassword");
  };

  const handleResetPasswordSuccess = () => {
    setMessage({ type: "success", text: "Password reset successfully" });
    setTimeout(() => {
      closeForgotPassword();
      setMode("login");
    }, 1200);
  };

  /* =====================================================
     RESEND VERIFICATION
  ===================================================== */
  const handleResendVerificationEmail = async () => {
    try {
      setIsResendingVerification(true);
      await resendOtp(unverifiedEmail);
      setMessage({ type: "success", text: "Verification code sent!" });
      setTimeout(() => {
        setSignupEmail(unverifiedEmail);
        setShowOtpVerification(true);
        setUnverifiedEmail(null);
      }, 1200);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.response?.data?.message || "Failed to resend code",
      });
    } finally {
      setIsResendingVerification(false);
    }
  };

  /* =====================================================
     FORGOT PASSWORD MODALS (rendered independently)
  ===================================================== */
  if (showForgotPassword && authStep === "initial") {
    return (
      <ForgotPassword
        onClose={closeForgotPassword}
        onNext={handleForgotPasswordNext}
      />
    );
  }
  if (showForgotPassword && authStep === "verifyOtp") {
    return (
      <VerifyResetOtp
        email={forgotPasswordData.email}
        onClose={closeForgotPassword}
        onNext={handleVerifyOtpNext}
      />
    );
  }
  if (showForgotPassword && authStep === "resetPassword") {
    return (
      <ResetPassword
        email={forgotPasswordData.email}
        otp={forgotPasswordData.otp}
        onClose={closeForgotPassword}
        onSuccess={handleResetPasswordSuccess}
      />
    );
  }

  /* =====================================================
     OTP VERIFICATION
  ===================================================== */
  if (!unverifiedEmail && showOtpVerification) {
    return (
      <VerifyOtp
        email={signupEmail}
        onClose={onClose}
        onSuccess={() => {
          setMessage({ type: "success", text: "Email verified successfully" });
          setTimeout(() => {
            setShowOtpVerification(false);
            setMode("login");
            form.resetFields();
          }, 1200);
        }}
      />
    );
  }

  /* =====================================================
     MAIN AUTH MODAL
  ===================================================== */
  return (
    <Modal
      open
      onCancel={onClose}
      footer={null}
      centered
      width={480}
      styles={{ body: { padding: "8px 0 0" } }}
    >
      {/* Global message */}
      {message.text && (
        <Alert
          type={message.type === "success" ? "success" : "error"}
          message={message.text}
          showIcon
          className="mb-5 !rounded-lg"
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
              loading={isResendingVerification}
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
                rules={[{ required: true, message: "Username is required" }]}
              >
                <Input
                  prefix={<UserOutlined className="text-text-muted" />}
                  placeholder="Enter your full name"
                  className="!rounded-lg"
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
                  onClick={() => setShowForgotPassword(true)}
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
              onClick={toggleMode}
              className="!p-0 !font-bold !text-sm"
            >
              {mode === "signup" ? "Sign In" : "Create Account"}
            </Button>
          </div>

          {/* Footer */}
          <div className="flex justify-center items-center gap-2 text-xs text-text-light">
            <Link href="#privacy" className="!text-xs">Privacy Policy</Link>
            <span className="text-border">•</span>
            <Link href="#terms" className="!text-xs">Terms of Service</Link>
          </div>
        </>
      )}
    </Modal>
  );
}