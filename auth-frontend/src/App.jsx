import { Routes, Route, Navigate } from "react-router-dom";
import AuthModal from "./pages/authentication/AuthModal";
import Dashboard from "./pages/dashboard/Dashboard";
import About from "./pages/dashboard/About";
import Settings from "./pages/dashboard/Settings";
import { useAuthStore } from "./store/authStore";

// Protected Route Component
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/" replace />;
}

function App() {
  const { isAuthenticated } = useAuthStore();

  return (
    <Routes>
      {/* Auth Routes - Redirect to dashboard if already authenticated */}
      <Route
        path="/"
        element={isAuthenticated ? <Navigate to="/dashboard/about" replace /> : <AuthModal />}
      />

      {/* Dashboard Routes - Protected */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      >
        {/* Default dashboard redirect */}
        <Route index element={<Navigate to="/dashboard/about" replace />} />

        {/* Dashboard sub-routes */}
        <Route path="about" element={<About />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Catch-all route - redirect to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;