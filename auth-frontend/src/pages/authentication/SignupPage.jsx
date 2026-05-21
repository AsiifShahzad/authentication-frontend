import { useState, useEffect, useRef } from "react";
import { Form, Input, Button, Alert, Divider } from "antd";
import { UserOutlined, MailOutlined, LockOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { signupUser } from "../../services/authApi";
import { useAuthStore } from "../../store/authStore";
import { useNotifications } from "../../store/notificationStore";

export default function SignupPage() {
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

  const handleUsernameChange = (e) => {
    const value = e.target.value;
    const filteredValue = value.replace(/[0-9]/g, "");
    e.target.value = filteredValue;
    form.setFieldValue("username", filteredValue);
  };

  const handleSubmit = async (values) => {
    try {
      setLoading(true);
      const normalizedValues = {
        ...values,
        email: values.email?.trim().toLowerCase(),
      };

      await signupUser(normalizedValues);
      if (isMountedRef.current) {
        showSuccess("OTP sent to your email");
        navigate("/auth/verify-otp", { state: { email: normalizedValues.email, fromSignup: true } });
      }
    } catch (error) {
      if (isMountedRef.current) {
        const duplicateEmailMessage =
          error.response?.status === 409
            ? "This email is already registered. Please sign in or use a different email."
            : null;

        showError(
          duplicateEmailMessage ||
            error.response?.data?.message ||
            "Signup failed. Please try again."
        );
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  return (
    <div className="w-full">
      <Alert
        title="Username cannot contain numbers"
        type="info"
        showIcon
        className="mb-4 !rounded-lg"
      />

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        autoComplete="off"
        size="large"
      >
        <Form.Item
          label={<span className="font-semibold text-sm">Full Name</span>}
          name="username"
          rules={[
            { required: true, message: "Please enter your full name" },
            {
              pattern: /^[a-zA-Z\s]*$/,
              message: "Name can only contain letters and spaces",
            },
          ]}
        >
          <Input
            prefix={<UserOutlined className="text-text-muted" />}
            placeholder="John Doe"
            className="!rounded-lg"
            onChange={handleUsernameChange}
          />
        </Form.Item>

        <Form.Item
          label={<span className="font-semibold text-sm">Email Address</span>}
          name="email"
          rules={[
            { required: true, message: "Please enter your email" },
            { type: "email", message: "Please enter a valid email" },
          ]}
        >
          <Input
            prefix={<MailOutlined className="text-text-muted" />}
            placeholder="you@example.com"
            className="!rounded-lg"
          />
        </Form.Item>

        <Form.Item
          label={<span className="font-semibold text-sm">Password</span>}
          name="password"
          rules={[
            { required: true, message: "Please enter a password" },
            { min: 8, message: "Password must be at least 8 characters" },
          ]}
        >
          <Input.Password
            prefix={<LockOutlined className="text-text-muted" />}
            placeholder="Create a strong password"
            className="!rounded-lg"
          />
        </Form.Item>

        <Form.Item
          label={<span className="font-semibold text-sm">Confirm Password</span>}
          name="confirmPassword"
          dependencies={["password"]}
          rules={[
            { required: true, message: "Please confirm your password" },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue("password") === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error("Passwords do not match"));
              },
            }),
          ]}
        >
          <Input.Password
            prefix={<LockOutlined className="text-text-muted" />}
            placeholder="Confirm your password"
            className="!rounded-lg"
          />
        </Form.Item>

        <Button
          type="primary"
          htmlType="submit"
          block
          loading={loading}
          disabled={loading}
          className="!rounded-lg !font-semibold !h-11 mt-4"
        >
          Create Account
        </Button>
      </Form>

      {message?.type === "error" && message.text && (
        <Alert
          title={message.text}
          type="error"
          showIcon
          closable
          onClose={clearMessage}
          className="mt-4 !rounded-lg"
        />
      )}

      <Divider className="!my-6">Already have an account?</Divider>

      <Button
        type="default"
        block
        size="large"
        onClick={() => navigate("/auth/login")}
        className="!rounded-lg !font-semibold"
      >
        Sign In
      </Button>
    </div>
  );
}