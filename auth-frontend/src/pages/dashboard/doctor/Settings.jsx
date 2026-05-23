import Settings from "../../../features/profile/ProfileForm";

export default function DoctorSettings() {
  return (
    <Settings
      onboardingMode={false}
      onboardingTitle="Doctor Profile"
      onboardingDescription="Update your profile information"
    />
  );
}