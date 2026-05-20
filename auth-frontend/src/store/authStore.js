import { useSyncExternalStore } from "react";
import { createStore } from "zustand/vanilla";

// Vanilla zustand store - no React dependency
const store = createStore((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,

  setUser: (userData, token) =>
    set({
      user: userData,
      token,
      isAuthenticated: true,
    }),

  updateUser: (userData) =>
    set((state) => ({
      user: { ...state.user, ...userData },
    })),

  updateProfileImage: (profileImage) =>
    set((state) => ({
      user: { ...state.user, profileImage },
    })),
}));

// Initialize from localStorage on load
const initializeFromLocalStorage = () => {
  try {
    const saved = localStorage.getItem("auth-store");
    if (saved) {
      const { state } = JSON.parse(saved);
      store.setState({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      });
    }
  } catch (error) {
    console.error("Failed to restore auth state:", error);
  }
};

// Subscribe to store changes and persist to localStorage
store.subscribe((state) => {
  localStorage.setItem(
    "auth-store",
    JSON.stringify({
      state: {
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      },
    })
  );
});

// Initialize on first load
initializeFromLocalStorage();

// Custom hook using useSyncExternalStore for individual selectors
export const useAuthStore = (selector) => {
  return useSyncExternalStore(
    store.subscribe,
    () => selector(store.getState()),
    () => selector(store.getState())
  );
};

// Export action functions directly (not as part of state)
export const authActions = {
  setUser: (userData, token) => store.setState({ user: userData, token, isAuthenticated: true }),
  updateUser: (userData) => store.setState((state) => ({ user: { ...state.user, ...userData } })),
  updateProfileImage: (profileImage) =>
    store.setState((state) => ({
      user: { ...state.user, profileImage },
    })),
  logout: () => store.setState({ user: null, token: null, isAuthenticated: false }),
};

// Helper for backwards compatibility - use individual selectors instead
export const useAuth = () => {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  
  return {
    user,
    token,
    isAuthenticated,
    setUser: authActions.setUser,
    updateUser: authActions.updateUser,
    logout: authActions.logout,
  };
};
