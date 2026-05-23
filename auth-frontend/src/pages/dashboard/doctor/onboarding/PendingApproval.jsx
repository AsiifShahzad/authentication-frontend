import { Card, Typography, Alert, Button } from "antd";
import { useNavigate } from "react-router-dom";
import { getDoctorOnboardingPath } from "../../../../utils/routeHelpers";

const { Title, Text } = Typography;

export default function DoctorPendingApproval() {
  const navigate = useNavigate();

  return (
    <div className="dashboard-page">
      <div className="dashboard-page-header">
        <Title level={2} className="dashboard-page-title">
          Application Submitted
        </Title>
        <Text className="dashboard-page-desc block">
          Thank you. Your details were submitted successfully.
        </Text>
      </div>

      <Card className="dashboard-card">
        <Alert
          type="info"
          showIcon
          message="Please wait for admin approval"
          description="Our admin team will review your education and certifications. You will get dashboard access after approval."
          className="!rounded-xl"
        />

        <div className="mt-6">
          <Button
            className="!rounded-lg"
            onClick={() => navigate(getDoctorOnboardingPath("review"))}
          >
            Review Submission
          </Button>
        </div>
      </Card>
    </div>
  );
}
