import { useState } from "react";

import SharedProfileForm from "../../../features/profile/ProfileForm";

import { updateUserProfile } from "../../../services/authApi";

import { authActions } from "../../../store/authStore";

import { useNotifications } from "../../../store/notificationStore";

export default function PatientSettings() {
  const [loading, setLoading] =
    useState(false);

  const { showSuccess, showError } =
    useNotifications();

  const handleSubmit = async (
    payload
  ) => {
    try {
      setLoading(true);

      const response =
        await updateUserProfile(
          payload
        );

      const updatedUser =
        response?.data?.data;

      authActions.updateUser(
        updatedUser
      );

      showSuccess(
        "Profile updated successfully"
      );
    } catch (error) {
      showError(
        error?.response?.data
          ?.message ||
          "Profile update failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SharedProfileForm
      title="Settings"
      description="Update your profile information."
      submitLabel="Update Profile"
      loading={loading}
      onSubmit={handleSubmit}
    />
  );
}