import { Route } from "react-router-dom";

import AuthLayout from "../components/layout/AuthLayout/AuthLayout";

import LoginPage from "../pages/authentication/LoginPage";
import SignupPage from "../pages/authentication/SignupPage";
import ForgotPasswordPage from "../pages/authentication/ForgotPassword";
import ResetPasswordPage from "../pages/authentication/ResetPassword";

import VerifyOtp from "../pages/authentication/VerifyOtp";
import VerifyResetOtp from "../pages/authentication/VerifyResetOtp";

import { AuthRoute } from "./ProtectedRoutes";

const AuthRoutes = (
  <Route
    path="/auth"
    element={
      <AuthRoute>
        <AuthLayout />
      </AuthRoute>
    }
  >
    <Route path="login" element={<LoginPage />} />

    <Route path="signup" element={<SignupPage />} />

    <Route
      path="forgot-password"
      element={<ForgotPasswordPage />}
    />

    <Route
      path="reset-password"
      element={<ResetPasswordPage />}
    />

    <Route
      path="verify-otp"
      element={<VerifyOtp />}
    />

    <Route
      path="verify-reset-otp"
      element={<VerifyResetOtp />}
    />
  </Route>
);

export default AuthRoutes;