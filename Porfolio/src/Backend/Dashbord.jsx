import { useState, useEffect } from "react";
import {
  FaBars,
  FaTimes,
  FaUserMd,
  FaUsers,
  FaCalendarCheck,
  FaHeartbeat,
  FaCog,
  FaSignOutAlt,
  FaMoon,
  FaSun,
} from "react-icons/fa";

const DoctorDashboard = () => {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);

  // Detect system dark mode
  useEffect(() => {
    const isSystemDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    setDark(isSystemDark);
  }, []);

  // Apply dark mode
  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [dark]);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex relative transition-colors">

      {/* Mobile Overlay */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 bg-black/40 z-20 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed md:static z-30
          w-64 h-screen
          bg-gradient-to-b from-teal-500 to-emerald-600
          dark:from-slate-800 dark:to-slate-700
          text-white p-6 flex flex-col
          transition-transform duration-300 ease-in-out
          
          ${open ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
        `}
      >
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FaUserMd /> Doctor
          </h1>
          <button className="md:hidden" onClick={() => setOpen(false)}>
            <FaTimes />
          </button>
        </div>

        <nav className="space-y-3">
          <MenuItem icon={<FaHeartbeat />} label="Dashboard" active />
          <MenuItem icon={<FaCalendarCheck />} label="Appointments" />
          <MenuItem icon={<FaUsers />} label="Patients" />
          <MenuItem icon={<FaCog />} label="Settings" />
        </nav>

        <div className="mt-auto space-y-2">
          <button
            onClick={() => setDark(!dark)}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/20 transition"
          >
            {dark ? <FaSun /> : <FaMoon />}
            {dark ? "Light Mode" : "Dark Mode"}
          </button>

          <button className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/20 transition">
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 w-full p-6">

        {/* Top Bar */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen(!open)}
              className="md:hidden text-2xl text-slate-700 dark:text-white"
            >
              <FaBars />
            </button>
            <h2 className="text-2xl font-semibold text-slate-800 dark:text-white">
              Doctor Dashboard
            </h2>
          </div>

          <div className="hidden sm:flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Welcome back
              </p>
              <p className="font-semibold text-slate-800 dark:text-white">
                Dr. John
              </p>
            </div>
            <img
              src="https://i.pravatar.cc/40"
              alt="doctor"
              className="rounded-full"
            />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Patients"
            value="124"
            color="from-blue-500 to-indigo-500"
            darkColor="from-blue-800 to-indigo-900"
          />
          <StatCard
            title="Patients Treated"
            value="98"
            color="from-emerald-500 to-teal-500"
            darkColor="from-emerald-800 to-teal-800"
          />
          <StatCard
            title="Remaining Patients"
            value="26"
            color="from-orange-400 to-amber-500"
            darkColor="from-orange-700 to-amber-700"
          />
          <StatCard
            title="Today Appointments"
            value="12"
            color="from-pink-500 to-rose-500"
            darkColor="from-pink-700 to-rose-700"
          />
        </div>

        {/* Content Area */}
        <div className="mt-10 bg-white dark:bg-slate-800 rounded-xl shadow p-6">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4">
            Recent Appointments
          </h3>
      
        </div>
      </main>
    </div>
  );
}

/* ===================== Components ===================== */

function MenuItem({ icon, label, active }) {
  return (
    <button
      className={`
        flex items-center gap-3 p-3 rounded-lg w-full transition
        ${active ? "bg-white/20" : "hover:bg-white/10"}
      `}
    >
      {icon} {label}
    </button>
  );
}

function StatCard({ title, value, color, darkColor }) {
  return (
    <div
      className={`
        bg-gradient-to-r ${color} dark:${darkColor}
        text-white p-6 rounded-2xl shadow-lg
        min-h-[120px] flex flex-col justify-center
      `}
    >
      <h3 className="text-4xl font-bold">{value}</h3>
      <p className="mt-2 text-sm opacity-90">{title}</p>
    </div>
  );
}

export default DoctorDashboard;