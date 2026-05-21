import { useState, useCallback, useEffect } from "react";
import { Layout, Drawer } from "antd";
import { useNavigate, useLocation, Outlet, useParams } from "react-router-dom";
import Header from "../../components/layout/dashboardLayout/Header";
import Sidebar from "../../components/layout/dashboardLayout/Sidebar";
import { useAuthStore } from "../../store/authStore";
import { getDashboardSectionPath, normalizeRole } from "../../utils/routeHelpers";

const { Content } = Layout;

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarDrawerOpen, setSidebarDrawerOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const role = normalizeRole(useAuthStore((s) => s.user?.role || params.role));

  // Derive current page directly from URL path
  const pathParts = location.pathname.split("/").filter(Boolean);
  const currentPage = pathParts[2] || "about";

  // Custom media query hook without external dependencies
  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 1024px)");

    // Set initial value
    setIsMobile(mediaQuery.matches);

    // Listen for changes
    const handleChange = (e) => {
      setIsMobile(e.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const handleMenuClick = useCallback(() => {
    setSidebarDrawerOpen(true);
  }, []);

  const handleNavigate = (page) => {
    setSidebarDrawerOpen(false);
    navigate(getDashboardSectionPath(role, page));
  };

  return (
    <Layout className="!h-screen !overflow-hidden !bg-slate-50">
      {/* Desktop Sidebar - visible only on lg+ screens */}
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

      {/* Mobile Drawer Sidebar - visible only on md- screens */}
      {isMobile && (
        <Drawer
          onClose={() => setSidebarDrawerOpen(false)}
          open={sidebarDrawerOpen}
          closeIcon={null}
          placement="left"
          size={250}
          styles={{ body: { padding: 0 } }}
        >
          <Sidebar
            collapsed={false}
            onCollapse={() => setSidebarDrawerOpen(false)}
            isMobile={true}
            currentPage={currentPage}
            role={role}
            onNavigate={handleNavigate}
          />
        </Drawer>
      )}

      {/* Main Content Layout */}
      <Layout className="!flex-1 !flex !flex-col !min-h-0 !min-w-0 !overflow-hidden !bg-slate-50">
        {/* Header */}
        <Header onMenuClick={handleMenuClick} role={role} />

        {/* Page Content */}
        <Content className="!flex-1 !min-h-0 !overflow-y-auto !bg-slate-50">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
