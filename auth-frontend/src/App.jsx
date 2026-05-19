import AuthModal from "./pages/authentication/AuthModal";
import { useAuthStore } from "./store/authStore";

function App() {
  // Read authenticated state from global store
  const { isAuthenticated, logout } = useAuthStore();

  return (
    <div>
      {isAuthenticated && (
        <div style={{ padding: "20px" }}>
          <h1>Home Page</h1>
          <button onClick={logout}>
            Logout
          </button>
        </div>
      )}

      {!isAuthenticated && (
        <AuthModal />
      )}
    </div>
  );
}

export default App;