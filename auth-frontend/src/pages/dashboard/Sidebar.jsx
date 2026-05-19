import { Layout, Menu } from "antd";
import { InfoCircleOutlined, SettingOutlined } from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom";

const { Sider } = Layout;

export default function Sidebar({ collapsed, onCollapse, isMobile }) {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      key: "/dashboard/about",
      icon: <InfoCircleOutlined />,
      label: "About",
      onClick: () => navigate("/dashboard/about"),
    },
    {
      key: "/dashboard/settings",
      icon: <SettingOutlined />,
      label: "Settings",
      onClick: () => navigate("/dashboard/settings"),
    },
  ];

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      onCollapse={onCollapse}
      width={250}
      breakpoint="lg"
      collapsedWidth={0}
      style={{
        backgroundColor: "#fff",
        borderRight: "1px solid #f0f0f0",
      }}
      trigger={null}
      className={isMobile ? "!fixed !left-0 !top-0 !h-screen !z-40 !shadow-lg" : ""}
    >
      {/* Logo/Branding */}
      <div className="p-6 border-b">
        <h2 className="text-lg font-bold text-primary m-0">Dashboard</h2>
      </div>

      {/* Menu */}
      <Menu
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        className="!border-r-0"
      />
    </Sider>
  );
}
