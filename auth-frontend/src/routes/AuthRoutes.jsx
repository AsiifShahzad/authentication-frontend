import { Route } from "react-router-dom";
import { AuthRoute } from "../routes/ProtectedRoutes";

import AuthLayout from "../components/layout/AuthLayout/AuthLayout";
import LoginPage from "../pages/authentication/LoginPage";
import SignupPage from "../pages/authentication/SignupPage";
import ForgotPassword from "../pages/authentication/ForgotPassword";
import VerifyOtp from "../pages/authentication/VerifyOtp";
import VerifyResetOtp from "../pages/authentication/VerifyResetOtp";
import ResetPassword from "../pages/authentication/ResetPassword";

const AuthRoutes = [
  <Route
    key="auth"
    element={
      <AuthRoute>
        <AuthLayout />   {/* centers all auth pages, no sidebar */}
      </AuthRoute>
    }
  >
    <Route path="/auth/login"             element={<LoginPage />} />
    <Route path="/auth/signup"            element={<SignupPage />} />
    <Route path="/auth/forgot-password"   element={<ForgotPassword />} />

    <Route path="/auth/verify-otp"        element={<VerifyOtp />} />
    <Route path="/auth/verify-reset-otp"  element={<VerifyResetOtp />} />
    <Route path="/auth/reset-password"    element={<ResetPassword />} />
  </Route>,
];

export default AuthRoutes;