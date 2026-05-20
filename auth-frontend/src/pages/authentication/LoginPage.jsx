import { useState, useEffect, useRef } from "react";
import { Form, Input, Button, Divider, Alert } from "antd";
import { MailOutlined, LockOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

import { loginUser } from "../../services/authApi";
import { useAuthStore, authActions } from "../../store/authStore";
import { useNotifications } from "../../store/notificationStore";

export default function LoginPage() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const isMountedRef = useRef(true);

  const [loading, setLoading] = useState(false);

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { message, showSuccess, showError, clearMessage } = useNotifications();

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    clearMessage();
  }, [clearMessage]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard");
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (values) => {
    try {
      setLoading(true);

      const normalizedValues = {
        ...values,
        email: values.email?.trim().toLowerCase(),
      };

      const response = await loginUser(normalizedValues);
      const { data } = response;

      if (data?.user) {
        authActions.setUser(data.user, data.token);
        showSuccess("Login successful!");
        navigate("/dashboard");
      }

    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Login failed";

      showError(errorMessage);

      if (error.response?.status === 403) {
        navigate("/auth/verify-otp", { state: { email: values.email } });
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  return (
    <div className="w-full">
      <Form form={form} layout="vertical" onFinish={handleSubmit} size="large">
        <Form.Item 
          label={<span className="font-semibold text-sm">Email Address</span>} 
          name="email" 
          rules={[
            { required: true, message: "Please enter your email" },
            { type: "email", message: "Please enter a valid email" }
          ]}
        >
          <Input prefix={<MailOutlined className="text-text-muted" />} placeholder="Enter your email" className="!rounded-lg" />
        </Form.Item>

        <Form.Item 
          label={<span className="font-semibold text-sm">Password</span>} 
          name="password" 
          rules={[{ required: true, message: "Please enter your password" }]}
        >
          <Input.Password prefix={<LockOutlined className="text-text-muted" />} placeholder="Enter your password" className="!rounded-lg" />
        </Form.Item>

        <Button type="primary" htmlType="submit" block loading={loading} className="!rounded-lg !font-semibold !h-11 mt-2">
          Sign In
        </Button>
        {message?.type === "error" && (
          <Alert
            description={message.text}
            type="error"
            showIcon
            closable
            onClose={clearMessage}
            className="mb-4"
          />
        )}
      </Form>

      <Divider className="!my-6">New to our app?</Divider>

      <Button block size="large" onClick={() => navigate("/auth/signup")} className="!rounded-lg !font-semibold">
        Create Account
      </Button>

      <div className="text-center mt-4">
        <Button type="link" onClick={() => navigate("/auth/forgot-password")} className="!text-text-muted !text-sm !p-0">
          Forgot password?
        </Button>
      </div>
    </div>
  );
}