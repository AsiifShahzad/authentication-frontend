import { useState, useCallback } from "react";
import { Layout, Drawer } from "antd";
import {
  useNavigate,
  useLocation,
  Outlet,
  useParams,
} from "react-router-dom";

import Header from "../../components/layout/DashboardLayout/Header";
import Sidebar from "../../components/layout/DashboardLayout/Sidebar";

import { useAuthStore } from "../../store/authStore";
import useResponsive from "../../hooks/useResponsive";

import {
  getDashboardSectionPath,
  normalizeRole,
  getCurrentDashboardPage,
} from "../../utils/routeHelpers";

const { Content } = Layout;

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();

  const userRole = useAuthStore(
    (s) => s.user?.role
  );

  const role = normalizeRole(
    userRole || params.role
  );

  const isMobile = useResponsive();

  const [sidebarCollapsed, setSidebarCollapsed] =
    useState(false);

  const [sidebarDrawerOpen, setSidebarDrawerOpen] =
    useState(false);

  const currentPage = getCurrentDashboardPage(
    location.pathname
  );

  /**
   * Open mobile sidebar
   */
  const handleMenuClick = useCallback(() => {
    setSidebarDrawerOpen(true);
  }, []);

  /**
   * SAFE NAVIGATION WRAPPER
   * (keeps routing consistent across app)
   */
  const handleNavigate = (page) => {
    setSidebarDrawerOpen(false);

    const path = getDashboardSectionPath(
      role,
      page
    );

    navigate(path);
  };

  return (
    <Layout className="!h-screen !overflow-hidden !bg-slate-50">

      {/* Desktop Sidebar */}
      {!isMobile && (
        <Sidebar
          collapsed={sidebarCollapsed}
          onCollapse={setSidebarCollapsed}
          isMobile={false}
          role={role}
          currentPage={currentPage}
          onNavigate={handleNavigate}
        />
      )}

      {/* Mobile Sidebar */}
      {isMobile && (
        <Drawer
          placement="left"
          open={sidebarDrawerOpen}
          onClose={() =>
            setSidebarDrawerOpen(false)
          }
          closeIcon={null}
          width={260}
          styles={{
            body: { padding: 0 },
          }}
        >
          <Sidebar
            collapsed={false}
            onCollapse={() =>
              setSidebarDrawerOpen(false)
            }
            isMobile={true}
            role={role}
            currentPage={currentPage}
            onNavigate={handleNavigate}
          />
        </Drawer>
      )}

      {/* Main Layout */}
      <Layout className="!flex-1 !flex !flex-col !min-h-0 !overflow-hidden !bg-slate-50">

        {/* Header */}
        <Header
          onMenuClick={handleMenuClick}
          role={role}
        />

        {/* Page Content */}
        <Content className="!flex-1 !overflow-y-auto">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}