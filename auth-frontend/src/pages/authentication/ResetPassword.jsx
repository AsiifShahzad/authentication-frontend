/**
 * ResetPassword.jsx
 * Ant Design + Tailwind — no vanilla CSS imports.
 */

import { useState } from "react";
import { Modal, Form, Input, Button, Typography, Alert } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { resetPassword } from "../../services/authApi";

const { Title, Text } = Typography;

export default function ResetPassword({ email, otp, onClose, onSuccess }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async ({ newPassword }) => {
    setError("");
    try {
      setLoading(true);
      const response = await resetPassword({ email, otp, newPassword });
      console.log("Password reset:", response);
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password");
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
      styles={{ body: { padding: "8px 0 0" } }}
    >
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
    </Modal>
  );
}