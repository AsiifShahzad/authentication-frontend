import { useState, useCallback } from "react";

import {
  Layout,
  Drawer,
} from "antd";

import {
  useNavigate,
  useLocation,
  Outlet,
  useParams,
} from "react-router-dom";

import Header from "../../layout/DashboardLayout/Header";
import Sidebar from "../../layout/DashboardLayout/Sidebar";

import { useAuthStore } from "../../../store/authStore";

import useResponsive from "../../../hooks/useResponsive";

import {
  getDashboardSectionPath,
  normalizeRole,
  getCurrentDashboardPage,
} from "../../../utils/routeHelpers";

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

  const [sidebarCollapsed, setSidebarCollapsed] =
    useState(false);

  const [sidebarDrawerOpen, setSidebarDrawerOpen] =
    useState(false);

  const isMobile = useResponsive();

  const currentPage =
    getCurrentDashboardPage(
      location.pathname
    );

  /**
   * Open Mobile Sidebar
   */
  const handleMenuClick = useCallback(() => {
    setSidebarDrawerOpen(true);
  }, []);

  /**
   * Navigate Dashboard Pages
   */
  const handleNavigate = (page) => {
    setSidebarDrawerOpen(false);

    navigate(
      getDashboardSectionPath(role, page)
    );
  };

  return (
    <Layout className="!h-screen !overflow-hidden !bg-slate-50">
      {/* Desktop Sidebar */}
      {!isMobile && (
        <Sidebar
          collapsed={sidebarCollapsed}
          onCollapse={setSidebarCollapsed}
          isMobile={false}
          currentPage={currentPage}
          role={role}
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
          width={250}
          styles={{
            body: {
              padding: 0,
            },
          }}
        >
          <Sidebar
            collapsed={false}
            onCollapse={() =>
              setSidebarDrawerOpen(false)
            }
            isMobile={true}
            currentPage={currentPage}
            role={role}
            onNavigate={handleNavigate}
          />
        </Drawer>
      )}

      {/* Main Layout */}
      <Layout className="!flex-1 !flex !flex-col !min-h-0 !min-w-0 !overflow-hidden !bg-slate-50">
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