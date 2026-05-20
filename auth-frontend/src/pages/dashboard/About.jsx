import { Card, Typography, Space, Row, Col, Divider } from "antd";
import { UserOutlined, MailOutlined, CalendarOutlined, EnvironmentOutlined } from "@ant-design/icons";
import { useAuthStore } from "../../store/authStore";

const { Title, Paragraph, Text } = Typography;

export default function About() {
  const user = useAuthStore((s) => s.user);

  const formatDate = (dateString) => {
    if (!dateString) return "Not provided";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="p-6">
      <div className="max-w-2xl">
        {/* Welcome Card */}
        <Card className="!shadow-sm !rounded-lg mb-6">
          <Space orientation="vertical" size="large" className="w-full">
            <div>
              <Title level={2} className="!mb-2">
                Welcome, {user?.username}!
              </Title>
              <Paragraph type="secondary">
                Manage your profile information and account settings from this dashboard.
              </Paragraph>
            </div>

            <Divider />

            {/* Profile Information Grid */}
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12}>
                <Space orientation="vertical" className="w-full">
                  <Text strong className="!text-text-muted">
                    <UserOutlined className="mr-2" />
                    Username
                  </Text>
                  <Text className="!text-base">{user?.username || "N/A"}</Text>
                </Space>
              </Col>

              <Col xs={24} sm={12}>
                <Space orientation="vertical" className="w-full">
                  <Text strong className="!text-text-muted">
                    <MailOutlined className="mr-2" />
                    Email
                  </Text>
                  <Text className="!text-base">{user?.email || "N/A"}</Text>
                </Space>
              </Col>

              <Col xs={24} sm={12}>
                <Space orientation="vertical" className="w-full">
                  <Text strong className="!text-text-muted">
                    <CalendarOutlined className="mr-2" />
                    Date of Birth
                  </Text>
                  <Text className="!text-base">
                    {user?.dateOfBirth ? formatDate(user.dateOfBirth) : "Not provided"}
                  </Text>
                </Space>
              </Col>

              <Col xs={24} sm={12}>
                <Space orientation="vertical" className="w-full">
                  <Text strong className="!text-text-muted">
                    <EnvironmentOutlined className="mr-2" />
                    Country
                  </Text>
                  <Text className="!text-base">{user?.country || "Not provided"}</Text>
                </Space>
              </Col>

              <Col xs={24} sm={12}>
                <Space orientation="vertical" className="w-full">
                  <Text strong className="!text-text-muted">
                    Gender
                  </Text>
                  <Text className="!text-base" style={{ textTransform: "capitalize" }}>
                    {user?.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : "Not provided"}
                  </Text>
                </Space>
              </Col>
            </Row>

            <Divider />

            {/* Quick Tips */}
            <div>
              <Title level={5}>Quick Tips:</Title>
              <ul className="!text-sm !text-text-secondary pl-4">
                <li>Visit Settings to update your profile information</li>
                <li>Keep your email updated for account recovery</li>
                <li>Add your date of birth and location for personalization</li>
              </ul>
            </div>
          </Space>
        </Card>
      </div>
    </div>
  );
}
