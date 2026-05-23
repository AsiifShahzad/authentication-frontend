import { create } from "zustand";

const STORAGE_KEY = "doctor_onboarding_state";

const loadState = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
};

const saveState = (state) => {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(state)
  );
};

export const useDoctorOnboardingStore = create(
  (set, get) => ({
    step: "profile",

    completedSteps: [],

    status: "not_started",

    /**
     * INIT from storage
     */
    init: () => {
      const saved = loadState();
      if (saved) set(saved);
    },

    /**
     * SET CURRENT STEP
     */
    setStep: (step) => {
      const updated = {
        ...get(),
        step,
      };

      set(updated);
      saveState(updated);
    },

    /**
     * MARK STEP COMPLETE
     */
    completeStep: (step) => {
      const current =
        get().completedSteps;

      const updated = {
        ...get(),
        completedSteps: [
          ...new Set([
            ...current,
            step,
          ]),
        ],
      };

      set(updated);
      saveState(updated);
    },

    /**
     * RESET ON COMPLETION
     */
    reset: () => {
      const initial = {
        step: "profile",
        completedSteps: [],
        status: "pending_approval",
      };

      set(initial);
      saveState(initial);
    },
  })
);