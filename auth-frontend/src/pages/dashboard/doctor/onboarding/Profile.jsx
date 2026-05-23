import { useState } from "react";
import { useNavigate } from "react-router-dom";

import SharedProfileForm from "../../../../features/profile/ProfileForm";
import { authActions } from "../../../../store/authStore";
import { useNotifications } from "../../../../store/notificationStore";
import { updateDoctorProfileStep } from "../../../../services/doctorApi";

export default function DoctorOnboardingProfile() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { showSuccess, showError } = useNotifications();

  const handleSubmit = async (payload) => {
    try {
      setLoading(true);

      // doctorApi already returns res.data, so `response` IS the backend body.
      // Your backend likely returns { success, data: { ...doctorProfile } }
      // so the doctor object is at response.data, not response.data.data
      const response = await updateDoctorProfileStep(payload);
      const updatedDoctor = response?.data; // ← was response?.data?.data (double unwrap)

      authActions.updateDoctorOnboarding({
        onboardingStatus: "profile_completed", // ← key name must match what ProtectedRoute reads
        ...updatedDoctor,
      });

      showSuccess("Profile saved successfully");

      // Navigate AFTER store update — ProtectedRoute will now allow education route
      navigate("/dashboard/doctor/onboarding/education");
    } catch (error) {
      showError(
        error?.response?.data?.message || "Failed to save profile"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SharedProfileForm
      title="Doctor Onboarding"
      description="Step 1 of 5 · Complete your doctor profile."
      submitLabel="Save & Continue"
      loading={loading}
      onSubmit={handleSubmit}
    />
  );
}