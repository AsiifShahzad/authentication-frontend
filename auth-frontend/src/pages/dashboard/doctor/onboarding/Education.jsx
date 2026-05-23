import { useState } from "react";
import { Card, Form, Input, Button, Typography } from "antd";
import { useNavigate } from "react-router-dom";

import { authActions, useAuthStore } from "../../../../store/authStore";
import { useNotifications } from "../../../../store/notificationStore";
import { updateDoctorEducationStep } from "../../../../services/doctorApi";
import { getDoctorOnboardingPath } from "../../../../utils/routeHelpers";

const { Title, Text } = Typography;

export default function DoctorOnboardingEducation() {
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const { showSuccess, showError } = useNotifications();

  const user = useAuthStore((s) => s.user);

  // pre-fill existing data (if any)
  const existingEducation = user?.doctorProfile?.education?.[0] || {};

const handleSubmit = async (values) => {
  try {
    setLoading(true);

    // ✅ Backend expects "educations" (NOT "education")
    const payload = {
      educations: [
        {
          degree: values.degree?.trim(),
          university: values.university?.trim(),
          graduationYear: Number(values.graduationYear),
        },
      ],
    };

    console.log("📦 Sending payload:", payload);

    const response = await updateDoctorEducationStep(payload);

    // ⚠️ IMPORTANT: depending on your ApiResponse wrapper
    const updatedProfile = response?.data || response;

    // update global store
    authActions.updateDoctorOnboarding({
      onboardingStatus: updatedProfile?.onboardingStatus,
      currentStep: updatedProfile?.currentStep,
      education: updatedProfile?.education || updatedProfile?.educations,
    });

    showSuccess("Education saved successfully");

    navigate(getDoctorOnboardingPath("certifications"));
  } catch (error) {
    console.log("❌ Education API Error:", error.response?.data);

    showError(
      error?.response?.data?.message || "Failed to save education"
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="dashboard-page">
      <div className="dashboard-page-header">
        <Title level={2} className="dashboard-page-title">
          Doctor Onboarding · Education
        </Title>
        <Text className="dashboard-page-desc block">
          Step 2 of onboarding · Add your educational details.
        </Text>
      </div>

      <Card className="dashboard-card">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            degree: existingEducation.degree || "",
            university: existingEducation.university || "",
            graduationYear: existingEducation.graduationYear || "",
          }}
        >
          <Form.Item
            name="degree"
            label="Highest Degree"
            rules={[
              { required: true, message: "Please enter your degree" },
              { min: 2, message: "Degree must be at least 2 characters" },
            ]}
          >
            <Input
              placeholder="MBBS, MD, DO, etc."
              size="large"
              className="!rounded-lg"
            />
          </Form.Item>

          <Form.Item
            name="university"
            label="University"
            rules={[
              { required: true, message: "Please enter your university" },
              { min: 2, message: "University must be at least 2 characters" },
            ]}
          >
            <Input
              placeholder="Medical College / University"
              size="large"
              className="!rounded-lg"
            />
          </Form.Item>

          <Form.Item
            name="graduationYear"
            label="Graduation Year"
            rules={[
              { required: true, message: "Please enter graduation year" },
              {
                validator: (_, value) => {
                  const year = Number(value);
                  const currentYear = new Date().getFullYear();

                  if (!value || isNaN(year)) {
                    return Promise.reject("Enter a valid year");
                  }

                  if (year < 1950 || year > currentYear + 1) {
                    return Promise.reject(
                      `Year must be between 1950 and ${currentYear + 1}`
                    );
                  }

                  return Promise.resolve();
                },
              },
            ]}
          >
            <Input
              placeholder="e.g. 2020"
              size="large"
              maxLength={4}
              className="!rounded-lg"
            />
          </Form.Item>

          <div className="flex gap-3 mt-2">
            <Button
              size="large"
              onClick={() =>
                navigate(getDoctorOnboardingPath("profile"))
              }
              disabled={loading}
            >
              Back
            </Button>

            <Button
              type="primary"
              htmlType="submit"
              size="large"
              loading={loading}
            >
              Save and Continue
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}