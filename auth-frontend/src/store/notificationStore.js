import { useSyncExternalStore } from "react";
import { createStore } from "zustand/vanilla";

// Vanilla zustand store - no React dependency
const store = createStore((set) => ({
  message: {
    type: null,
    text: "",
  },
  isLoading: false,

  showMessage: (type, text) =>
    set({
      message: { type, text },
    }),

  showSuccess: (text) =>
    set({
      message: { type: "success", text },
    }),

  showError: (text) =>
    set({
      message: { type: "error", text },
    }),

  showWarning: (text) =>
    set({
      message: { type: "warning", text },
    }),

  showInfo: (text) =>
    set({
      message: { type: "info", text },
    }),

  clearMessage: () =>
    set({
      message: { type: null, text: "" },
    }),

  setIsLoading: (isLoading) =>
    set({
      isLoading,
    }),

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

  reset: () =>
    set({
      message: { type: null, text: "" },
      isLoading: false,
    }),
}));

// Custom hook using useSyncExternalStore
export const useNotificationStore = (selector) => {
  return useSyncExternalStore(
    store.subscribe,
    () => selector(store.getState()),
    () => selector(store.getState())
  );
};

// Export action functions directly (not as part of state)
export const notificationActions = {
  showMessage: (type, text) => store.setState({ message: { type, text } }),
  showSuccess: (text) => store.setState({ message: { type: "success", text } }),
  showError: (text) => store.setState({ message: { type: "error", text } }),
  showWarning: (text) => store.setState({ message: { type: "warning", text } }),
  showInfo: (text) => store.setState({ message: { type: "info", text } }),
  clearMessage: () => store.setState({ message: { type: null, text: "" } }),
  setIsLoading: (isLoading) => store.setState({ isLoading }),
  showMessageWithTimeout: (type, text, delay = 5000) => {
    store.setState({ message: { type, text } });
    setTimeout(() => {
      store.setState((state) => {
        if (state.message.text === text) {
          return { message: { type: null, text: "" } };
        }
        return state;
      });
    }, delay);
  },
  reset: () => store.setState({ message: { type: null, text: "" }, isLoading: false }),
};

// Helper selector for backwards compatibility
export const useNotifications = () => {
  const message = useNotificationStore((s) => s.message);
  const isLoading = useNotificationStore((s) => s.isLoading);
  
  return {
    message,
    isLoading,
    ...notificationActions,
  };
};
