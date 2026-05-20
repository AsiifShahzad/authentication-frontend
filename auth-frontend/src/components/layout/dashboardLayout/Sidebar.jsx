import { Layout, Menu } from "antd";
import { InfoCircleOutlined, SettingOutlined } from "@ant-design/icons";

const { Sider } = Layout;

export default function Sidebar({ collapsed, onCollapse, isMobile, currentPage, onNavigate }) {
  const menuItems = [
    {
      key: "about",
      icon: <InfoCircleOutlined />,
      label: "About",
      onClick: () => onNavigate("about"),
    },
    {
      key: "settings",
      icon: <SettingOutlined />,
      label: "Settings",
      onClick: () => onNavigate("settings"),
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
        selectedKeys={[currentPage]}
        items={menuItems}
        className="!border-r-0"
      />
    </Sider>
  );
}
