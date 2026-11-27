import { useEffect, useState } from "react";
import { supabase } from "../Supabase_client";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaInfoCircle,
} from "react-icons/fa";

const DOCTOR_ID = 1; // 🔒 FIXED doctor

const AppointmentList = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newAppointment, setNewAppointment] = useState({
    patientname: "",
    email: "",
    number: "",
    area: "",
    location: "",
    appointment_datetime: "",
  });

  useEffect(() => {
    fetchAppointments();
  }, []);

  // ================= FETCH APPOINTMENTS =================
  const fetchAppointments = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("appointment")
      .select("*")
      .eq("doctor_id", DOCTOR_ID)
      .order("appointment_datetime", { ascending: true });

    if (!error) setAppointments(data || []);
    setLoading(false);
  };

  // ================= CHECK DOCTOR LEAVE =================
const checkDoctorLeave = async (appointmentDate) => {
  // sirf DATE nikalo (local)
  const selectedDate = appointmentDate.split("T")[0];

  const { data, error } = await supabase
    .from("DoctorLeave")
    .select("id")
    .eq("doctor_id", 1)
    .lte("start_date", selectedDate)
    .gte("end_date", selectedDate)
    .limit(1);

  if (error) {
    console.error("Leave check error:", error);
    return false;
  }

  return data.length > 0; // true = doctor on leave
};



  // ================= SUBMIT APPOINTMENT =================
  const handleSubmitAppointment = async (e) => {
    e.preventDefault();

    const isOnLeave = await checkDoctorLeave(
      newAppointment.appointment_datetime
    );

    if (isOnLeave) {
      alert(
        "❌ Sorry! Doctor is not available within these days."
      );
      return;
    }

    const { error } = await supabase.from("appointment").insert([
      {
        ...newAppointment,
        doctor_id: DOCTOR_ID,
      },
    ]);

    if (error) {
      console.error("Error submitting appointment:", error);
      alert("Failed to submit appointment");
    } else {
      alert("✅ Appointment submitted successfully");
      setNewAppointment({
        patientname: "",
        email: "",
        number: "",
        area: "",
        location: "",
        appointment_datetime: "",
      });
      fetchAppointments();
    }
  };

  if (loading) {
    return (
      <div className="text-center py-10 text-teal-500 font-semibold">
        Loading appointments ⏳
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-slate-800 dark:text-white">
          🩺 Recent Appointments
        </h3>
        <span className="text-sm px-3 py-1 rounded-full bg-teal-100 text-teal-600 dark:bg-teal-900 dark:text-teal-300">
          {appointments.length} Records
        </span>
      </div>

      {/* Appointment Form */}
      <form onSubmit={handleSubmitAppointment} className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <input
          type="text"
          placeholder="Patient Name"
          value={newAppointment.patientname}
          onChange={(e) =>
            setNewAppointment({ ...newAppointment, patientname: e.target.value })
          }
          className="p-2 border rounded-lg w-full"
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={newAppointment.email}
          onChange={(e) =>
            setNewAppointment({ ...newAppointment, email: e.target.value })
          }
          className="p-2 border rounded-lg w-full"
          required
        />
        <input
          type="text"
          placeholder="Phone Number"
          value={newAppointment.number}
          onChange={(e) =>
            setNewAppointment({ ...newAppointment, number: e.target.value })
          }
          className="p-2 border rounded-lg w-full"
          required
        />
        <input
          type="text"
          placeholder="Area"
          value={newAppointment.area}
          onChange={(e) =>
            setNewAppointment({ ...newAppointment, area: e.target.value })
          }
          className="p-2 border rounded-lg w-full"
          required
        />
        <input
          type="text"
          placeholder="Location"
          value={newAppointment.location}
          onChange={(e) =>
            setNewAppointment({ ...newAppointment, location: e.target.value })
          }
          className="p-2 border rounded-lg w-full"
          required
        />
        <input
          type="datetime-local"
          value={newAppointment.appointment_datetime}
          onChange={(e) =>
            setNewAppointment({ ...newAppointment, appointment_datetime: e.target.value })
          }
          className="p-2 border rounded-lg w-full"
          required
        />

        <button
          type="submit"
          className="col-span-full bg-gradient-to-r from-purple-500 via-indigo-500 to-pink-500 text-white font-bold py-2 rounded-xl hover:scale-105 transition transform"
        >
          Book Appointment
        </button>
      </form>

      {/* ================= DESKTOP TABLE ================= */}
      <div className="hidden md:block">
        <div className="max-h-[520px] overflow-y-auto rounded-xl border dark:border-slate-700">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200">
              <tr>
                <th className="p-3 text-left">Patient</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Area</th>
                <th>Location</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((item, index) => {
                const dateObj = new Date(item.appointment_datetime);
                return (
                  <tr
                    key={index}
                    className="border-b dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition"
                  >
                    <td className="p-3 font-medium">{item.patientname}</td>
                    <td>{item.email}</td>
                    <td>{item.number}</td>
                    <td>{item.area}</td>
                    <td>{item.location}</td>
                    <td>
                      {dateObj.toLocaleDateString()} <br />
                      <span className="text-xs text-gray-500">
                        {dateObj.toLocaleDateString("en-US", { weekday: "long" })}
                      </span>
                    </td>
                    <td className="flex gap-2 p-3">
                      <button className="flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs">
                        ✅ Accept
                      </button>
                      <button className="flex items-center gap-1 px-3 py-1 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-xs">
                        ❌ Reject
                      </button>
                      <button className="flex items-center gap-1 px-3 py-1 rounded-full bg-indigo-500 hover:bg-indigo-600 text-white text-xs">
                        📝 Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= MOBILE CARDS ================= */}
      <div className="md:hidden max-h-[520px] overflow-y-auto space-y-4">
        {appointments.map((item, index) => {
          const dateObj = new Date(item.appointment_datetime);
          return (
            <div
              key={index}
              className="bg-gradient-to-br from-teal-50 to-emerald-50 dark:from-slate-700 dark:to-slate-800 border dark:border-slate-600 rounded-xl p-4 shadow-sm"
            >
              <div className="flex justify-between mb-2">
                <h4 className="font-semibold text-slate-800 dark:text-white">
                  {item.patientname}
                </h4>
                <span className="text-xs px-2 py-1 rounded-full bg-teal-100 text-teal-600">
                  {dateObj.toLocaleDateString("en-US", { weekday: "long" })}
                </span>
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-300">
                📧 {item.email}
              </p>
              <p className="text-sm">📞 {item.number}</p>
              <p className="text-sm">
                📍 {item.area}, {item.location}
              </p>
              <p className="text-sm">📅 {dateObj.toLocaleDateString()}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AppointmentList;
