import { useState, useCallback } from "react";
import { Layout, Drawer } from "antd";
import { useMediaQuery } from "react-responsive";
import { Outlet } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";

const { Content } = Layout;

export default function Dashboard() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarDrawerOpen, setSidebarDrawerOpen] = useState(false);
  
  // Use single responsive hook to avoid conflicts
  const isMobile = useMediaQuery({ maxWidth: 1024 });

  const handleMenuClick = useCallback(() => {
    setSidebarDrawerOpen(true);
  }, []);

  return (
    <Layout className="!min-h-screen !bg-gray-50">
      {/* Desktop Sidebar - visible only on lg+ screens */}
      {!isMobile && (
        <Sidebar
          collapsed={sidebarCollapsed}
          onCollapse={setSidebarCollapsed}
          isMobile={false}
        />
      )}

      {/* Mobile Drawer Sidebar - visible only on md- screens */}
      {isMobile && (
        <Drawer
          onClose={() => setSidebarDrawerOpen(false)}
          open={sidebarDrawerOpen}
          closeIcon={null}
          placement="left"
          width={250}
          bodyStyle={{ padding: 0 }}
        >
          <Sidebar
            collapsed={false}
            onCollapse={() => setSidebarDrawerOpen(false)}
            isMobile={true}
          />
        </Drawer>
      )}

      {/* Main Content Layout */}
      <Layout className="!bg-gray-50">
        {/* Header */}
        <Header onMenuClick={handleMenuClick} />

        {/* Page Content */}
        <Content className="!bg-gray-50 !overflow-auto">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
