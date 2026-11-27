import { useState, useEffect, useCallback } from "react";
import {
  FaBars,
  FaTimes,
  FaUserMd,
  FaUsers,
  FaCalendarCheck,
  FaHeartbeat,
  FaSignOutAlt,
  FaMoon,
  FaSun,
  FaStethoscope,
  FaUserInjured,
  FaClock,
  FaCalendarAlt,
  FaSyncAlt,
  FaPhone,
  FaEnvelope,
  FaHospital,
  FaSave,
  FaCheckCircle,
  FaSearch,
  FaEye,
  FaIdCard,
} from "react-icons/fa";
import { IoSettingsSharp } from "react-icons/io5";
import { FcLeave } from "react-icons/fc";
import PatientDetails from "./PatientDetails";
import LeaveModal from "./LeaveModal ";
import { supabase } from "../Supabase_client";

const DoctorDashboard = ({ session }) => {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Active View Tab: 'dashboard' | 'appointments' | 'patients' | 'settings'
  const [activeTab, setActiveTab] = useState("dashboard");

  const [doctor, setDoctor] = useState({
    id: 1,
    name: "Dr. Ghulam Abbas",
    specialty: "Gastroenterologist",
    email: "",
    phone: "03337223326",
    hospital: "Life Line Hospital, Lahore",
    license_number: "PMDC-74921",
  });

  const [stats, setStats] = useState({
    total: 0,
    treated: 0,
    today: 0,
    waiting: 0,
    cancelled: 0,
    lastUpdated: "Just now",
  });

  const [rawAppointments, setRawAppointments] = useState([]);

  // Detect system dark mode with localStorage persistence
  useEffect(() => {
    const savedTheme = localStorage.getItem("doctor_portal_theme");
    if (savedTheme) {
      setDark(savedTheme === "dark");
    } else {
      const isSystemDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      setDark(isSystemDark);
    }
  }, []);

  // Apply dark mode
  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("doctor_portal_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("doctor_portal_theme", "light");
    }
  }, [dark]);

  // Load dynamic data from Supabase
  const loadDashboardData = useCallback(async () => {
    setRefreshing(true);
    try {
      // 1. Fetch Doctor Profile
      const userId = session?.user?.id;
      let docProfile = null;

      if (userId) {
        const { data: userDoc } = await supabase
          .from("doctors")
          .select("*")
          .eq("auth_id", userId)
          .maybeSingle();
        docProfile = userDoc;
      }

      if (!docProfile) {
        const { data: firstDoc } = await supabase
          .from("doctors")
          .select("*")
          .limit(1)
          .maybeSingle();
        docProfile = firstDoc;
      }

      if (docProfile) {
        setDoctor({
          id: docProfile.id || 1,
          name: docProfile.name || "Dr. Ghulam Abbas",
          specialty: docProfile.specialty || "Gastroenterologist",
          email: docProfile.email || session?.user?.email || "",
          phone: docProfile.phone || "03337223326",
          hospital: docProfile.hospital || "Life Line Hospital, Lahore",
          license_number: docProfile.license_number || "PMDC-74921",
        });
      } else if (session?.user) {
        setDoctor({
          id: 1,
          name: session.user.user_metadata?.name || "Dr. Ghulam Abbas",
          specialty: session.user.user_metadata?.specialty || "Gastroenterologist",
          email: session.user.email || "",
          phone: "03337223326",
          hospital: "Life Line Hospital, Lahore",
          license_number: "PMDC-74921",
        });
      }

      // 2. Fetch Appointments & Calculate Stats
      const { data: appts, error } = await supabase
        .from("appointment")
        .select("*")
        .order("appointment_datetime", { ascending: false });

      if (!error && appts) {
        setRawAppointments(appts);
        const now = new Date();
        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

        const total = appts.length;
        const treated = appts.filter(
          (a) => Number(a.status) === 2 || a.status === "2" || a.status === "Treated"
        ).length;
        const cancelled = appts.filter(
          (a) => Number(a.status) === 3 || a.status === "3" || a.status === "Cancelled"
        ).length;
        const waiting = appts.filter(
          (a) => Number(a.status) === 0 || Number(a.status) === 1 || !a.status
        ).length;
        const today = appts.filter((a) => {
          if (!a.appointment_datetime) return false;
          return a.appointment_datetime.startsWith(todayStr) && Number(a.status) !== 3;
        }).length;

        const timeString = now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });

        setStats({
          total,
          treated,
          today,
          waiting,
          cancelled,
          lastUpdated: `Today, ${timeString}`,
        });
      }
    } catch (err) {
      console.error("Dashboard data load error:", err);
    } finally {
      setRefreshing(false);
    }
  }, [session]);

  useEffect(() => {
    loadDashboardData();

    const channel = supabase
      .channel("appointment-stats-channel")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "appointment" },
        () => {
          loadDashboardData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadDashboardData]);

  // Handle Save Doctor Profile Settings
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase
        .from("doctors")
        .update({
          name: doctor.name,
          specialty: doctor.specialty,
          phone: doctor.phone,
          hospital: doctor.hospital,
          license_number: doctor.license_number,
        })
        .eq("id", doctor.id);

      if (!error) {
        alert("✅ Doctor profile & clinic settings updated successfully!");
      } else {
        alert("Error saving settings: " + error.message);
      }
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-gray-900 transition-all duration-300 flex relative overflow-x-hidden">
      {/* Mobile Overlay */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden animate-fadeIn"
        />
      )}

      {/* Vibrant Sidebar */}
      <aside
        className={`
          fixed md:static top-0 bottom-0 left-0 z-40 border border-x-amber-600
          w-72
          bg-gradient-to-b from-cyan-600 via-blue-600 to-purple-700
          dark:from-slate-800 dark:via-slate-900 dark:to-purple-900
          text-white p-5 sm:p-6 flex flex-col
          transition-all duration-500 ease-out
          shadow-2xl shadow-blue-500/20 dark:shadow-purple-900/30
          ${open ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
          border-r-2 border-white/10
          shrink-0
        `}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between mb-8 sm:mb-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-[16px] bg-[#00875a] flex items-center justify-center text-white shadow-[0_0_18px_rgba(16,185,129,0.5)] shrink-0">
              <FaStethoscope className="text-xl" />
            </div>
            <div>
              <h1 className="text-lg font-black text-white tracking-tight leading-tight">
                Dr. Ghulam Abbas
              </h1>
              <p className="text-[10px] font-bold text-cyan-200 tracking-wider uppercase">
                Doctor Portal
              </p>
            </div>
          </div>
          <button
            className="md:hidden p-2 hover:bg-white/20 rounded-lg transition-all cursor-pointer"
            onClick={() => setOpen(false)}
          >
            <FaTimes className="text-xl" />
          </button>
        </div>

        {/* Navigation Menu with Working Tabs */}
        <nav className="space-y-2 flex-1">
          <MenuItem
            icon={<FaHeartbeat className="text-xl" />}
            label="Dashboard"
            active={activeTab === "dashboard"}
            onClick={() => {
              setActiveTab("dashboard");
              setOpen(false);
            }}
            gradient="from-cyan-400 to-blue-500"
          />
          <MenuItem
            icon={<FaCalendarCheck className="text-xl" />}
            label="Appointments"
            active={activeTab === "appointments"}
            onClick={() => {
              setActiveTab("appointments");
              setOpen(false);
            }}
            gradient="from-emerald-400 to-teal-500"
          />
          <MenuItem
            icon={<FaUsers className="text-xl" />}
            label="Patients"
            active={activeTab === "patients"}
            onClick={() => {
              setActiveTab("patients");
              setOpen(false);
            }}
            gradient="from-violet-400 to-purple-500"
          />
          <MenuItem
            icon={<IoSettingsSharp className="text-xl" />}
            label="Settings"
            active={activeTab === "settings"}
            onClick={() => {
              setActiveTab("settings");
              setOpen(false);
            }}
            gradient="from-amber-400 to-orange-500"
          />
          <MenuItem
            icon={<FcLeave className="text-xl" />}
            label="Apply Leave"
            onClick={() => {
              setLeaveOpen(true);
              setOpen(false);
            }}
            gradient="from-rose-400 to-pink-500"
            special
          />
        </nav>

        {/* Bottom Actions */}
        <div className="mt-auto space-y-3 pt-6 border-t border-white/20">
          <button
            onClick={() => setDark(!dark)}
            className="flex items-center justify-between p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-all duration-300 group cursor-pointer w-full"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-white/20 group-hover:scale-110 transition-transform">
                {dark ? <FaSun className="text-amber-300" /> : <FaMoon className="text-blue-300" />}
              </div>
              <span className="font-medium text-sm">{dark ? "Light Mode" : "Dark Mode"}</span>
            </div>
            <div className={`w-10 h-5 rounded-full transition-all ${dark ? "bg-amber-500" : "bg-blue-500"}`}>
              <div className={`w-3 h-3 rounded-full bg-white mt-1 transition-all ${dark ? "ml-5" : "ml-1"}`} />
            </div>
          </button>

          <button
            onClick={() => supabase.auth.signOut()}
            className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 transition-all shadow-lg hover:shadow-rose-500/25 w-full cursor-pointer text-sm font-semibold"
          >
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area - Constrained against global horizontal scrolling */}
      <main className="flex-1 min-w-0 max-w-full min-h-screen flex flex-col p-3 sm:p-5 lg:p-7 overflow-x-hidden">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-6 bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg rounded-2xl p-4 shadow-lg border border-slate-100 dark:border-slate-700/50 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen(!open)}
              className="md:hidden p-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl shadow-lg hover:shadow-cyan-500/30 transition-all cursor-pointer"
            >
              <FaBars className="text-lg" />
            </button>
            <div>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold bg-gradient-to-r from-slate-800 to-cyan-700 dark:from-white dark:to-cyan-300 bg-clip-text text-transparent capitalize">
                {activeTab === "dashboard" && "Doctor Dashboard"}
                {activeTab === "appointments" && "Appointments Manager"}
                {activeTab === "patients" && "Patients Directory"}
                {activeTab === "settings" && "Practice & Profile Settings"}
              </h2>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                <FaClock className="inline text-cyan-500" />
                <span>Last updated: {stats.lastUpdated}</span>
                <button
                  onClick={loadDashboardData}
                  title="Refresh Data"
                  className={`p-1 hover:text-cyan-500 transition-all cursor-pointer ${refreshing ? "animate-spin" : ""}`}
                >
                  <FaSyncAlt size={11} />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end">
              <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Welcome back</p>
              <p className="font-bold text-base bg-gradient-to-r from-blue-600 to-cyan-500 dark:from-cyan-400 dark:to-blue-400 bg-clip-text text-transparent capitalize">
                {doctor.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 capitalize font-medium">{doctor.specialty}</p>
            </div>
            <div className="relative">
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-800 animate-pulse"></div>
              <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-base shadow-lg border-2 border-white dark:border-slate-700">
                {doctor.name?.charAt(0) || "D"}
              </div>
            </div>
          </div>
        </div>

        {/* ===================== VIEW 1: DASHBOARD OVERVIEW ===================== */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            {/* Stats Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <StatCard
                title="Total Bookings"
                value={stats.total}
                subtitle={stats.total === 1 ? "1 patient booked" : `${stats.total} total bookings`}
                icon={<FaUserInjured className="text-xl" />}
                gradient="from-blue-500 to-indigo-600"
                darkGradient="from-blue-700 to-indigo-800"
              />
              <StatCard
                title="Today's Visits"
                value={stats.today}
                subtitle={stats.today > 0 ? `${stats.today} scheduled today` : "No visits today"}
                icon={<FaCalendarAlt className="text-xl" />}
                gradient="from-cyan-500 to-blue-600"
                darkGradient="from-cyan-700 to-blue-800"
              />
              <StatCard
                title="Patients Treated"
                value={stats.treated}
                subtitle={`${stats.treated} prescriptions written`}
                icon={<FaHeartbeat className="text-xl" />}
                gradient="from-emerald-500 to-teal-600"
                darkGradient="from-emerald-700 to-teal-800"
              />
              <StatCard
                title="Cancelled (Calls)"
                value={stats.cancelled}
                subtitle={stats.cancelled > 0 ? `${stats.cancelled} calls logged` : "No cancellations"}
                icon={<FaStethoscope className="text-xl" />}
                gradient="from-rose-500 to-pink-600"
                darkGradient="from-rose-700 to-pink-800"
              />
            </div>

            {/* Main Table Card (Constrained overflow) */}
            <div className="min-w-0 max-w-full bg-gradient-to-br from-white/80 to-white/60 dark:from-slate-800/80 dark:to-slate-900/60 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 dark:border-slate-700/50 p-4 sm:p-6 overflow-hidden">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold bg-gradient-to-r from-slate-800 to-cyan-700 dark:from-white dark:to-cyan-300 bg-clip-text text-transparent">
                  Appointments & Patient Records
                </h3>
                <button
                  onClick={loadDashboardData}
                  className="px-3.5 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white rounded-xl shadow-md transition-all text-xs font-semibold cursor-pointer"
                >
                  Refresh
                </button>
              </div>

              <PatientDetails onUpdate={loadDashboardData} />
            </div>
          </div>
        )}

        {/* ===================== VIEW 2: APPOINTMENTS CENTER ===================== */}
        {activeTab === "appointments" && (
          <div className="min-w-0 max-w-full bg-gradient-to-br from-white/80 to-white/60 dark:from-slate-800/80 dark:to-slate-900/60 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 dark:border-slate-700/50 p-4 sm:p-6 overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">Full Appointments Center</h3>
                <p className="text-xs text-slate-500">Filter, edit, treat, and print appointment prescriptions</p>
              </div>
              <button
                onClick={loadDashboardData}
                className="px-3.5 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl text-xs font-semibold shadow cursor-pointer"
              >
                Refresh
              </button>
            </div>

            <PatientDetails onUpdate={loadDashboardData} />
          </div>
        )}

        {/* ===================== VIEW 3: PATIENTS DIRECTORY ===================== */}
        {activeTab === "patients" && (
          <PatientsDirectory appointments={rawAppointments} />
        )}

        {/* ===================== VIEW 4: DOCTOR SETTINGS ===================== */}
        {activeTab === "settings" && (
          <div className="max-w-2xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 dark:border-slate-700/50 p-6 space-y-6">
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">Doctor Profile & Clinic Settings</h3>
              <p className="text-xs text-slate-500">Update your clinical qualifications, clinic locations and contact numbers</p>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Doctor Name *</label>
                  <input
                    type="text"
                    required
                    value={doctor.name}
                    onChange={(e) => setDoctor({ ...doctor, name: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Specialty / Title *</label>
                  <input
                    type="text"
                    required
                    value={doctor.specialty}
                    onChange={(e) => setDoctor({ ...doctor, specialty: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Helpline Phone *</label>
                  <input
                    type="text"
                    required
                    value={doctor.phone}
                    onChange={(e) => setDoctor({ ...doctor, phone: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Medical License #</label>
                  <input
                    type="text"
                    value={doctor.license_number}
                    onChange={(e) => setDoctor({ ...doctor, license_number: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">Primary Hospital / Clinics</label>
                <input
                  type="text"
                  value={doctor.hospital}
                  onChange={(e) => setDoctor({ ...doctor, hospital: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-700 flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/25 flex items-center gap-2 cursor-pointer transition-all"
                >
                  <FaSave /> Save Profile Settings
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Leave Modal */}
        <LeaveModal
          isOpen={leaveOpen}
          onClose={() => setLeaveOpen(false)}
          doctorId={doctor.id || 1}
        />
      </main>
    </div>
  );
};

/* ===================== PATIENTS DIRECTORY SUB-COMPONENT ===================== */

function PatientsDirectory({ appointments }) {
  const [search, setSearch] = useState("");

  // Group unique patients by phone or name
  const uniquePatients = [];
  const seen = new Set();

  appointments.forEach((a) => {
    const key = (a.number || a.patientname || "").trim().toLowerCase();
    if (!key) return;
    if (!seen.has(key)) {
      seen.add(key);
      const visits = appointments.filter(
        (x) =>
          (x.number && x.number.trim().toLowerCase() === key) ||
          (x.patientname && x.patientname.trim().toLowerCase() === key)
      );
      uniquePatients.push({
        name: a.patientname,
        phone: a.number,
        email: a.email,
        area: a.area || a.location,
        totalVisits: visits.length,
        lastVisit: visits[0]?.appointment_datetime,
        allVisits: visits,
      });
    }
  });

  const filteredPatients = uniquePatients.filter(
    (p) =>
      (p.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (p.phone || "").includes(search)
  );

  return (
    <div className="min-w-0 max-w-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 dark:border-slate-700/50 p-4 sm:p-6 space-y-4 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">Registered Patients Directory</h3>
          <p className="text-xs text-slate-500">List of all unique patients and total visits recorded in system</p>
        </div>
        <div className="relative w-full sm:w-72">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={12} />
          <input
            type="text"
            placeholder="Search patient name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>
      </div>

      <div className="w-full overflow-x-auto scrollbar-thin rounded-xl border border-slate-200 dark:border-slate-700">
        <table className="w-full min-w-[650px] text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 font-semibold text-slate-500 text-xs uppercase tracking-wider">
              <th className="py-3 px-4">Patient Name</th>
              <th className="py-3 px-4">Contact Phone</th>
              <th className="py-3 px-4">City / Area</th>
              <th className="py-3 px-4 text-center">Total Visits</th>
              <th className="py-3 px-4">Last Visit Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredPatients.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400 text-xs">
                  No patients found
                </td>
              </tr>
            ) : (
              filteredPatients.map((p, idx) => (
                <tr key={idx} className="hover:bg-cyan-50/40 dark:hover:bg-slate-700/30">
                  <td className="py-3 px-4 font-bold text-slate-800 dark:text-white">{p.name}</td>
                  <td className="py-3 px-4 font-semibold text-cyan-600 dark:text-cyan-400">
                    {p.phone ? (
                      <a href={`tel:${p.phone}`} className="hover:underline flex items-center gap-1">
                        <FaPhone size={10} /> {p.phone}
                      </a>
                    ) : (
                      "N/A"
                    )}
                  </td>
                  <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{p.area || "Lahore"}</td>
                  <td className="py-3 px-4 text-center">
                    <span className="px-2.5 py-0.5 rounded-full font-bold bg-cyan-100 text-cyan-800 dark:bg-cyan-900/40 dark:text-cyan-300 text-xs">
                      {p.totalVisits} {p.totalVisits === 1 ? "Visit" : "Visits"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-500">
                    {p.lastVisit ? new Date(p.lastVisit).toLocaleDateString() : "N/A"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ===================== SUB COMPONENTS ===================== */

function MenuItem({ icon, label, active, onClick, gradient, special }) {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-3.5 p-3.5 rounded-xl w-full transition-all duration-300 group cursor-pointer text-left
        ${
          active
            ? `bg-gradient-to-r ${gradient} shadow-lg shadow-cyan-500/20 font-bold scale-[1.02]`
            : special
            ? "bg-gradient-to-r from-rose-500/20 to-pink-600/20 hover:from-rose-500/30 hover:to-pink-600/30"
            : "bg-white/5 hover:bg-white/10"
        }
        hover:scale-[1.02] hover:shadow-md
        border border-white/10
      `}
    >
      <div className={`p-2.5 rounded-lg ${active ? "bg-white/20" : "bg-white/10"} group-hover:scale-110 transition-transform`}>
        {icon}
      </div>
      <span className="font-semibold text-base">{label}</span>
      <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="w-2 h-2 rounded-full bg-white/60"></div>
      </div>
    </button>
  );
}

function StatCard({ title, value, subtitle, icon, gradient, darkGradient }) {
  return (
    <div
      className={`
        bg-gradient-to-br ${gradient} dark:${darkGradient}
        text-white p-5 sm:p-6 rounded-2xl shadow-xl
        min-h-[135px] flex flex-col justify-between
        transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl
        border border-white/20
        relative overflow-hidden
      `}
    >
      {/* Background pattern */}
      <div className="absolute top-0 right-0 w-24 h-24 opacity-10">
        <div className="absolute inset-0 rounded-full border-2"></div>
      </div>

      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{value}</h3>
          <p className="mt-1.5 text-xs sm:text-sm font-semibold opacity-95">{title}</p>
        </div>
        <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl shadow-inner">
          {icon}
        </div>
      </div>

      {subtitle && (
        <div className="mt-3 pt-2 border-t border-white/15 flex items-center justify-between text-xs opacity-90">
          <span>{subtitle}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-white/80"></span>
        </div>
      )}
    </div>
  );
}

export default DoctorDashboard;
