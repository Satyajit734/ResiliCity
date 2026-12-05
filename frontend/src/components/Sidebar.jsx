
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navigation = [
    {
      name: "Home",
      path: "/Home",
      icon: "⌂",
      description: "Dashboard overview",
    },
    {
      name: "Report Hazard",
      path: "/ReportHazard",
      icon: "🚨",
      description: "Report an emergency",
    },
    {
      name: "Incident Hub",
      path: "/IncidentHub",
      icon: "🗺️",
      description: "Explore incidents",
    },
  ];

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    const confirmLogout = window.confirm(
      "Are you sure you want to logout?"
    );

    if (!confirmLogout) return;

    // Remove authentication data
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("authToken");

    // Close sidebar
    setIsOpen(false);

    // Navigate to Account page
    navigate("/Account");
  };

  return (
    <>
      {/* Background overlay */}

      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[45] bg-black/40 backdrop-blur-[2px]"
        />
      )}

      {/* Sidebar toggle button */}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed top-4 z-[60] flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/20 bg-[#0B1220]/80 text-xl text-white shadow-lg backdrop-blur-md transition-all duration-300 hover:border-cyan-400/50 hover:bg-cyan-400/10 hover:text-cyan-300 ${
          isOpen ? "left-[268px]" : "left-5"
        }`}
        aria-label="Toggle sidebar"
        aria-expanded={isOpen}
      >
        {isOpen ? "✕" : "☰"}
      </button>

      {/* Sidebar */}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-[260px] flex-col border-r border-cyan-400/15 bg-[#0B1220]/85 text-white shadow-2xl backdrop-blur-xl transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}

        <div className="border-b border-white/[0.07] px-5 pb-5 pt-6">
          <Link
            to="/Home"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10">
              <span className="text-xl">🛡️</span>
            </div>

            <div>
              <h1 className="text-lg font-black tracking-wide">
                Resili<span className="text-cyan-400">City</span>
              </h1>

              <p className="mt-0.5 text-[9px] uppercase tracking-[0.15em] text-slate-500">
                Community safety platform
              </p>
            </div>
          </Link>
        </div>

        {/* Navigation */}

        <div className="flex-1 px-4 py-6">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
            Main navigation
          </p>

          <nav className="flex flex-col gap-2">
            {navigation.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={`group flex items-center gap-3 rounded-xl border px-3 py-3 transition-all duration-200 ${
                  isActive(item.path)
                    ? "border-cyan-400/20 bg-cyan-400/[0.08] text-cyan-300"
                    : "border-transparent text-slate-400 hover:border-white/[0.05] hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                {/* Icon */}

                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-lg transition ${
                    isActive(item.path)
                      ? "bg-cyan-400/10"
                      : "bg-white/[0.03] group-hover:bg-white/[0.06]"
                  }`}
                >
                  {item.icon}
                </div>

                {/* Text */}

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold">
                    {item.name}
                  </p>

                  <p
                    className={`mt-1 text-[10px] ${
                      isActive(item.path)
                        ? "text-cyan-400/70"
                        : "text-slate-500"
                    }`}
                  >
                    {item.description}
                  </p>
                </div>

                {/* Active indicator */}

                {isActive(item.path) && (
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
                )}
              </Link>
            ))}
          </nav>
        </div>

        {/* Bottom section */}

        <div className="border-t border-white/[0.07] p-4">

          {/* Community card */}

          <div className="rounded-xl border border-cyan-400/10 bg-cyan-400/[0.04] p-3">

            <div className="flex items-center gap-2">
              <span className="text-lg">🌍</span>

              <p className="text-[10px] font-bold text-cyan-300">
                Safer communities
              </p>
            </div>

            <p className="mt-2 text-[10px] leading-5 text-slate-400">
              Together, we can build a safer and more resilient city.
            </p>

          </div>

          {/* Logout button */}

          <button
            onClick={handleLogout}
            className="group mt-4 flex w-full items-center gap-3 rounded-xl border border-red-400/10 bg-red-400/[0.025] px-3 py-3 text-left transition-all duration-200 hover:border-red-400/25 hover:bg-red-400/[0.07]"
          >

            {/* Logout icon */}

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-400/[0.06] text-red-400 transition group-hover:bg-red-400/10">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <path d="M16 17l5-5-5-5" />
                <path d="M21 12H9" />
              </svg>
            </div>

            {/* Logout text */}

            <div className="flex-1">
              <p className="text-sm font-bold text-red-400">
                Logout
              </p>

              <p className="mt-1 text-[10px] text-slate-500">
                Sign out of your account
              </p>
            </div>

            <span className="text-xs text-red-400/50 transition group-hover:translate-x-1 group-hover:text-red-400">
              →
            </span>

          </button>

          {/* Copyright */}

          <p className="mt-4 text-center text-[10px] text-slate-600">
            ResiliCity © 2026
          </p>

        </div>

      </aside>
    </>
  );
}

export default Sidebar;
