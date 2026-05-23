import { useState } from "react";
import { Card, Typography, Button, Divider, Tag, Descriptions } from "antd";
import {
  UserOutlined,
  BookOutlined,
  SafetyCertificateOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
  FilePdfOutlined,
  FileWordOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { authActions, useAuthStore } from "../../../../store/authStore";
import { useNotifications } from "../../../../store/notificationStore";
import { submitDoctorOnboarding } from "../../../../services/doctorApi";
import {
  getDoctorOnboardingPath,
  getDoctorPendingApprovalPath,
} from "../../../../utils/routeHelpers";

const { Title, Text } = Typography;

const NA = <Text type="secondary">N/A</Text>;

const DocLink = ({ documentUrl, documentType }) => {
  if (!documentUrl) {
    return <Text type="secondary">No document uploaded</Text>;
  }
  const href = `http://localhost:5000${documentUrl}`;
  const icon =
    documentType === "pdf" ? (
      <FilePdfOutlined className="text-red-400" />
    ) : (
      <FileWordOutlined className="text-blue-400" />
    );
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
      {icon}
      
        href={href}
        target="_blank"
        rel="noreferrer"
        className="text-blue-500 text-sm"
      <a>
        View Document
      </a>
    </div>
  );
};

export default function DoctorOnboardingReview() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { showSuccess, showError } = useNotifications();
  const user = useAuthStore((s) => s.user);

  const profile        = user?.doctorProfile || {};
  const education      = profile?.education      || [];
  const certifications = profile?.certifications || [];
  const availability   = profile?.availability   || null;
  const schedule       = availability?.weeklySchedule || {};

  const enabledDays = Object.entries(schedule)
    .filter(([, day]) => day?.enabled)
    .map(([key, day]) => ({ key, ...day }));

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const response = await submitDoctorOnboarding();
      const updatedProfile = response?.data;

      authActions.updateDoctorOnboarding({
        onboardingStatus: updatedProfile?.onboardingStatus,
        currentStep:      updatedProfile?.currentStep,
      });

      showSuccess("Submitted for approval successfully");
      navigate(getDoctorPendingApprovalPath());
    } catch (error) {
      showError(
        error?.response?.data?.message || "Failed to submit for approval"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-page-header">
        <Title level={2} className="dashboard-page-title">
          Doctor Onboarding · Review
        </Title>
        <Text className="dashboard-page-desc block">
          Step 5 of 5 · Review your details before submitting for admin approval.
        </Text>
      </div>

      {/* Profile */}
      <Card
        className="dashboard-card mb-4"
        title={
          <div className="flex items-center gap-2">
            <UserOutlined className="text-blue-500" />
            <span>Profile</span>
          </div>
        }
      >
        <Descriptions column={1} size="small">
          <Descriptions.Item label="Name">
            {user?.username || NA}
          </Descriptions.Item>
          <Descriptions.Item label="Email">
            {user?.email || NA}
          </Descriptions.Item>
          <Descriptions.Item label="Date of Birth">
            {user?.dateOfBirth || profile?.dateOfBirth || NA}
          </Descriptions.Item>
          <Descriptions.Item label="Country">
            {user?.country || profile?.country || NA}
          </Descriptions.Item>
          <Descriptions.Item label="Gender">
            {user?.gender || profile?.gender ? (
              <Tag color="blue">{user?.gender || profile?.gender}</Tag>
            ) : (
              NA
            )}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      {/* Education */}
      <Card
        className="dashboard-card mb-4"
        title={
          <div className="flex items-center gap-2">
            <BookOutlined className="text-green-500" />
            <span>Education</span>
          </div>
        }
      >
        {education.length > 0 ? (
          education.map((edu, index) => (
            <div key={index}>
              {index > 0 && <Divider className="!my-3" />}
              <Descriptions column={1} size="small">
                <Descriptions.Item label="Degree">
                  {edu.degree || NA}
                </Descriptions.Item>
                <Descriptions.Item label="University">
                  {edu.university || NA}
                </Descriptions.Item>
                <Descriptions.Item label="Graduation Year">
                  {edu.graduationYear || NA}
                </Descriptions.Item>
              </Descriptions>
            </div>
          ))
        ) : (
          <Text type="secondary">No education added</Text>
        )}
      </Card>

      {/* Certifications */}
      <Card
        className="dashboard-card mb-4"
        title={
          <div className="flex items-center gap-2">
            <SafetyCertificateOutlined className="text-yellow-500" />
            <span>Certifications</span>
          </div>
        }
      >
        {certifications.length > 0 ? (
          certifications.map((cert, index) => (
            <div key={index}>
              {index > 0 && <Divider className="!my-3" />}
              <Descriptions column={1} size="small">
                <Descriptions.Item label="Name">
                  {cert.name || NA}
                </Descriptions.Item>
                <Descriptions.Item label="Issuer">
                  {cert.issuer || NA}
                </Descriptions.Item>
                <Descriptions.Item label="Year">
                  {cert.year || NA}
                </Descriptions.Item>
                <Descriptions.Item label="Document">
                  <DocLink
                    documentUrl={cert.documentUrl}
                    documentType={cert.documentType}
                  />
                </Descriptions.Item>
              </Descriptions>
            </div>
          ))
        ) : (
          <Text type="secondary">No certifications added</Text>
        )}
      </Card>

      {/* Availability */}
      <Card
        className="dashboard-card mb-4"
        title={
          <div className="flex items-center gap-2">
            <CalendarOutlined className="text-purple-500" />
            <span>Availability</span>
          </div>
        }
      >
        {enabledDays.length > 0 ? (
          <div>
            <Text className="text-sm text-slate-500 block mb-3">
              Session Duration:{" "}
              <strong>{availability?.sessionDuration} minutes</strong>
            </Text>
            <div className="space-y-2">
              {enabledDays.map(
                ({
                  key,
                  startTime,
                  endTime,
                  breakStart,
                  breakEnd,
                  totalSlots,
                  breakAfterSession,
                }) => (
                  <div
                    key={key}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg flex-wrap gap-2"
                  >
                    <div className="flex items-center gap-3 flex-wrap">
                      <Tag
                        color="blue"
                        className="capitalize !min-w-[90px] text-center"
                      >
                        {key}
                      </Tag>
                      <Text className="text-sm">
                        {startTime} – {endTime}
                        {breakStart && breakEnd && (
                          <span className="text-slate-400 ml-2">
                            · Break {breakStart}–{breakEnd}
                          </span>
                        )}
                        {breakAfterSession > 0 && (
                          <span className="text-slate-400 ml-2">
                            · {breakAfterSession}min buffer
                          </span>
                        )}
                      </Text>
                    </div>
                    <div className="flex items-center gap-1 text-green-600 text-sm">
                      <CheckCircleOutlined />
                      <span>{totalSlots} slots</span>
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        ) : (
          <Text type="secondary">No availability set</Text>
        )}
      </Card>

      {/* Actions */}
      <div className="flex gap-3 mt-2 mb-6">
        <Button
          size="large"
          className="!rounded-lg"
          onClick={() => navigate(getDoctorOnboardingPath("availability"))}
          disabled={loading}
        >
          Back
        </Button>
        <Button
          type="primary"
          size="large"
          className="!rounded-lg"
          loading={loading}
          onClick={handleSubmit}
        >
          Submit for Approval
        </Button>
      </div>
    </div>
  );
}