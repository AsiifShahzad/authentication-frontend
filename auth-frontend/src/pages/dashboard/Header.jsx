import { Layout, Button, Dropdown, Space } from "antd";
import { LogoutOutlined, MenuOutlined, UserOutlined } from "@ant-design/icons";
import { useAuthStore } from "../../store/authStore";
import UserProfileCard from "../../components/profile/UserProfileCard";

const { Header: AntHeader } = Layout;

export default function Header({ onMenuClick }) {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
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

      {/* Right: User Profile & Logout */}
      <Space size={16} style={{ marginLeft: "auto" }}>
        {/* Profile Dropdown - Accessible Button */}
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
