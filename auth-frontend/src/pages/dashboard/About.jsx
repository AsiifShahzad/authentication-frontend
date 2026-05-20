import { Card, Typography, Row, Col, Avatar, Tag } from "antd";
import {
  UserOutlined,
  MailOutlined,
  CalendarOutlined,
  EnvironmentOutlined,
  IdcardOutlined,
  EditOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";

const { Title, Paragraph, Text } = Typography;

const AVATAR_PRIMARY = "#0066CC";

const profileFields = [
  {
    key: "username",
    label: "Username",
    icon: UserOutlined,
    getValue: (user) => user?.username || "N/A",
  },
  {
    key: "email",
    label: "Email",
    icon: MailOutlined,
    getValue: (user) => user?.email || "N/A",
  },
  {
    key: "dateOfBirth",
    label: "Date of Birth",
    icon: CalendarOutlined,
    getValue: (user, formatDate) =>
      user?.dateOfBirth ? formatDate(user.dateOfBirth) : "Not provided",
  },
  {
    key: "country",
    label: "Country",
    icon: EnvironmentOutlined,
    getValue: (user) => user?.country || "Not provided",
  },
  {
    key: "gender",
    label: "Gender",
    icon: IdcardOutlined,
    getValue: (user) =>
      user?.gender
        ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1)
        : "Not provided",
  },
];

export default function About() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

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
    <div className="dashboard-page">
      <div className="dashboard-page-header">
        <Title level={2} className="dashboard-page-title">
          About
        </Title>
        <Paragraph className="dashboard-page-desc">
          Your account overview and profile details at a glance.
        </Paragraph>
      </div>

      <Card className="dashboard-card mb-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 pb-6 border-b border-slate-100">
          <Avatar
            size={80}
            src={user?.profileImage || undefined}
            alt={user?.username ? `${user.username}'s avatar` : "Profile avatar"}
            style={{ backgroundColor: AVATAR_PRIMARY }}
            className="!border-4 !border-slate-50 shadow-md shrink-0"
          >
            {user?.username?.[0]?.toUpperCase() || <UserOutlined />}
          </Avatar>
          <div className="text-center sm:text-left flex-1">
            <Title level={3} className="!mb-1 !text-slate-900">
              Welcome, {user?.username || "User"}!
            </Title>
            <Text type="secondary" className="!text-slate-500">
              {user?.email}
            </Text>
            <div className="mt-3">
              <Tag color="blue" className="!rounded-md !px-2.5">
                Active Account
              </Tag>
            </div>
          </div>
        </div>

        <Paragraph type="secondary" className="!text-slate-500 !mb-6 !mt-6">
          Manage your profile information and account settings from this
          dashboard.
        </Paragraph>

        <Row gutter={[16, 16]}>
          {profileFields.map(({ key, label, icon: Icon, getValue }) => (
            <Col xs={24} sm={12} key={key}>
              <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-4 h-full">
                <div className="profile-info-label">
                  <Icon className="text-primary" />
                  {label}
                </div>
                <div className="profile-info-value mt-2">
                  {getValue(user, formatDate)}
                </div>
              </div>
            </Col>
          ))}
        </Row>
      </Card>

      <Card className="dashboard-card" size="small">
        <Title level={5} className="!text-slate-800 !mb-3">
          Quick tips
        </Title>
        <ul className="!text-sm !text-slate-500 pl-5 m-0 space-y-2">
          <li>
            Visit{" "}
            <button
              type="button"
              onClick={() => navigate("/dashboard/settings")}
              className="text-primary font-medium hover:underline inline-flex items-center gap-1 bg-transparent border-0 p-0 cursor-pointer"
            >
              Settings <EditOutlined className="text-xs" />
            </button>{" "}
            to update your profile
          </li>
          <li>Keep your email updated for account recovery</li>
          <li>Add your date of birth and location for personalization</li>
        </ul>
      </Card>
    </div>
  );
}
