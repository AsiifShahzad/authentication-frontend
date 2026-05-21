import { Layout, Menu } from "antd";
import {
  InfoCircleOutlined,
  SettingOutlined,
  SafetyCertificateOutlined,
} from "@ant-design/icons";

const { Sider } = Layout;

export default function Sidebar({
  collapsed,
  onCollapse,
  isMobile,
  currentPage,
  role,
  onNavigate,
}) {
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
        borderRight: "1px solid #f1f5f9",
        ...(isMobile
          ? {}
          : {
              height: "100vh",
              position: "sticky",
              top: 0,
              alignSelf: "flex-start",
              overflowY: "auto",
              flexShrink: 0,
            }),
      }}
      trigger={null}
      className={
        isMobile ? "!fixed !left-0 !top-0 !h-screen !z-40 !shadow-xl" : ""
      }
    >
      <div
        className={`flex items-center border-b border-slate-100 ${
          collapsed ? "justify-center p-4" : "gap-2.5 px-5 py-5"
        }`}
      >
        <div className="w-9 h-9 shrink-0 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-md shadow-blue-500/20">
          <SafetyCertificateOutlined className="text-white text-base" />
        </div>
        {!collapsed && (
          <div>
            <h2 className="text-base font-bold text-slate-900 m-0 leading-tight">
              MyApp
            </h2>
            <p className="text-xs text-slate-400 m-0 mt-0.5">
              {role === "doctor" ? "Doctor Dashboard" : "Patient Dashboard"}
            </p>
          </div>
        )}
      </div>

      <Menu
        mode="inline"
        selectedKeys={[currentPage]}
        items={menuItems}
        className="!border-r-0 !px-2 !pt-3"
        style={{ background: "transparent" }}
      />
    </Sider>
  );
}
