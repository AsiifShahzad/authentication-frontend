import { Layout, Button, Dropdown, Space } from "antd";
import { LogoutOutlined, MenuOutlined, UserOutlined, SafetyCertificateOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useAuthStore, authActions } from "../../../store/authStore";
import { notificationActions } from "../../../store/notificationStore";
import UserProfileCard from "../../profile/UserProfileCard";

const { Header: AntHeader } = Layout;

export default function Header({ onMenuClick }) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const handleLogout = () => {
    // Show logout success message first
    notificationActions.showSuccess("Logged out successfully!");

    // Then clear auth state and navigate home
    setTimeout(() => {
      authActions.logout();
      navigate("/");
    }, 500);
  };

  const menuItems = [
    {
      key: "profile",
      label: "View Profile",
      disabled: true,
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
      className="!bg-white !px-6 !py-0 !shadow-sm flex items-center justify-between sticky top-0 z-50"
      style={{
        height: 70,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      {/* Left: Menu Icon for Mobile */}
      <Button
        type="text"
        icon={<MenuOutlined style={{ fontSize: 18 }} />}
        onClick={onMenuClick}
        aria-label="Open navigation menu"
        className="!hidden md:!flex lg:!hidden"
      />

      {/* Center: Logo + App Name */}
      <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}
        >
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
          <SafetyCertificateOutlined className="text-white text-lg" />
        </div>
        <span className="font-extrabold text-xl tracking-tight text-slate-950">MyApp</span>
      </div>

      {/* Right: User Profile & Logout */}
      <Space size={16} style={{ marginLeft: "auto" }}>
        {/* Profile Dropdown */}
        <Dropdown
          menu={{ items: menuItems }}
          trigger={["click"]}
          placement="bottomRight"
        >
          <Button
            type="text"
            aria-label="User menu"
            className="!p-2 !h-auto hover:!bg-gray-100 rounded-lg transition"
          >
            <UserProfileCard user={user} size="small" />
          </Button>
        </Dropdown>

        {/* Desktop Logout Button */}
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
