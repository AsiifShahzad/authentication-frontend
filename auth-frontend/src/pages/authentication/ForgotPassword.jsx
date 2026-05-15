/**
 * ForgotPassword.jsx
 * Ant Design + Tailwind — no vanilla CSS imports.
 */

import { useState } from "react";
import { Modal, Form, Input, Button, Typography, Alert } from "antd";
import { MailOutlined } from "@ant-design/icons";
import { forgotPassword } from "../../services/authApi";

const { Title, Text } = Typography;

export default function ForgotPassword({ onClose, onNext }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async ({ email }) => {
    setError("");
    try {
      setLoading(true);
      const response = await forgotPassword(email);
      console.log("OTP sent:", response);
      onNext({ email });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open
      onCancel={onClose}
      footer={null}
      centered
      width={460}
      className="auth-modal-antd"
      styles={{ body: { padding: "8px 0 0" } }}
    >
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

      {/* Error */}
      {error && (
        <Alert
          type="error"
          message={error}
          showIcon
          className="mb-4 !rounded-lg"
        />
      )}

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
        <Button type="link" onClick={onClose} className="!text-text-muted !text-sm">
          ← Back to Sign In
        </Button>
      </div>
    </Modal>
  );
}