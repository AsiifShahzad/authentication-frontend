import { Layout, Menu } from "antd";
import { SafetyCertificateOutlined } from "@ant-design/icons";

import { useAuthStore } from "../../../store/authStore";
import { dashboardConfig } from "../../../config/dashboardConfig";

const { Sider } = Layout;

export default function Sidebar({
  collapsed,
  onCollapse,
  isMobile,
  role,
  onNavigate,
}) {
  const user = useAuthStore((s) => s.user);

  const status = user?.doctorOnboardingStatus;
  const isDoctor = role === "doctor";

  const isOnboarding =
    isDoctor &&
    status !== "approved";

  const menuItems =
    isOnboarding
      ? dashboardConfig.doctor.onboarding
      : dashboardConfig[role].approved;

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      onCollapse={onCollapse}
      width={250}
      breakpoint="lg"
      collapsedWidth={0}
      trigger={null}
      style={{
        backgroundColor: "#fff",
        borderRight: "1px solid #f1f5f9",
      }}
    >
      {/* HEADER */}
      <div className="flex items-center gap-2 px-5 py-5 border-b">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center">
          <SafetyCertificateOutlined className="text-white" />
        </div>

        {!collapsed && (
          <div>
            <h2 className="font-bold text-slate-900">
              MediCare
            </h2>
            <p className="text-xs text-slate-400">
              {isDoctor
                ? isOnboarding
                  ? "Doctor Onboarding"
                  : "Doctor Dashboard"
                : "Patient Dashboard"}
            </p>
          </div>
        )}
      </div>

      {/* MENU */}
      <Menu
        mode="inline"
        selectedKeys={[null]}
        items={menuItems.map((item) => ({
          key: item.key,
         icon: <item.icon />,
          label: item.label,
          onClick: () =>
            onNavigate(item.key),
        }))}
        className="!border-r-0 !px-2 !pt-3"
      />
    </Sider>
  );
}