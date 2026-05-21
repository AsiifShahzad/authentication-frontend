import { useState, useEffect, useRef } from "react";
import { Form, Input, Button, Divider, Alert } from "antd";
import { MailOutlined, LockOutlined } from "@ant-design/icons";
import { useLocation, useNavigate } from "react-router-dom";

import { loginUser } from "../../services/authApi";
import { useAuthStore, authActions } from "../../store/authStore";
import { useNotifications } from "../../store/notificationStore";
import RoleSelector from "../../components/auth/RoleSelector";
import { getDashboardBasePath, normalizeRole } from "../../utils/routeHelpers";
import {
  getAuthFlowRole,
  resetAuthFlowContext,
  setAuthFlowContext,
} from "../../utils/authFlowState";
import { applyBackendFormErrors } from "../../utils/backendFormErrors";

export default function LoginPage() {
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
      navigate(getDashboardBasePath(user?.role));
    }
  }, [isAuthenticated, navigate, user?.role]);

  const handleRoleChange = (role) => {
    const nextRole = normalizeRole(role);
    setSelectedRole(nextRole);
    form.setFieldValue("role", nextRole);
    setRoleError("");
    clearMessage();
    resetAuthFlowContext(nextRole);
  };

  const handleSubmit = async (values) => {
    try {
      setLoading(true);

      const normalizedValues = {
        ...values,
        email: values.email?.trim().toLowerCase(),
        role: values.role || selectedRole,
      };

      setAuthFlowContext({ role: normalizedValues.role, email: normalizedValues.email });

      const response = await loginUser(normalizedValues);
      const data = response?.data ?? response;
      const userData = data?.user;

      if (userData) {
        authActions.setUser(userData, data.token);
        showSuccess("Login successful!");
        navigate(getDashboardBasePath(userData.role || normalizedValues.role));
      }

    } catch (error) {
      const responseData = error.response?.data ?? {};
      const fieldErrors = responseData.fieldErrors;
      applyBackendFormErrors(form, fieldErrors);

      const backendCode = responseData.code;
      const expectedRole = normalizeRole(responseData.expectedRole || responseData.role);
      const roleFieldError =
        Array.isArray(fieldErrors?.role) ? fieldErrors.role[0] : fieldErrors?.role;

      if (backendCode === "ROLE_MISMATCH") {
        const mismatchMessage = expectedRole
          ? `This account is linked to the ${expectedRole} role. Switch role and try again.`
          : "Selected role does not match this account. Switch role and try again.";
        setRoleError(roleFieldError || mismatchMessage);
        showError(mismatchMessage);
      } else {
        setRoleError(roleFieldError || "");
        showError(responseData.message || "Login failed");
        if (error.response?.status === 403) {
          navigate("/auth/verify-otp", {
            state: {
              email: values.email?.trim().toLowerCase(),
              role: values.role || selectedRole,
            },
          });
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
        onChange={handleRoleChange}
        label="Choose your account type"
        description="Select the role you use to sign in. This changes your dashboard access."
        error={roleError}
      />

      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        size="large"
        initialValues={{ role: selectedRole }}
      >
        <Form.Item name="role" hidden rules={[{ required: true, message: "Please choose a role" }]}>
          <Input type="hidden" />
        </Form.Item>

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

      <Button block size="large" onClick={() => navigate("/auth/signup", { state: { role: selectedRole } })} className="!rounded-lg !font-semibold">
        Create Account
      </Button>

      <div className="text-center mt-4">
        <Button type="link" onClick={() => navigate("/auth/forgot-password", { state: { role: selectedRole } })} className="!text-text-muted !text-sm !p-0">
          Forgot password?
        </Button>
      </div>
    </div>
  );
}