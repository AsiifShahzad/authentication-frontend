import { useEffect, useState } from "react";
import { Spin, Row, Col } from "antd";

export default function AppInitializer({ children }) {
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Wait for localStorage to be hydrated (zustand persist middleware)
    // Add a small delay to ensure store is ready
    const timer = setTimeout(() => {
      setIsInitialized(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  if (!isInitialized) {
    return (
      <Row align="middle" justify="center" className="min-h-screen">
        <Col>
          <Spin size="large" description="Loading..." />
        </Col>
      </Row>
    );
  }

  return children;
}
