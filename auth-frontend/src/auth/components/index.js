import "./AuthComponents.css";

/**
 * Responsive Auth Input Component
 * Supports error states, helper text, and different sizes
 */
export function AuthInput({
  label,
  error,
  helperText,
  size = "md",
  fullWidth = true,
  ...props
}) {
  const className = error
    ? "auth-input-wrapper auth-input-error"
    : "auth-input-wrapper";

  return (
    <div className={className}>
      {label && <label className="auth-input-label">{label}</label>}
      <input className="auth-input-field" {...props} />
      {error && (
        <span className="auth-input-error-message">{error}</span>
      )}
      {helperText && !error && (
        <span className="auth-input-helper-text">{helperText}</span>
      )}
    </div>
  );
}

/**
 * Responsive Auth Button Component
 * Supports variants, sizes, loading state, and full-width
 */
export function AuthButton({
  children,
  variant = "primary",
  size = "md",
  fullWidth = false,
  loading = false,
  disabled = false,
  icon,
  ...props
}) {
  let className = "auth-button";

  if (variant && variant !== "primary") {
    className += ` ${variant}`;
  }

  if (size && size !== "md") {
    className += ` ${size}`;
  }

  if (fullWidth) {
    className += " full-width";
  }

  if (loading) {
    className += " loading";
  }

  return (
    <button
      className={className}
      disabled={disabled || loading}
      {...props}
    >
      {icon && <span>{icon}</span>}
      <span>{children}</span>
    </button>
  );
}

/**
 * Responsive OTP Input Component
 * Automatically moves between inputs on typing
 */
export function OtpInput({ length = 6, value = "", onChange, error = false }) {
  const handleChange = (e, index) => {
    const val = e.target.value.replace(/[^0-9]/g, "");

    if (val.length > 1) {
      return;
    }

    const newValue = value.split("");
    newValue[index] = val;
    const updatedValue = newValue.join("");

    onChange(updatedValue);

    // Auto-focus next input
    if (val && index < length - 1) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !value[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handlePaste = (e) => {
    const pastedValue = e.clipboardData.getData("text").replace(/[^0-9]/g, "");
    if (pastedValue.length <= length) {
      onChange(pastedValue);
    }
    e.preventDefault();
  };

  return (
    <div className={`otp-container ${error ? "error" : ""}`}>
      {Array.from({ length }).map((_, index) => (
        <input
          key={index}
          id={`otp-${index}`}
          type="text"
          inputMode="numeric"
          maxLength="1"
          value={value[index] || ""}
          onChange={(e) => handleChange(e, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onPaste={handlePaste}
          className={`otp-input-box ${value[index] ? "filled" : ""} ${
            error ? "error" : ""
          }`}
          aria-label={`OTP digit ${index + 1}`}
        />
      ))}
    </div>
  );
}

export default { AuthInput, AuthButton, OtpInput };
