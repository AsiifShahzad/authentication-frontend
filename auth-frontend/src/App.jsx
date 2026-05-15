import { useState } from "react";
import AuthModal from "./pages/authentication/AuthModal";

function App() {
  const [showAuth, setShowAuth] = useState(true);

  return (
    <div>
      {!showAuth && (
        <div style={{ padding: "20px" }}>
          <h1>Home Page</h1>
          <button onClick={() => setShowAuth(true)}>
            Open Auth
          </button>
        </div>
      )}

      {showAuth && (
        <AuthModal 
          onClose={() => setShowAuth(false)}
          onLoginSuccess={() => setShowAuth(false)}
        />
      )}
    </div>
  );
}

export default App;