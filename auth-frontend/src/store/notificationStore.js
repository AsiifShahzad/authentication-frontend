import { create } from "zustand";

// Notification store for user messages and alerts
export const useNotificationStore = create((set) => ({
  // Current message: { type, text }
  message: {
    type: null,
    text: "",
  },
  // Global loading state
  isLoading: false,

  // Show custom message
  showMessage: (type, text) =>
    set({
      message: { type, text },
    }),

  // Show success message
  showSuccess: (text) =>
    set({
      message: { type: "success", text },
    }),

  // Show error message
  showError: (text) =>
    set({
      message: { type: "error", text },
    }),

  // Show warning message
  showWarning: (text) =>
    set({
      message: { type: "warning", text },
    }),

  // Show info message
  showInfo: (text) =>
    set({
      message: { type: "info", text },
    }),

  // Clear current message
  clearMessage: () =>
    set({
      message: { type: null, text: "" },
    }),

  // Set global loading state
  setIsLoading: (isLoading) =>
    set({
      isLoading,
    }),

  // Show message and auto-clear after delay
  showMessageWithTimeout: (type, text, delay = 5000) => {
    set({
      message: { type, text },
    });

    setTimeout(() => {
      set((state) => {
        if (state.message.text === text) {
          return { message: { type: null, text: "" } };
        }
        return state;
      });
    }, delay);
  },

  // Reset all notification state
  reset: () =>
    set({
      message: { type: null, text: "" },
      isLoading: false,
    }),
}));
