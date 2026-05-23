import { Layout, Progress, Typography } from "antd";
import { Outlet, useLocation } from "react-router-dom";
import {
  UserOutlined,
  BookOutlined,
  SafetyCertificateOutlined,
  CalendarOutlined,
  FileDoneOutlined,
} from "@ant-design/icons";

const { Content } = Layout;
const { Title, Text } = Typography;

const onboardingSteps = [
  { key: "profile", title: "Profile", icon: <UserOutlined /> },
  { key: "education", title: "Education", icon: <BookOutlined /> },
  { key: "certifications", title: "Certifications", icon: <SafetyCertificateOutlined /> },
  { key: "availability", title: "Availability", icon: <CalendarOutlined /> },
  { key: "review", title: "Review", icon: <FileDoneOutlined /> },
];

export default function DoctorOnboardingLayout() {
  const location = useLocation();

  const currentStepIndex = onboardingSteps.findIndex((step) =>
    location.pathname.includes(step.key)
  );

  const progressPercent =
    currentStepIndex >= 0
      ? ((currentStepIndex + 1) / onboardingSteps.length) * 100
      : 0;

  return (
    <Layout className="min-h-screen bg-slate-100">
      <Content className="flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-5xl">

          {/* Header */}
          <div className="mb-6 text-center">
            <Title level={2} className="!mb-2">
              Doctor Onboarding
            </Title>
            <Text className="text-slate-500">
              Complete your profile to activate your doctor account.
            </Text>
          </div>

          {/* Progress */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 mb-6">
            <Progress percent={progressPercent} />

            <div className="flex justify-between mt-4">
              {onboardingSteps.map((step, index) => {
                const active = index === currentStepIndex;
                const completed = index < currentStepIndex;

                return (
                  <div
                    key={step.key}
                    className={`flex flex-col items-center text-xs ${
                      active ? "text-blue-600" : completed ? "text-green-600" : "text-gray-400"
                    }`}
                  >
                    <div className="text-lg">{step.icon}</div>
                    <div>{step.title}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step Content */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6">
            <Outlet />
          </div>
        </div>
      </Content>
    </Layout>
  );
}