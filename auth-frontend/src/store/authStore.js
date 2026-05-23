import { useSyncExternalStore } from "react";
import { createStore } from "zustand/vanilla";

const store = createStore((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
}));

const initializeFromLocalStorage = () => {
  try {
    const saved = localStorage.getItem("auth-store");
    if (saved) {
      const { state } = JSON.parse(saved);
      store.setState({
        user: state.user ?? null,
        token: state.token ?? null,
        isAuthenticated: state.isAuthenticated ?? false,
      });
    }
  } catch {
    localStorage.removeItem("auth-store");
  }
};

store.subscribe((state) => {
  try {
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
  } catch {
    // storage full or unavailable — ignore
  }
});

initializeFromLocalStorage();

export const useAuthStore = (selector) => {
  return useSyncExternalStore(
    store.subscribe,
    () => selector(store.getState()),
    () => selector(store.getState())
  );
};

export const authActions = {
  setUser: (userData, token) =>
    store.setState({
      user: userData,
      token,
      isAuthenticated: true,
    }),

  updateUser: (userData) =>
    store.setState((state) => ({
      user: { ...state.user, ...userData },
    })),

  updateProfileImage: (profileImage) =>
    store.setState((state) => ({
      user: { ...state.user, profileImage },
    })),

  // call this after each onboarding step completes
  // pass the full updated doctorProfile object from backend response
  updateDoctorOnboarding: (doctorProfile) =>
    store.setState((state) => ({
      user: {
        ...state.user,
        doctorProfile: {
          ...(state.user?.doctorProfile ?? {}),
          ...doctorProfile,
        },
      },
    })),

  logout: () => {
    localStorage.removeItem("auth-store");
    store.setState({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  },
};

export const useAuth = () => {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return {
    user,
    token,
    isAuthenticated,
    ...authActions,
  };
};