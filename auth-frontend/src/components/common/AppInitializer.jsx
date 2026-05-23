import { useEffect, useState } from "react";
import { Spin, Row, Col } from "antd";

import { useAuthStore } from "../../store/authStore";
import { useDoctorOnboardingStore } from "../../store/doctorOnboardingStore";

export default function AppInitializer({ children }) {
  const [isInitialized, setIsInitialized] =
    useState(false);

  const user = useAuthStore(
    (s) => s.user
  );

  const initOnboarding =
    useDoctorOnboardingStore(
      (s) => s.init
    );

  useEffect(() => {
    const timer = setTimeout(() => {
      /**
       * Initialize onboarding ONLY for doctors
       * after auth is hydrated
       */
      if (user?.role === "doctor") {
        initOnboarding();
      }

      setIsInitialized(true);
    }, 100);

    return () => clearTimeout(timer);
  }, [user]);

  if (!isInitialized) {
    return (
      <Row
        align="middle"
        justify="center"
        className="min-h-screen"
      >
        <Col>
          <Spin
            size="large"
            description="Loading..."
          />
        </Col>
      </Row>
    );
  }

  return children;
}