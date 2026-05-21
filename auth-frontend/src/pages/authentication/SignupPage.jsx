import { useState, useEffect, useRef } from "react";
import { Form, Input, Button, Alert, Divider } from "antd";
import { UserOutlined, MailOutlined, LockOutlined } from "@ant-design/icons";
import { useLocation, useNavigate } from "react-router-dom";
import { signupUser } from "../../services/authApi";
import { useAuthStore } from "../../store/authStore";
import { useNotifications } from "../../store/notificationStore";
import RoleSelector from "../../components/auth/RoleSelector";
import { normalizeRole } from "../../utils/routeHelpers";
import {
  getAuthFlowRole,
  resetAuthFlowContext,
  setAuthFlowContext,
} from "../../utils/authFlowState";
import { applyBackendFormErrors } from "../../utils/backendFormErrors";

export default function SignupPage() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const location = useLocation();
  const isMountedRef = useRef(true);

  const [loading, setLoading] = useState(false);
  const [roleError, setRoleError] = useState("");
  const [selectedRole, setSelectedRole] = useState(
    normalizeRole(location.state?.role || getAuthFlowRole())
  );

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const { message, showSuccess, showError, clearMessage } = useNotifications();

  useEffect(() => {
    const routeRole = normalizeRole(location.state?.role);
    if (location.state?.role) {
      setSelectedRole(routeRole);
      form.setFieldValue("role", routeRole);
      setAuthFlowContext({ role: routeRole });
    }
  }, [form, location.state?.role]);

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
      navigate(`/dashboard/${normalizeRole(user?.role)}`);
    }
  }, [isAuthenticated, navigate, user?.role]);

  const handleUsernameChange = (e) => {
    const value = e.target.value;
    const filteredValue = value.replace(/[0-9]/g, "");
    e.target.value = filteredValue;
    form.setFieldValue("username", filteredValue);
  };

  const handleSubmit = async (values) => {
    const requestedRole = values.role || selectedRole;

    try {
      setLoading(true);
      const normalizedValues = {
        ...values,
        email: values.email?.trim().toLowerCase(),
        role: requestedRole,
      };

      setAuthFlowContext({ role: requestedRole, email: normalizedValues.email });

      await signupUser(normalizedValues);
      if (isMountedRef.current) {
        showSuccess("OTP sent to your email");
        navigate("/auth/verify-otp", {
          state: {
            email: normalizedValues.email,
            fromSignup: true,
            role: normalizedValues.role,
          },
        });
      }
    } catch (error) {
      if (isMountedRef.current) {
        const responseData = error.response?.data ?? {};
        const fieldErrors = responseData.fieldErrors;
        applyBackendFormErrors(form, fieldErrors);

        const backendCode = responseData.code;
        const existingRole = normalizeRole(
          responseData?.existingUser?.role ??
            responseData?.user?.role ??
            responseData?.role ??
            responseData?.data?.role
        );

        const duplicateEmailMessage =
          backendCode === "DUPLICATE_EMAIL_ROLE" ||
          (error.response?.status === 409 &&
            existingRole &&
            existingRole === normalizeRole(requestedRole))
            ? "This email is already registered for this role. Please sign in or use a different email."
            : null;

        const roleFieldError =
          Array.isArray(fieldErrors?.role) ? fieldErrors.role[0] : fieldErrors?.role;

        setRoleError(roleFieldError || "");

        if (backendCode === "DUPLICATE_EMAIL_ROLE") {
          showError(
            duplicateEmailMessage ||
              responseData.message ||
              "This email is already registered for this role."
          );
        } else {
          showError(responseData.message || "Signup failed. Please try again.");
        }
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  return (
    <div className="w-full">
      <RoleSelector
        value={selectedRole}
        onChange={(role) => {
          const nextRole = normalizeRole(role);
          setSelectedRole(nextRole);
          form.setFieldValue("role", nextRole);
          setRoleError("");
          clearMessage();
          resetAuthFlowContext(nextRole);
        }}
        label="Pick your account type"
        description="This role is used for signup and determines which dashboard you enter later."
        error={roleError}
      />

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        autoComplete="off"
        size="large"
        initialValues={{ role: selectedRole }}
      >
        <Form.Item name="role" hidden rules={[{ required: true, message: "Please choose a role" }]}>
          <Input type="hidden" />
        </Form.Item>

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