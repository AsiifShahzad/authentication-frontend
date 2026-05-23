import { Layout, Button, Dropdown, Space } from "antd";
import {
  LogoutOutlined,
  MenuOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useAuthStore, authActions } from "../../../store/authStore";
import { notificationActions } from "../../../store/notificationStore";
import UserProfileCard from "../../profile/UserProfileCard";
import { getDashboardSectionPath } from "../../../utils/routeHelpers";

const { Header: AntHeader } = Layout;

export default function Header({ onMenuClick, role }) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const onboardingStatus = user?.doctorOnboardingStatus || "not_started";
  const doctorNeedsOnboarding = role === "doctor" && onboardingStatus !== "approved";

  const handleLogout = () => {
    notificationActions.showSuccess("Logged out successfully!");

    setTimeout(() => {
      authActions.logout();
      navigate("/");
    }, 500);
  };

  const menuItems = [
    {
      key: "profile",
      label: (
        <div className="py-1 min-w-[200px]">
          <UserProfileCard user={user} size="large" />
        </div>
      ),
      disabled: true,
    },
    {
      type: "divider",
    },
    {
      key: "settings",
      label: doctorNeedsOnboarding ? "Onboarding Profile" : "Account Settings",
      icon: <SettingOutlined />,
      onClick: () =>
        navigate(
          getDashboardSectionPath(
            role,
            doctorNeedsOnboarding ? "doctor-onboarding/profile" : "settings"
          )
        ),
    },
    {
      type: "divider",
    },
    {
      key: "logout",
      label: "Logout",
      icon: <LogoutOutlined />,
      danger: true,
      onClick: handleLogout,
    },
  ];

  return (
    <AntHeader
      className="!bg-white/95 !backdrop-blur-sm !px-4 md:!px-6 !py-0 !border-b !border-slate-100 flex items-center justify-between !shrink-0 z-50"
      style={{
        height: 70,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.04)",
      }}
    >
      <Button
        type="text"
        icon={<MenuOutlined style={{ fontSize: 18 }} />}
        onClick={onMenuClick}
        aria-label="Open navigation menu"
        className="!flex lg:!hidden !items-center !justify-center"
      />

      <Space size={12} style={{ marginLeft: "auto" }}>
        <Dropdown
          menu={{ items: menuItems }}
          trigger={["click"]}
          placement="bottomRight"
        >
          <Button
            type="text"
            aria-label="User menu"
            className="!px-2 !py-1.5 !h-auto hover:!bg-slate-50 !rounded-lg transition-colors"
          >
            <UserProfileCard user={user} size="small" />
          </Button>
        </Dropdown>

        <Button
          type="primary"
          danger
          icon={<LogoutOutlined />}
          onClick={handleLogout}
          aria-label="Logout"
          className="!hidden md:!inline-flex"
        >
          Logout
        </Button>
      </Space>
    </AntHeader>
  );
}
