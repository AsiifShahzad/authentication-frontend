/**
 * AuthComponents/index.jsx
 *
 * Reusable auth primitives built on Ant Design + Tailwind.
 * Zero vanilla CSS — delete AuthComponents.css entirely.
 */

import { useRef } from "react";
import { Input, Button, Typography, Form } from "antd";
import { EyeOutlined, EyeInvisibleOutlined } from "@ant-design/icons";

const { Text } = Typography;

/* ================================================================
   AuthInput
   Wraps AntD Input / Input.Password inside an AntD Form.Item so
   error messages, labels and focus rings are handled by the design
   system automatically.
   ================================================================ */
export function AuthInput({
  label,
  error,
  helperText,
  type = "text",
  ...props
}) {
  const InputComponent = type === "password" ? Input.Password : Input;

  const passwordProps =
    type === "password"
      ? {
          iconRender: (visible) =>
            visible ? (
              <EyeOutlined className="text-primary" />
            ) : (
              <EyeInvisibleOutlined className="text-text-muted" />
            ),
        }
      : {};

  return (
    <div className="flex flex-col gap-1 w-full">
      {label && (
        <Text strong className="!text-[13px] !text-text-main">
          {label}
        </Text>
      )}

      <InputComponent
        size="large"
        status={error ? "error" : ""}
        className="!rounded-lg"
        {...passwordProps}
        {...props}
      />

      {error && (
        <Text type="danger" className="!text-xs">
          {error}
        </Text>
      )}

      {helperText && !error && (
        <Text type="secondary" className="!text-xs">
          {helperText}
        </Text>
      )}
    </div>
  );
}

/* ================================================================
   AuthButton
   Maps your old variant / size / loading props onto AntD Button.
   ================================================================ */
export function AuthButton({
  children,
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  icon,
  ...props
}) {
  // Map custom variants → AntD type + danger flag
  const typeMap = {
    primary: { type: "primary", danger: false },
    secondary: { type: "default", danger: false },
    tertiary: { type: "primary", danger: false },   // teal via className override
    danger: { type: "primary", danger: true },
  };

  const antdSize = size === "large" ? "large" : size === "small" ? "small" : "large";
  const { type: antdType, danger } = typeMap[variant] ?? typeMap.primary;

  // Teal override for tertiary — Tailwind bg + hover classes
  const isTertiary = variant === "tertiary";

  return (
    <Button
      type={antdType}
      danger={danger}
      size={antdSize}
      loading={loading}
      icon={icon}
      block={fullWidth}
      className={
        isTertiary
          ? "!bg-secondary !border-secondary hover:!bg-[#0A9D90] hover:!border-[#0A9D90] !text-white"
          : ""
      }
      {...props}
    >
      {children}
    </Button>
  );
}

/* ================================================================
   OtpInput
   Six individual AntD Inputs, wired for auto-advance + backspace.
   ================================================================ */
export function OtpInput({ length = 6, value = "", onChange, error = false }) {
  const inputsRef = useRef([]);

  const handleChange = (e, index) => {
    const val = e.target.value.replace(/[^0-9]/g, "");
    if (val.length > 1) return;

    const chars = value.split("");
    chars[index] = val;
    onChange(chars.join(""));

    if (val && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !value[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData("text").replace(/[^0-9]/g, "");
    if (pasted.length <= length) onChange(pasted);
    e.preventDefault();
  };

  return (
    <div className="flex justify-center gap-2">
      {Array.from({ length }).map((_, index) => (
        <Input
          key={index}
          ref={(el) => (inputsRef.current[index] = el?.input ?? el)}
          value={value[index] || ""}
          onChange={(e) => handleChange(e, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onPaste={handlePaste}
          maxLength={1}
          inputMode="numeric"
          aria-label={`OTP digit ${index + 1}`}
          status={error ? "error" : ""}
          className={[
            "!w-11 !h-11 !text-center !text-lg !font-bold !rounded-lg !p-0",
            value[index] ? "!border-primary !bg-blue-50" : "",
          ].join(" ")}
        />
      ))}
    </div>
  );
}

export default { AuthInput, AuthButton, OtpInput };