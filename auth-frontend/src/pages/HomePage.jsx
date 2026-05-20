import { Button } from "antd";
import { LoginOutlined, UserAddOutlined, SafetyCertificateOutlined, ArrowRightOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col items-center justify-center">
      {/* Header */}
      <header className="w-full flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-md border-b border-slate-100 fixed top-0 left-0">
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}
          style={{ fontFamily: "'Inter', sans-serif" }}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
            <SafetyCertificateOutlined className="text-white text-lg" />
          </div>
          <span className="font-extrabold text-xl tracking-tight text-slate-950">MyApp</span>
        </div>
        <Button type="primary" icon={<ArrowRightOutlined />} onClick={() => navigate('/auth/signup')} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white">
          Register
        </Button>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/50 via-indigo-50/20 to-white pt-16 pb-20 px-6">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl -z-10 animate-pulse duration-[8s]" />
        <div className="absolute bottom-10 right-20 w-80 h-80 bg-purple-400/10 rounded-full blur-3xl -z-10 animate-pulse duration-[6s]" />
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left content */}
          <div className="lg:col-span-6 text-left space-y-6">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight mb-4">
              Welcome to MyApp
            </h1>
            <p className="text-lg text-slate-600 max-w-xl">
              Secure, fast, and developer‑friendly authentication for your applications.
            </p>
            <Button type="primary" size="large" icon={<ArrowRightOutlined />} onClick={() => navigate('/auth/signup')} className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 h-12 px-7 rounded-lg text-base text-white">
              Get Started Free
            </Button>
          </div>
          {/* Right mockup (coding image placeholder) */}
          <div className="lg:col-span-6 w-full">
            <div className="bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl p-5 sm:p-6 relative overflow-hidden">
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs px-3 py-1 rounded-full absolute top-5 right-5 backdrop-blur-md flex items-center gap-1.5 font-mono shadow-md">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                API Status: 200 OK
              </div>
              {/* Placeholder for coding image */}
              <img src="https://via.placeholder.com/400x300?text=Code+Preview" alt="Code preview" className="w-full h-auto rounded" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
