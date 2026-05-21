import { useState } from "react";
import { Form, Input, Button, Typography } from "antd";
import { MailOutlined } from "@ant-design/icons";
import { useLocation, useNavigate } from "react-router-dom";
import { forgotPassword } from "../../services/authApi";
import { useNotifications } from "../../store/notificationStore";
import { applyBackendFormErrors } from "../../utils/backendFormErrors";
import {
  getAuthFlowRole,
  setAuthFlowContext,
} from "../../utils/authFlowState";
import { normalizeRole } from "../../utils/routeHelpers";

const { Title, Text } = Typography;

export default function ForgotPassword({ onClose, onNext }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useNotifications();

  const selectedRole = normalizeRole(location.state?.role || getAuthFlowRole());

  const handleBack = () => {
    if (onClose) {
      onClose();
    } else {
      navigate("/auth/login", { state: { role: selectedRole } });
    }
  };

  const handleNext = (emailData) => {
    if (onNext) {
      onNext(emailData);
    } else {
      navigate("/auth/verify-reset-otp", {
        state: { email: emailData.email, role: emailData.role },
      });
    }
  };

  const handleSubmit = async ({ email }) => {
    try {
      setLoading(true);
      // Normalize email: trim and lowercase
      const normalizedEmail = email.trim().toLowerCase();
      const role = selectedRole;
      setAuthFlowContext({ role, email: normalizedEmail });
      await forgotPassword({ email: normalizedEmail, role });
      showSuccess("OTP sent to your email");
      handleNext({ email: normalizedEmail, role });
    } catch (err) {
      applyBackendFormErrors(form, err.response?.data?.fieldErrors);
      showError(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-50 mb-4">
          <MailOutlined className="text-2xl text-primary" />
        </div>
        <Title level={3} className="!mb-1 !text-text-main">
          Forgot Password
        </Title>
        <Text type="secondary" className="!text-sm">
          Enter your email and we'll send you a reset code
        </Text>
      </div>

      {/* Form */}
      <Form form={form} layout="vertical" onFinish={handleSubmit} size="large">
        <Form.Item
          name="email"
          label={<Text strong className="!text-[13px]">Email Address</Text>}
          rules={[
            { required: true, message: "Please enter your email" },
            { type: "email", message: "Please enter a valid email" },
          ]}
        >
          <Input
            prefix={<MailOutlined className="text-text-muted" />}
            placeholder="Enter your email"
            disabled={loading}
            className="!rounded-lg"
          />
        </Form.Item>

        <Form.Item className="!mb-0 mt-2">
          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            block
            size="large"
            className="!rounded-lg !font-semibold !h-11"
          >
            Send OTP
          </Button>
        </Form.Item>
      </Form>

      {/* Back link */}
      <div className="text-center mt-4">
        <Button type="link" onClick={handleBack} className="!text-text-muted !text-sm !p-0">
          ← Back to Sign In
        </Button>
      </div>
    </div>
  );
}