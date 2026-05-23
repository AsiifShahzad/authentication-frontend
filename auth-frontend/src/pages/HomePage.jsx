import { Button } from "antd";
import {
  LoginOutlined,
  UserAddOutlined,
  HeartFilled,
  ArrowRightOutlined,
  CalendarOutlined,
  MedicineBoxOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {/* Header */}
      <header className="w-full flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-md border-b border-slate-200 fixed top-0 left-0 z-50">
        {/* Logo */}
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => navigate("/")}
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <HeartFilled className="text-white text-lg" />
          </div>

          <div>
            <h1 className="font-extrabold text-xl leading-none text-slate-900">
              MediCare
            </h1>
            <p className="text-[11px] text-slate-500 tracking-wide">
              Doctor Appointment System
            </p>
          </div>
        </div>

        {/* Header Buttons */}
        <div className="flex items-center gap-3">
          {/* Login Button */}
          <Button
            size="large"
            icon={<LoginOutlined />}
            onClick={() => navigate("/auth/login")}
            className="h-10 px-5 rounded-xl border-slate-300 text-slate-700 hover:border-cyan-500 hover:text-cyan-600"
          >
            Login
          </Button>

          {/* Register Button */}
          <Button
            type="primary"
            icon={<ArrowRightOutlined />}
            onClick={() => navigate("/auth/signup")}
            className="!bg-gradient-to-r !from-cyan-500 !to-blue-600 hover:!from-cyan-600 hover:!to-blue-700 !border-none h-10 px-5 rounded-xl font-medium shadow-lg shadow-cyan-500/20"
          >
            Register
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-36 pb-24 px-6 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute top-10 left-10 w-80 h-80 bg-cyan-300/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-300/20 rounded-full blur-3xl animate-pulse" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-14 items-center relative z-10">
          {/* Left Side */}
          <div className="lg:col-span-6 space-y-8">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-cyan-50 border border-cyan-100 text-cyan-700 px-4 py-2 rounded-full text-sm font-medium">
              <MedicineBoxOutlined />
              Trusted Healthcare Platform
            </div>

            {/* Heading */}
            <div className="space-y-5">
              <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight leading-tight text-slate-900">
                Book Doctor Appointments
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-blue-600">
                  Anytime, Anywhere
                </span>
              </h1>

              <p className="text-lg text-slate-600 max-w-xl leading-relaxed">
                Connect patients with trusted doctors, manage appointments
                easily, and access healthcare services with a seamless digital
                experience.
              </p>
            </div>

            {/* Get Started Button */}
            <div className="flex flex-wrap gap-4">
              <Button
                type="primary"
                size="large"
                icon={<UserAddOutlined />}
                onClick={() => navigate("/auth/signup")}
                className="!bg-gradient-to-r !from-cyan-500 !to-blue-600 hover:!from-cyan-600 hover:!to-blue-700 !border-none h-12 px-8 rounded-xl text-base font-medium shadow-xl shadow-cyan-500/20"
              >
                Get Started
              </Button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6">
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition">
                <CalendarOutlined className="text-2xl text-cyan-600 mb-3" />
                <h3 className="font-semibold text-slate-900">
                  Easy Scheduling
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Book appointments in seconds.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition">
                <TeamOutlined className="text-2xl text-blue-600 mb-3" />
                <h3 className="font-semibold text-slate-900">
                  Verified Doctors
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Consult experienced specialists.
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition">
                <MedicineBoxOutlined className="text-2xl text-emerald-600 mb-3" />
                <h3 className="font-semibold text-slate-900">
                  Secure Records
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Safe and private patient data.
                </p>
              </div>
            </div>
          </div>

          {/* Right Side */}
          <div className="lg:col-span-6">
            <div className="relative bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden">
              {/* Top Bar */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>

                <div className="text-sm text-slate-500 font-medium">
                  MediCare Dashboard
                </div>
              </div>

              {/* Dashboard Mockup */}
              <div className="p-6 space-y-5">
                {/* Appointment Card */}
                <div className="bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-cyan-100 text-sm">
                        Upcoming Appointment
                      </p>
                      <h2 className="text-2xl font-bold mt-2">
                        Dr. Sarah Ahmed
                      </h2>
                      <p className="text-cyan-100 mt-1">
                        Cardiologist Specialist
                      </p>
                    </div>

                    <div className="bg-white/20 p-3 rounded-xl backdrop-blur-md">
                      <CalendarOutlined className="text-2xl" />
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between bg-white/10 rounded-xl px-4 py-3 backdrop-blur-sm">
                    <div>
                      <p className="text-xs text-cyan-100">Date</p>
                      <p className="font-semibold">24 May 2026</p>
                    </div>

                    <div>
                      <p className="text-xs text-cyan-100">Time</p>
                      <p className="font-semibold">10:30 AM</p>
                    </div>

                    <div>
                      <p className="text-xs text-cyan-100">Status</p>
                      <p className="font-semibold text-emerald-200">
                        Confirmed
                      </p>
                    </div>
                  </div>
                </div>

                {/* Doctors List */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-slate-800">
                      Available Doctors
                    </h3>

                    <span className="text-sm text-cyan-600 cursor-pointer">
                      View All
                    </span>
                  </div>

                  {[
                    {
                      name: "Dr. Ali Hassan",
                      field: "Dentist",
                    },
                    {
                      name: "Dr. Ayesha Noor",
                      field: "Dermatologist",
                    },
                    {
                      name: "Dr. Bilal Khan",
                      field: "Neurologist",
                    },
                  ].map((doctor, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-slate-50 border border-slate-100 rounded-2xl p-4 hover:shadow-md transition"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold">
                          {doctor.name.charAt(0)}
                        </div>

                        <div>
                          <h4 className="font-semibold text-slate-900">
                            {doctor.name}
                          </h4>
                          <p className="text-sm text-slate-500">
                            {doctor.field}
                          </p>
                        </div>
                      </div>

                      <Button
                        type="primary"
                        size="small"
                        className="!bg-cyan-500 hover:!bg-cyan-600 !border-none rounded-lg"
                      >
                        Book
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
<footer className="bg-white border-t border-slate-200 mt-20">
  <div className="max-w-7xl mx-auto px-6 py-10">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      
      {/* Brand */}
      <div>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center">
            <HeartFilled className="text-white" />
          </div>
          <h2 className="font-bold text-lg">MediCare</h2>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">
          A modern doctor appointment system connecting patients with trusted healthcare professionals.
        </p>
      </div>

      {/* Quick Links */}
      <div>
        <h3 className="font-semibold text-slate-800 mb-3">Quick Links</h3>
        <ul className="space-y-2 text-sm text-slate-600">
          <li className="hover:text-cyan-600 cursor-pointer" onClick={() => navigate("/auth/login")}>
            Login
          </li>
          <li className="hover:text-cyan-600 cursor-pointer" onClick={() => navigate("/auth/signup")}>
            Register
          </li>
          <li className="hover:text-cyan-600 cursor-pointer">
            Find Doctors
          </li>
          <li className="hover:text-cyan-600 cursor-pointer">
            About Us
          </li>
        </ul>
      </div>

      {/* Contact */}
      <div>
        <h3 className="font-semibold text-slate-800 mb-3">Contact</h3>
        <p className="text-sm text-slate-600">
          support@medicare.com
        </p>
        <p className="text-sm text-slate-600 mt-1">
          +92 300 0000000
        </p>
        <p className="text-sm text-slate-600 mt-1">
          Punjab, Pakistan
        </p>
      </div>
    </div>

    {/* Bottom Bar */}
    <div className="mt-10 border-t border-slate-200 pt-6 flex flex-col md:flex-row items-center justify-between text-sm text-slate-500">
      <p>© {new Date().getFullYear()} MediCare. All rights reserved.</p>

      <p className="mt-2 md:mt-0">
        Built with ❤️ for better healthcare access
      </p>
    </div>
  </div>
</footer>
    </div>
  );
}