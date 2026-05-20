import { useState } from "react";
import { Button, Tag, Switch } from "antd";
import {
  LoginOutlined,
  UserAddOutlined,

  KeyOutlined,
  LockOutlined,
  SettingOutlined,
  CheckCircleOutlined,
  ArrowRightOutlined,
  SafetyCertificateOutlined,
  GlobalOutlined,
  ThunderboltOutlined,
  DoubleRightOutlined
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const navigate = useNavigate();
  const [activeConsoleTab, setActiveConsoleTab] = useState("request");

  // Interactive Security Shield states
  const [mfaEnabled, setMfaEnabled] = useState(true);
  const [geoFencing, setGeoFencing] = useState(true);
  const [rateLimiting, setRateLimiting] = useState(true);

  // Mock console payloads for the hero section
  const consolePayloads = {
    request: `{
  "action": "user.login",
  "timestamp": "${new Date().toISOString().split("T")[0]}T21:33:00Z",
  "payload": {
    "email": "developer@secureauth.com",
    "mfa_verified": true,
    "ip_address": "198.51.100.42"
  }
}`,
    token: `{
  "token_type": "Bearer",
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c3JfNzZh...",
  "expires_in": 3600,
  "scope": "read:profile write:settings"
}`,
    user: `{
  "user": {
    "id": "usr_7f8a9b2c",
    "name": "Alex Mercer",
    "role": "Administrator",
    "email_verified": true,
    "security_level": "Optimal"
  }
}`
  };

  // Helper to color-code syntax highlight the mock JSON inside the console card
  const highlightJson = (jsonString) => {
    if (!jsonString) return null;
    return jsonString.split("\n").map((line, idx) => {
      const match = line.match(/^(\s*)(".*?")(\s*:\s*)(.*)$/);
      if (match) {
        const indent = match[1];
        const key = match[2];
        const colon = match[3];
        const val = match[4];

        let valSpan = <span className="text-slate-300">{val}</span>;
        if (val.trim().startsWith('"')) {
          valSpan = <span className="text-emerald-400">{val}</span>;
        } else if (val.trim().includes("true") || val.trim().includes("false")) {
          valSpan = <span className="text-amber-400 font-bold">{val}</span>;
        } else if (!isNaN(parseInt(val.trim()))) {
          valSpan = <span className="text-purple-400">{val}</span>;
        }

        return (
          <div key={idx} className="font-mono text-xs leading-5">
            <span className="text-slate-500">{indent}</span>
            <span className="text-blue-400">{key}</span>
            <span className="text-slate-400">{colon}</span>
            {valSpan}
          </div>
        );
      }
      return (
        <div key={idx} className="font-mono text-xs leading-5 text-slate-400">
          {line}
        </div>
      );
    });
  };

  // Calculate dynamic security shield status
  const getSecurityScore = () => {
    let activeCount = 0;
    if (mfaEnabled) activeCount++;
    if (geoFencing) activeCount++;
    if (rateLimiting) activeCount++;

    if (activeCount === 3) {
      return {
        score: "100%",
        text: "Optimal Protection",
        color: "text-emerald-500",
        bgColor: "bg-emerald-500/10",
        borderColor: "border-emerald-500/20",
        glow: "shadow-emerald-500/20",
        statusColor: "success"
      };
    }
    if (activeCount === 2) {
      return {
        score: "70%",
        text: "High Security",
        color: "text-blue-500",
        bgColor: "bg-blue-500/10",
        borderColor: "border-blue-500/20",
        glow: "shadow-blue-500/20",
        statusColor: "processing"
      };
    }
    if (activeCount === 1) {
      return {
        score: "35%",
        text: "Basic Security",
        color: "text-amber-500",
        bgColor: "bg-amber-500/10",
        borderColor: "border-amber-500/20",
        glow: "shadow-amber-500/20",
        statusColor: "warning"
      };
    }
    return {
      score: "0%",
      text: "Vulnerable Portal",
      color: "text-red-500",
      bgColor: "bg-red-500/10",
      borderColor: "border-red-500/20",
      glow: "shadow-red-500/20",
      statusColor: "error"
    };
  };

  const securityStatus = getSecurityScore();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      {/* 1. Header (Navbar) */}
      <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate("/")}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
              <SafetyCertificateOutlined className="text-white text-lg" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-slate-950">
              Secure<span className="text-blue-600">Auth</span>
            </span>
          </div>

          {/* Navigation Links - Desktop */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
            <a href="#features" className="hover:text-blue-600 transition-colors">
              Features
            </a>
            <a href="#playground" className="hover:text-blue-600 transition-colors">
              Security Shield
            </a>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-blue-600 transition-colors">
              Developers
            </a>
            <a href="#pricing" className="hover:text-blue-600 transition-colors">
              Pricing
            </a>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/auth/login")}
              className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors cursor-pointer focus:outline-none"
            >
              Sign In
            </button>
            <Button
              type="primary"
              icon={<UserAddOutlined />}
              onClick={() => navigate("/auth/signup")}
              className="bg-blue-600 hover:bg-blue-700 shadow-md border-0 h-10 px-5 rounded-lg font-semibold flex items-center gap-1.5"
            >
              Register
            </Button>
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/50 via-indigo-50/20 to-white pt-16 pb-20 px-6">
        {/* Floating background design accents */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400/10 rounded-full blur-3xl -z-10 animate-pulse duration-[8s]" />
        <div className="absolute bottom-10 right-20 w-80 h-80 bg-purple-400/10 rounded-full blur-3xl -z-10 animate-pulse duration-[6s]" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Hero Left Content */}
          <div className="lg:col-span-6 text-left">
            <div className="mb-5 inline-flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-100 rounded-full text-blue-700 text-xs font-bold shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping" />
              <span>v2.0 Security Protocols Live</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15] mb-6">
              Secure Authentication. <br />
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Built for Developers.
              </span>
            </h1>
            <p className="text-lg text-slate-600 mb-8 leading-relaxed max-w-xl">
              Integrate robust user verification, password recovery, secure cookie sessions, and multi-factor safety parameters into your apps in minutes. Fully optimized, secure by default.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
              <Button
                type="primary"
                size="large"
                icon={<ArrowRightOutlined />}
                onClick={() => navigate("/auth/signup")}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 h-12 px-7 rounded-lg text-base shadow-lg shadow-blue-500/25 border-0 flex items-center justify-center font-bold"
              >
                Get Started Free
              </Button>
              <button
                onClick={() => navigate("/auth/login")}
                className="h-12 px-7 rounded-lg text-base border border-slate-200 text-slate-700 hover:text-blue-600 hover:border-blue-600 flex items-center justify-center font-semibold bg-white transition-all hover:shadow-sm"
              >
                Sign In to Portal
              </button>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-slate-400 font-semibold">
              <span className="flex items-center gap-1.5">
                <CheckCircleOutlined className="text-emerald-500 text-sm" /> No Credit Card Required
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircleOutlined className="text-emerald-500 text-sm" /> Integrated OTP & Email Alerts
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircleOutlined className="text-emerald-500 text-sm" /> SOC-2 Ready Hashing
              </span>
            </div>
          </div>

          {/* Hero Right Code Card Mockup */}
          <div className="lg:col-span-6 w-full">
            <div className="bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl p-5 sm:p-6 relative overflow-hidden">
              {/* Glassmorphism Floating Badge */}
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs px-3 py-1 rounded-full absolute top-5 right-5 backdrop-blur-md flex items-center gap-1.5 font-mono shadow-md">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>API Status: 200 OK</span>
              </div>

              {/* Console Window Controls */}
              <div className="flex items-center gap-2 mb-6">
                <span className="w-3 h-3 rounded-full bg-red-500/80" />
                <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
              </div>

              {/* Tab Toggles */}
              <div className="flex gap-1.5 border-b border-slate-800 pb-4 mb-4">
                <button
                  onClick={() => setActiveConsoleTab("request")}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono transition-all cursor-pointer ${
                    activeConsoleTab === "request"
                      ? "bg-slate-800 text-blue-400 font-bold border border-slate-700"
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  login_request.json
                </button>
                <button
                  onClick={() => setActiveConsoleTab("token")}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono transition-all cursor-pointer ${
                    activeConsoleTab === "token"
                      ? "bg-slate-800 text-blue-400 font-bold border border-slate-700"
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  access_token.jwt
                </button>
                <button
                  onClick={() => setActiveConsoleTab("user")}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono transition-all cursor-pointer ${
                    activeConsoleTab === "user"
                      ? "bg-slate-800 text-blue-400 font-bold border border-slate-700"
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  user_response.json
                </button>
              </div>

              {/* Code Display Area */}
              <div className="min-h-[180px] select-all overflow-x-auto bg-slate-900/50 p-4 rounded-xl border border-slate-900">
                <pre className="font-mono text-xs leading-relaxed text-slate-300">
                  {highlightJson(consolePayloads[activeConsoleTab])}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Features Section */}
      <section id="features" className="bg-white py-24 px-6 border-y border-slate-100 scroll-mt-16">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="max-w-3xl mx-auto text-center mb-16">
            <h2 className="text-xs uppercase tracking-widest font-extrabold text-blue-600 mb-3">
              Platform Capabilities
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
              Enterprise Hashing & Session Integrity
            </h3>
            <p className="text-base text-slate-500 max-w-xl mx-auto">
              Our authentication stack handles the heavy security operations so you can focus on building your main application logic.
            </p>
          </div>

          {/* Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Feature 1 */}
            <div className="bg-slate-50/70 hover:bg-white border border-slate-100 hover:border-blue-100 hover:shadow-xl hover:-translate-y-1 p-6 rounded-2xl transition-all duration-300 cursor-pointer group">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-600 mb-5 group-hover:scale-110 transition-transform duration-300">
              </div>
              <h4 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">
                MFA Authentication
              </h4>
              <p className="text-sm text-slate-500 leading-relaxed">
                Add an extra layer of protection with Time-based One-Time Passwords (TOTP) sent directly to user emails.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-slate-50/70 hover:bg-white border border-slate-100 hover:border-blue-100 hover:shadow-xl hover:-translate-y-1 p-6 rounded-2xl transition-all duration-300 cursor-pointer group">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 mb-5 group-hover:scale-110 transition-transform duration-300">
                <KeyOutlined className="text-xl" />
              </div>
              <h4 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">
                JWT State Management
              </h4>
              <p className="text-sm text-slate-500 leading-relaxed">
                Secure stateless user tokens signed with robust secrets, saving user credentials and session scopes efficiently.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-slate-50/70 hover:bg-white border border-slate-100 hover:border-blue-100 hover:shadow-xl hover:-translate-y-1 p-6 rounded-2xl transition-all duration-300 cursor-pointer group">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-600 mb-5 group-hover:scale-110 transition-transform duration-300">
                <LockOutlined className="text-xl" />
              </div>
              <h4 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">
                Cryptographic Hashing
              </h4>
              <p className="text-sm text-slate-500 leading-relaxed">
                User passwords are encrypted and checked using premium bcrypt standards, shielding them from raw database exposure.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-slate-50/70 hover:bg-white border border-slate-100 hover:border-blue-100 hover:shadow-xl hover:-translate-y-1 p-6 rounded-2xl transition-all duration-300 cursor-pointer group">
              <div className="w-12 h-12 rounded-xl bg-teal-500/10 flex items-center justify-center text-teal-600 mb-5 group-hover:scale-110 transition-transform duration-300">
                <SettingOutlined className="text-xl" />
              </div>
              <h4 className="text-lg font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">
                Quick Integration
              </h4>
              <p className="text-sm text-slate-500 leading-relaxed">
                Clean state handlers powered by Zustand coupled with an elegant UI library ensure simple client implementation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Interactive Playground Widget */}
      <section id="playground" className="bg-gradient-to-b from-white to-slate-50 py-24 px-6 scroll-mt-16">
        <div className="max-w-5xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-12">
            <h2 className="text-xs uppercase tracking-widest font-extrabold text-blue-600 mb-3">
              Interactive Shield Playground
            </h2>
            <h3 className="text-3xl font-extrabold text-slate-900 mb-4 tracking-tight">
              Test Security Shield Strengths
            </h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Toggle authentication features below and watch the defensive shield status adapt in real-time.
            </p>
          </div>

          {/* Interactive Widget Box */}
          <div className="bg-white border border-slate-150 rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
            {/* Control Panel */}
            <div className="p-8 border-b md:border-b-0 md:border-r border-slate-100 flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-slate-900 text-lg mb-2">Defensive Configurations</h4>
                <p className="text-xs text-slate-400 mb-6">Activate layers of threat prevention rules.</p>

                {/* Control Rows */}
                <div className="space-y-5">
                  <div className="flex items-center justify-between p-3 bg-slate-50/65 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
                    <div className="pr-4">
                      <div className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
                        <SafetyCertificateOutlined className="text-blue-600" /> Multi-Factor Auth (2FA)
                      </div>
                      <span className="text-xs text-slate-400">Forces 6-digit OTP verification.</span>
                    </div>
                    <Switch checked={mfaEnabled} onChange={setMfaEnabled} />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-50/65 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
                    <div className="pr-4">
                      <div className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
                        <GlobalOutlined className="text-indigo-600" /> IP Geo-Fencing
                      </div>
                      <span className="text-xs text-slate-400">Blocks logins from unrecognized countries.</span>
                    </div>
                    <Switch checked={geoFencing} onChange={setGeoFencing} />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-50/65 rounded-xl border border-slate-100 hover:border-slate-200 transition-colors">
                    <div className="pr-4">
                      <div className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
                        <ThunderboltOutlined className="text-purple-600" /> Smart Rate Limiting
                      </div>
                      <span className="text-xs text-slate-400">Blocks IPs with excessive failed requests.</span>
                    </div>
                    <Switch checked={rateLimiting} onChange={setRateLimiting} />
                  </div>
                </div>
              </div>

              {/* Dynamic Status Output Box */}
              <div className={`mt-8 p-4 rounded-xl border ${securityStatus.bgColor} ${securityStatus.borderColor} transition-all duration-300`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Security Index</span>
                  <span className={`text-base font-extrabold ${securityStatus.color}`}>{securityStatus.score}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Tag color={securityStatus.statusColor} className="border-0 font-bold px-2 py-0.5 rounded text-xs uppercase tracking-wide">
                    {securityStatus.text}
                  </Tag>
                </div>
              </div>
            </div>

            {/* Visualization Shield */}
            <div className="bg-slate-900 p-8 flex flex-col items-center justify-center min-h-[300px] relative overflow-hidden">
              {/* Background circular grids */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-56 h-56 border border-slate-850 rounded-full animate-pulse opacity-50" />
                <div className="w-72 h-72 border border-slate-850 rounded-full animate-pulse opacity-20" />
              </div>

              {/* Glowing Ambient Glow */}
              <div className={`absolute w-36 h-36 rounded-full bg-current opacity-10 blur-2xl transition-all duration-500 ${securityStatus.color}`} />

              {/* Interactive Shield */}
              <div className="relative z-10 flex flex-col items-center">
                <div className={`w-32 h-32 rounded-full border-2 border-dashed flex items-center justify-center mb-6 relative transition-all duration-500 ${securityStatus.color} ${securityStatus.borderColor} shadow-2xl ${securityStatus.glow}`}>
                  {/* Rotating border effect */}
                  <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-current animate-spin duration-[6s]" />

                  {/* Shield Icon */}
                  <SafetyCertificateOutlined className="text-5xl" />
                </div>

                <div className="text-center font-mono">
                  <span className="text-slate-500 text-xs uppercase tracking-widest block mb-1">Defense Shield</span>
                  <span className={`text-lg font-bold tracking-wide uppercase ${securityStatus.color}`}>
                    {securityStatus.text}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Call To Action (CTA) Section */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-3xl p-10 md:p-16 text-center relative overflow-hidden shadow-2xl shadow-blue-500/10">
          {/* Glowing blobs */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-2xl -mr-20 -mt-20" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-500/20 rounded-full blur-2xl -ml-20 -mb-20" />

          <div className="relative z-10 max-w-2xl mx-auto">
            <h3 className="text-3xl sm:text-4xl font-extrabold mb-4 tracking-tight leading-tight">
              Ready to secure your application?
            </h3>
            <p className="text-base text-blue-100 mb-8 leading-relaxed">
              Join thousands of developers launching secure authorization nodes. Deploy in minutes with our lightweight client scripts.
            </p>
            <button
              onClick={() => navigate("/auth/signup")}
              className="bg-white hover:bg-slate-50 text-blue-600 font-bold border-0 h-12 px-8 rounded-xl text-base shadow-lg cursor-pointer flex items-center justify-center mx-auto gap-2 transition-all hover:scale-[1.03] active:scale-95 focus:outline-none"
            >
              Create Free Account <DoubleRightOutlined className="text-xs" />
            </button>
          </div>
        </div>
      </section>

      {/* 6. Footer */}
      <footer className="bg-slate-950 text-slate-400 pt-16 pb-8 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
          {/* Brand Info */}
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                <SafetyCertificateOutlined className="text-white text-base" />
              </div>
              <span className="font-bold text-white text-lg">SecureAuth</span>
            </div>
            <p className="text-sm text-slate-500 max-w-sm mb-4 leading-relaxed">
              Enterprise-grade user management and stateful auth solutions tailored for modern development structures.
            </p>
          </div>

          {/* Product links */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">Product</h5>
            <ul className="space-y-2.5 text-sm list-none p-0 m-0">
              <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
              <li><a href="#playground" className="hover:text-white transition-colors">Security Shield</a></li>
              <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
            </ul>
          </div>

          {/* Developers links */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">Developers</h5>
            <ul className="space-y-2.5 text-sm list-none p-0 m-0">
              <li><a href="https://github.com" className="hover:text-white transition-colors">Documentation</a></li>
              <li><a href="https://github.com" className="hover:text-white transition-colors">API Reference</a></li>
              <li><a href="https://github.com" className="hover:text-white transition-colors">Github Repo</a></li>
            </ul>
          </div>

          {/* Legal links */}
          <div>
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">Legal</h5>
            <ul className="space-y-2.5 text-sm list-none p-0 m-0">
              <li><span className="hover:text-white transition-colors cursor-pointer">Privacy Policy</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer">Terms of Service</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer">GDPR Compliance</span></li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright row */}
        <div className="max-w-7xl mx-auto border-t border-slate-900 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-600 font-medium">
          <span>&copy; {new Date().getFullYear()} SecureAuth App. All rights reserved.</span>
          <div className="flex items-center gap-6">
            <span className="hover:text-slate-400 cursor-pointer">Security Status</span>
            <span className="hover:text-slate-400 cursor-pointer">Trust Center</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
