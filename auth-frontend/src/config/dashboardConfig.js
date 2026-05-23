import {
  InfoCircleOutlined,
  SettingOutlined,
  SafetyCertificateOutlined,
  BookOutlined,
  IdcardOutlined,
  FileDoneOutlined,
  ClockCircleOutlined,
  CalendarOutlined,
  UserOutlined,
} from "@ant-design/icons";

export const dashboardConfig = {
  doctor: {
    approved: [
      {
        key: "home",
        label: "Dashboard",
        icon: InfoCircleOutlined,
        path: "/dashboard/doctor/home",
      },
      {
        key: "appointments",
        label: "Appointments",
        icon: CalendarOutlined,
        path: "/dashboard/doctor/appointments",
      },
      {
        key: "patients",
        label: "Patients",
        icon: UserOutlined,
        path: "/dashboard/doctor/patients",
      },
      {
        key: "settings",
        label: "Settings",
        icon: SettingOutlined,
        path: "/dashboard/doctor/settings",
      },
    ],

    onboarding: [
      {
        key: "profile",
        label: "Profile",
        icon: IdcardOutlined,
        path: "/dashboard/doctor/onboarding/profile",
      },
      {
        key: "education",
        label: "Education",
        icon: BookOutlined,
        path: "/dashboard/doctor/onboarding/education",
      },
      {
        key: "certifications",
        label: "Certifications",
        icon: SafetyCertificateOutlined,
        path: "/dashboard/doctor/onboarding/certifications",
      },
      {
        key: "review",
        label: "Review",
        icon: FileDoneOutlined,
        path: "/dashboard/doctor/onboarding/review",
      },
      {
        key: "pending",
        label: "Pending Approval",
        icon: ClockCircleOutlined,
        path: "/dashboard/doctor/pending-approval",
      },
    ],
  },

  patient: {
    approved: [
      {
        key: "home",
        label: "Dashboard",
        icon: InfoCircleOutlined,
        path: "/dashboard/patient/home",
      },
      {
        key: "appointments",
        label: "My Appointments",
        icon: CalendarOutlined,
        path: "/dashboard/patient/appointments",
      },
      {
        key: "settings",
        label: "Settings",
        icon: SettingOutlined,
        path: "/dashboard/patient/settings",
      },
    ],
  },
};