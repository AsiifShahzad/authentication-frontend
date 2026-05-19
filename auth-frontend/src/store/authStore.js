import { create } from "zustand";
import { persist } from "zustand/middleware";

// Persisted auth store for user authentication state
export const useAuthStore = create(
  persist(
    (set) => ({
      // Current logged-in user information
      user: null,
      // JWT token for API authentication
      token: null,
      // Auth status flag
      isAuthenticated: false,

      // Set user as authenticated with token
      setUser: (userData, token) =>
        set({
          user: userData,
          token,
          isAuthenticated: true,
        }),

      // Update user profile information
      updateUser: (userData) =>
        set((state) => ({
          user: { ...state.user, ...userData },
        })),

      // Clear all auth state on logout
      logout: () =>
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        }),

      // Reset auth data
      clearAuth: () =>
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: "auth-store",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
