import { useState, useEffect } from "react";
import { Form, Input, Button, Typography } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { useLocation, useNavigate } from "react-router-dom";
import { resetPassword } from "../../services/authApi";
import { useNotifications } from "../../store/notificationStore";
import {
  getAuthFlowRole,
  setAuthFlowContext,
} from "../../utils/authFlowState";
import { normalizeRole } from "../../utils/routeHelpers";

const { Title, Text } = Typography;

export default function ResetPassword({ email, otp, onClose, onSuccess }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { showError, showSuccess } = useNotifications();

  const routeEmail = location.state?.email;
  const routeOtp = location.state?.otp;
  const routeRole = normalizeRole(location.state?.role || getAuthFlowRole());

  const activeEmail = email || routeEmail;
  const activeOtp = otp || routeOtp;

  useEffect(() => {
    if (!activeEmail || !activeOtp) {
      navigate("/auth/forgot-password", { replace: true });
    }
  }, [activeEmail, activeOtp, navigate]);

  useEffect(() => {
    if (activeEmail && activeOtp) {
      setAuthFlowContext({ email: activeEmail, otp: activeOtp, role: routeRole });
    }
  }, [activeEmail, activeOtp, routeRole]);

  if (!activeEmail || !activeOtp) return null;

  const handleSubmit = async ({ newPassword }) => {
    try {
      setLoading(true);
      await resetPassword({
        email: activeEmail,
        role: routeRole,
        otp: activeOtp,
        newPassword,
      });
      showSuccess("Password reset successfully!");
      if (onSuccess) {
        onSuccess();
      } else {
        navigate("/auth/login", { state: { role: routeRole } });
      }
    } catch (err) {
      showError(err.response?.data?.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-50 mb-4">
          <LockOutlined className="text-2xl text-primary" />
        </div>
        <Title level={3} className="!mb-1 !text-text-main">
          Reset Password
        </Title>
        <Text type="secondary" className="!text-sm">
          Choose a strong new password
        </Text>
      </div>

      {/* Form */}
      <Form form={form} layout="vertical" onFinish={handleSubmit} size="large">
        <Form.Item
          name="newPassword"
          label={<Text strong className="!text-[13px]">New Password</Text>}
          rules={[
            { required: true, message: "Please enter a new password" },
            { min: 8, message: "Password must be at least 8 characters" },
          ]}
        >
          <Input.Password
            prefix={<LockOutlined className="text-text-muted" />}
            placeholder="Enter new password"
            disabled={loading}
            className="!rounded-lg"
          />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label={<Text strong className="!text-[13px]">Confirm Password</Text>}
          dependencies={["newPassword"]}
          rules={[
            { required: true, message: "Please confirm your password" },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue("newPassword") === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error("Passwords do not match"));
              },
            }),
          ]}
        >
          <Input.Password
            prefix={<LockOutlined className="text-text-muted" />}
            placeholder="Confirm new password"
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
            Reset Password
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}