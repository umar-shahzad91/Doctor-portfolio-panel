import { useEffect, useState, useCallback, useRef } from "react";
import { supabase } from "../Supabase_client";
import { printPrescriptionDocument } from "../utils/printPrescription";
import {
  FaEdit,
  FaEye,
  FaSearch,
  FaFilter,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaUser,
  FaPhone,
  FaEnvelope,
  FaCheck,
  FaClock,
  FaBan,
  FaHospital,
  FaNotesMedical,
  FaStethoscope,
  FaPlus,
  FaTrash,
  FaPrint,
  FaSave,
  FaPhoneAlt,
  FaAppleAlt,
  FaHistory,
  FaCopy,
  FaChevronDown,
  FaChevronUp,
} from "react-icons/fa";
import { IoClose, IoOptions } from "react-icons/io5";

const HOSPITALS_LIST = [
  "All Hospitals",
  "Life Line Hospital",
  "Al Shafi Specialist Clinic",
  "Sadiq Hospital",
];

const PatientDetails = ({ onUpdate }) => {
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);

  // Filters State - Default to 'today'
  const [dateFilterMode, setDateFilterMode] = useState("today"); // 'today', 'upcoming', 'all', 'previous', 'cancelled', 'treated', 'custom'
  const [selectedHospital, setSelectedHospital] = useState("All Hospitals");
  const [searchQuery, setSearchQuery] = useState("");
  const [customDate, setCustomDate] = useState("");
  const [loading, setLoading] = useState(true);

  // Modals State
  const [selectedItem, setSelectedItem] = useState(null); // Details View Modal
  const [cancelModalItem, setCancelModalItem] = useState(null); // Cancel with Log Modal
  const [editModalItem, setEditModalItem] = useState(null); // Edit with Log Modal
  const [treatModalItem, setTreatModalItem] = useState(null); // Treat / Prescription Modal

  // Cancellation Form State
  const [cancellationSource, setCancellationSource] = useState("Patient Call (User Call Pe Cancel Karwaya)");
  const [cancellationReason, setCancellationReason] = useState("");
  const [cancellingLoading, setCancellingLoading] = useState(false);

  // Edit Form State
  const [editForm, setEditForm] = useState({
    patientname: "",
    number: "",
    email: "",
    location: "",
    area: "",
    appointment_datetime: "",
    remarks: "",
    edit_reason: "",
  });
  const [editingLoading, setEditingLoading] = useState(false);

  // Prescription Form State & Patient History
  const [existingRxId, setExistingRxId] = useState(null);
  const [previousRx, setPreviousRx] = useState(null); // For recurring patients
  const [showPreviousDrawer, setShowPreviousDrawer] = useState(false);
  const [loadingRx, setLoadingRx] = useState(false);
  const [savingPrescription, setSavingPrescription] = useState(false);

  const [prescriptionForm, setPrescriptionForm] = useState({
    doctor_name: "Dr. Ghulam Abbas Gill",
    patient_name: "",
    patient_phone: "",
    patient_age: "",
    patient_gender: "Male",
    clinic_hospital: "",
    appointment_date: "",
    // Vitals (Optional)
    weight: "",
    blood_pressure: "",
    blood_sugar: "",
    temperature: "",
    pulse_rate: "",
    symptoms: "",
    // Medicines
    medicines: [
      { name: "Omeprazole", dosage: "40mg", timing: "1-0-0 (Morning)", duration: "14 days", instructions: "Empty stomach 30 mins before breakfast" },
    ],
    // Tests
    suggested_tests: "",
    // Diet Planning
    diet_allowed: "Boiled rice, steamed vegetables, boiled chicken, oatmeal, plain yogurt, papaya, apple, plenty of water (8-10 glasses)",
    diet_avoid: "Spicy & chili foods, deep-fried items, carbonated sodas, citrus fruits/juices, bakery & refined flour, excessive tea/coffee",
    diet_notes: "Eat small frequent meals (4-5 times a day). Do not lie down within 2 hours after a meal.",
    doctor_advice: "Avoid mental stress, maintain gentle daily walking, avoid NSAIDs/painkillers on empty stomach.",
    follow_up_date: "",
  });

  // Load Appointments from Supabase
  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("appointment")
        .select("*")
        .order("appointment_datetime", { ascending: false });

      if (!error && data) {
        setAppointments(data);
      } else {
        console.error("Error fetching appointments:", error);
      }
    } catch (error) {
      console.error("Exception:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();

    const channel = supabase
      .channel("patient-mgmt-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "appointment" }, () => {
        fetchAppointments();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchAppointments]);

  // Apply Filters (Date, Hospital, Search, Status)
  const applyFilters = useCallback(() => {
    let filtered = [...appointments];
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    // 1. Date / Category Filter
    if (dateFilterMode === "today") {
      filtered = filtered.filter((a) => a.appointment_datetime && a.appointment_datetime.startsWith(todayStr));
    } else if (dateFilterMode === "upcoming") {
      filtered = filtered.filter((a) => {
        if (!a.appointment_datetime) return false;
        const apptDate = a.appointment_datetime.split("T")[0];
        return apptDate >= todayStr && Number(a.status) !== 3;
      });
    } else if (dateFilterMode === "previous") {
      filtered = filtered.filter((a) => {
        if (!a.appointment_datetime) return false;
        const apptDate = a.appointment_datetime.split("T")[0];
        return apptDate < todayStr;
      });
    } else if (dateFilterMode === "cancelled") {
      filtered = filtered.filter((a) => Number(a.status) === 3);
    } else if (dateFilterMode === "treated") {
      filtered = filtered.filter((a) => Number(a.status) === 2);
    } else if (dateFilterMode === "custom" && customDate) {
      filtered = filtered.filter((a) => a.appointment_datetime && a.appointment_datetime.startsWith(customDate));
    }

    // 2. Hospital Filter
    if (selectedHospital && selectedHospital !== "All Hospitals") {
      filtered = filtered.filter((a) =>
        (a.location || a.area || "").toLowerCase().includes(selectedHospital.toLowerCase())
      );
    }

    // 3. Search Query (Name, Phone, ID)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        (a) =>
          (a.patientname || "").toLowerCase().includes(q) ||
          (a.number || "").includes(q) ||
          String(a.pid || "").includes(q)
      );
    }

    setFilteredAppointments(filtered);
  }, [appointments, dateFilterMode, customDate, selectedHospital, searchQuery]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  // ===================== CANCEL APPOINTMENT WITH LOG =====================
  const handleOpenCancelModal = (item) => {
    setCancelModalItem(item);
    setCancellationSource("Patient Call (User Call Pe Cancel Karwaya)");
    setCancellationReason("");
  };

  const handleConfirmCancel = async () => {
    if (!cancelModalItem) return;
    setCancellingLoading(true);

    const nowISO = new Date().toISOString();
    const cancelPayload = {
      status: 3, // 3 = Cancelled
      cancellation_source: cancellationSource,
      cancellation_reason: cancellationReason || "Cancelled via Patient Call",
      cancelled_at: nowISO,
    };

    try {
      const { error } = await supabase
        .from("appointment")
        .update(cancelPayload)
        .eq("pid", cancelModalItem.pid);

      if (error) {
        await supabase.from("appointment").update({ status: 3 }).eq("pid", cancelModalItem.pid);
      }

      try {
        await supabase.from("appointment_logs").insert([
          {
            appointment_id: cancelModalItem.pid,
            action: "CANCELLED_CALL",
            actor: "Doctor / Staff",
            reason: `${cancellationSource} - ${cancellationReason}`,
            details: { ...cancelPayload, previous_status: cancelModalItem.status },
          },
        ]);
      } catch (logErr) {
        console.warn("Log write note:", logErr);
      }

      setAppointments((prev) =>
        prev.map((a) => (a.pid === cancelModalItem.pid ? { ...a, ...cancelPayload } : a))
      );

      setCancelModalItem(null);
      if (onUpdate) onUpdate();
      alert("✅ Appointment successfully cancelled with call log recorded.");
    } catch (err) {
      console.error(err);
      alert("Error cancelling appointment: " + err.message);
    } finally {
      setCancellingLoading(false);
    }
  };

  // ===================== EDIT APPOINTMENT WITH LOG =====================
  const handleOpenEditModal = (item) => {
    setEditModalItem(item);
    setEditForm({
      patientname: item.patientname || "",
      number: item.number || "",
      email: item.email || "",
      location: item.location || "",
      area: item.area || "",
      appointment_datetime: item.appointment_datetime
        ? new Date(item.appointment_datetime).toISOString().slice(0, 16)
        : "",
      remarks: item.remarks || "",
      edit_reason: "",
    });
  };

  const handleConfirmEdit = async (e) => {
    e.preventDefault();
    if (!editModalItem) return;
    setEditingLoading(true);

    const updatedData = {
      patientname: editForm.patientname,
      number: editForm.number,
      email: editForm.email,
      location: editForm.location,
      area: editForm.area,
      appointment_datetime: editForm.appointment_datetime
        ? new Date(editForm.appointment_datetime).toISOString()
        : editModalItem.appointment_datetime,
      remarks: editForm.remarks,
    };

    try {
      const { error } = await supabase
        .from("appointment")
        .update(updatedData)
        .eq("pid", editModalItem.pid);

      if (error) throw error;

      try {
        await supabase.from("appointment_logs").insert([
          {
            appointment_id: editModalItem.pid,
            action: "EDITED",
            actor: "Doctor / Staff",
            reason: editForm.edit_reason || "Appointment details updated by staff",
            details: { previous: editModalItem, updated: updatedData },
          },
        ]);
      } catch (logErr) {
        console.warn("Log write error:", logErr);
      }

      setAppointments((prev) =>
        prev.map((a) => (a.pid === editModalItem.pid ? { ...a, ...updatedData } : a))
      );

      setEditModalItem(null);
      if (onUpdate) onUpdate();
      alert("✅ Appointment details updated successfully with change log.");
    } catch (err) {
      console.error(err);
      alert("Failed to update appointment: " + err.message);
    } finally {
      setEditingLoading(false);
    }
  };

  // ===================== TREAT & LOAD PRESCRIPTION & PATIENT HISTORY =====================
  const handleOpenTreatModal = async (item) => {
    setTreatModalItem(item);
    setLoadingRx(true);
    setExistingRxId(null);
    setPreviousRx(null);
    setShowPreviousDrawer(false);

    // Initial base form
    const baseForm = {
      doctor_name: "Dr. Ghulam Abbas Gill",
      patient_name: item.patientname || "",
      patient_phone: item.number || "",
      patient_age: item.age || "",
      patient_gender: item.gender || "Male",
      clinic_hospital: item.location || item.area || "Life Line Hospital, Lahore",
      appointment_date: item.appointment_datetime || new Date().toISOString(),
      weight: "",
      blood_pressure: "",
      blood_sugar: "",
      temperature: "",
      pulse_rate: "",
      symptoms: item.remarks || "",
      medicines: [
        { name: "Omeprazole", dosage: "40mg", timing: "1-0-0 (Morning - Before Meal)", duration: "14 days", instructions: "Empty stomach 30 mins before breakfast" },
      ],
      suggested_tests: "",
      diet_allowed: "Boiled rice, steamed vegetables, boiled chicken, oatmeal, plain yogurt, papaya, apple, plenty of water (8-10 glasses)",
      diet_avoid: "Spicy & chili foods, deep-fried items, carbonated sodas, citrus fruits/juices, bakery & refined flour, excessive tea/coffee",
      diet_notes: "Eat small frequent meals (4-5 times a day). Do not lie down within 2 hours after a meal.",
      doctor_advice: "Avoid mental stress, maintain gentle daily walking, avoid NSAIDs/painkillers on empty stomach.",
      follow_up_date: "",
    };

    try {
      // 1. Check if prescription exists for THIS exact appointment
      const { data: thisRx } = await supabase
        .from("prescriptions")
        .select("*")
        .eq("appointment_id", item.pid)
        .maybeSingle();

      if (thisRx) {
        setExistingRxId(thisRx.id);
        setPrescriptionForm({
          ...baseForm,
          ...thisRx,
          medicines: Array.isArray(thisRx.medicines) && thisRx.medicines.length > 0 ? thisRx.medicines : baseForm.medicines,
        });
      } else {
        setPrescriptionForm(baseForm);
      }

      // 2. Check if this same patient has PREVIOUS prescriptions (Recurring patient history)
      if (item.number) {
        let prevQuery = supabase
          .from("prescriptions")
          .select("*")
          .eq("patient_phone", item.number)
          .order("created_at", { ascending: false });

        if (thisRx) {
          prevQuery = prevQuery.neq("id", thisRx.id);
        } else {
          prevQuery = prevQuery.neq("appointment_id", item.pid);
        }

        const { data: pastRxList } = await prevQuery.limit(1);

        if (pastRxList && pastRxList.length > 0) {
          setPreviousRx(pastRxList[0]);
        }
      }
    } catch (err) {
      console.warn("Rx fetch error (using base template):", err);
      setPrescriptionForm(baseForm);
    } finally {
      setLoadingRx(false);
    }
  };

  // Re-use / Copy Previous Prescription
  const handleCopyPreviousRx = () => {
    if (!previousRx) return;
    setPrescriptionForm((prev) => ({
      ...prev,
      weight: previousRx.weight || prev.weight,
      blood_pressure: previousRx.blood_pressure || prev.blood_pressure,
      blood_sugar: previousRx.blood_sugar || prev.blood_sugar,
      pulse_rate: previousRx.pulse_rate || prev.pulse_rate,
      temperature: previousRx.temperature || prev.temperature,
      medicines: Array.isArray(previousRx.medicines) && previousRx.medicines.length > 0 ? previousRx.medicines : prev.medicines,
      suggested_tests: previousRx.suggested_tests || prev.suggested_tests,
      diet_allowed: previousRx.diet_allowed || prev.diet_allowed,
      diet_avoid: previousRx.diet_avoid || prev.diet_avoid,
      diet_notes: previousRx.diet_notes || prev.diet_notes,
      doctor_advice: previousRx.doctor_advice || prev.doctor_advice,
    }));
    alert("✅ Previous prescription medicines, diet plan, and tests copied into current form!");
  };

  // Medicine list management
  const handleAddMedicine = () => {
    setPrescriptionForm((prev) => ({
      ...prev,
      medicines: [
        ...prev.medicines,
        { name: "", dosage: "", timing: "1-0-1 (Morning & Night - After Meal)", duration: "7 days", instructions: "" },
      ],
    }));
  };

  const handleRemoveMedicine = (index) => {
    setPrescriptionForm((prev) => ({
      ...prev,
      medicines: prev.medicines.filter((_, i) => i !== index),
    }));
  };

  const handleMedicineChange = (index, field, value) => {
    setPrescriptionForm((prev) => {
      const updated = [...prev.medicines];
      updated[index][field] = value;
      return { ...prev, medicines: updated };
    });
  };

  // Quick tests tag click
  const handleAddQuickTest = (testName) => {
    setPrescriptionForm((prev) => {
      const current = prev.suggested_tests ? prev.suggested_tests.split(", ") : [];
      if (!current.includes(testName)) {
        current.push(testName);
      }
      return { ...prev, suggested_tests: current.join(", ") };
    });
  };

  // Save Prescription to Supabase and Prompt Print
  const handleSavePrescription = async (triggerPrint = true) => {
    if (!treatModalItem) return;
    setSavingPrescription(true);

    const prescriptionPayload = {
      appointment_id: treatModalItem.pid,
      doctor_name: prescriptionForm.doctor_name,
      patient_name: prescriptionForm.patient_name,
      patient_phone: prescriptionForm.patient_phone,
      patient_age: prescriptionForm.patient_age,
      patient_gender: prescriptionForm.patient_gender,
      clinic_hospital: prescriptionForm.clinic_hospital,
      appointment_date: prescriptionForm.appointment_date,
      weight: prescriptionForm.weight,
      blood_pressure: prescriptionForm.blood_pressure,
      blood_sugar: prescriptionForm.blood_sugar,
      temperature: prescriptionForm.temperature,
      pulse_rate: prescriptionForm.pulse_rate,
      symptoms: prescriptionForm.symptoms,
      medicines: prescriptionForm.medicines,
      suggested_tests: prescriptionForm.suggested_tests,
      doctor_advice: prescriptionForm.doctor_advice,
      diet_allowed: prescriptionForm.diet_allowed,
      diet_avoid: prescriptionForm.diet_avoid,
      diet_notes: prescriptionForm.diet_notes,
      follow_up_date: prescriptionForm.follow_up_date || null,
    };

    try {
      if (existingRxId) {
        // Update existing prescription
        await supabase.from("prescriptions").update(prescriptionPayload).eq("id", existingRxId);
      } else {
        // Insert new prescription
        const { data: insertedRx } = await supabase
          .from("prescriptions")
          .insert([prescriptionPayload])
          .select()
          .maybeSingle();

        if (insertedRx) {
          setExistingRxId(insertedRx.id);
        }
      }

      // Mark appointment as Treated (status = 2)
      await supabase.from("appointment").update({ status: 2 }).eq("pid", treatModalItem.pid);

      // Audit log
      try {
        await supabase.from("appointment_logs").insert([
          {
            appointment_id: treatModalItem.pid,
            action: "TREATED",
            actor: "Dr. Ghulam Abbas Gill",
            reason: "Prescription completed and saved.",
            details: { patient: prescriptionForm.patient_name, medicines_count: prescriptionForm.medicines.length },
          },
        ]);
      } catch (logErr) {
        console.warn("Log write error:", logErr);
      }

      // Update local state
      setAppointments((prev) =>
        prev.map((a) => (a.pid === treatModalItem.pid ? { ...a, status: 2 } : a))
      );

      // Print prescription
      if (triggerPrint) {
        printPrescriptionDocument({
          ...prescriptionPayload,
          token_id: treatModalItem.pid,
        });
      } else {
        alert("✅ Prescription and Diet Plan saved successfully!");
      }

      if (onUpdate) onUpdate();
    } catch (err) {
      console.error(err);
      alert("Error saving prescription: " + err.message);
    } finally {
      setSavingPrescription(false);
    }
  };

  // Direct Print from Table Action button
  const handleDirectPrintFromTable = async (item) => {
    try {
      const { data: rx } = await supabase
        .from("prescriptions")
        .select("*")
        .eq("appointment_id", item.pid)
        .maybeSingle();

      const rxToPrint = rx
        ? {
            ...rx,
            patient_name: rx.patient_name || item.patientname,
            patient_phone: rx.patient_phone || item.number,
            clinic_hospital: rx.clinic_hospital || item.location || item.area || "Life Line Hospital, Lahore",
            appointment_date: rx.appointment_date || item.appointment_datetime,
            token_id: item.pid,
          }
        : {
            doctor_name: "Dr. Ghulam Abbas Gill",
            patient_name: item.patientname,
            patient_phone: item.number,
            patient_age: item.age || "",
            patient_gender: item.gender || "Male",
            clinic_hospital: item.location || item.area || "Life Line Hospital, Lahore",
            appointment_date: item.appointment_datetime,
            symptoms: item.remarks || "Clinical Consultation",
            medicines: [
              {
                name: "Tab. Omeprazole (Risek)",
                dosage: "40mg",
                timing: "1-0-0 (Morning - Empty Stomach)",
                duration: "14 days",
                instructions: "Take with plain water 30 mins before breakfast",
              },
            ],
            diet_allowed: "Boiled rice, steamed vegetables, boiled chicken, oatmeal, plain yogurt, plenty of water (8-10 glasses)",
            diet_avoid: "Spicy & chili foods, deep-fried items, carbonated drinks, citrus juices, bakery & refined items",
            diet_notes: "Eat small frequent meals (4-5 times a day). Do not lie down within 2 hours after meal.",
            doctor_advice: "Maintain regular light walking, avoid mental stress, avoid NSAIDs on empty stomach.",
            token_id: item.pid,
          };

      printPrescriptionDocument(rxToPrint);
    } catch (err) {
      console.error(err);
      alert("Could not load prescription for print: " + err.message);
    }
  };

  // Status Badge Helper
  const getStatusBadge = (item) => {
    const status = Number(item.status);
    if (status === 3) {
      return (
        <span
          className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300 flex items-center gap-1 shadow-sm whitespace-nowrap"
          title={`Cancelled: ${item.cancellation_source || "Call"} - ${item.cancellation_reason || ""}`}
        >
          <FaBan size={10} /> Cancelled
        </span>
      );
    }
    if (status === 2) {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 flex items-center gap-1 shadow-sm whitespace-nowrap">
          <FaStethoscope size={10} /> Treated
        </span>
      );
    }
    if (status === 1) {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300 flex items-center gap-1 shadow-sm whitespace-nowrap">
          <FaCheck size={10} /> Approved
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300 flex items-center gap-1 shadow-sm whitespace-nowrap">
        <FaClock size={10} /> Pending
      </span>
    );
  };

  return (
    <div className="h-full flex flex-col bg-transparent">
      {/* ===================== FILTERS & CONTROLS (RESPONSIVE) ===================== */}
      <div className="bg-white/80 dark:bg-slate-800/80 p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-700 mb-5 shadow-sm space-y-3.5 no-print">
        {/* Quick Date & Category Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setDateFilterMode("today")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              dateFilterMode === "today"
                ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25 scale-[1.02]"
                : "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
            }`}
          >
            <FaCalendarAlt size={12} />
            <span>Today's Appointments</span>
          </button>

          <button
            onClick={() => setDateFilterMode("upcoming")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              dateFilterMode === "upcoming"
                ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25 scale-[1.02]"
                : "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
            }`}
          >
            <FaClock size={12} />
            <span>Upcoming</span>
          </button>

          <button
            onClick={() => setDateFilterMode("previous")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              dateFilterMode === "previous"
                ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25 scale-[1.02]"
                : "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
            }`}
          >
            <FaHistory size={12} />
            <span>Previous Dates</span>
          </button>

          <button
            onClick={() => setDateFilterMode("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              dateFilterMode === "all"
                ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25 scale-[1.02]"
                : "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
            }`}
          >
            All Appointments
          </button>

          <button
            onClick={() => setDateFilterMode("treated")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              dateFilterMode === "treated"
                ? "bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-md scale-[1.02]"
                : "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
            }`}
          >
            <FaStethoscope size={12} />
            <span>Treated Patients</span>
          </button>

          <button
            onClick={() => setDateFilterMode("cancelled")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              dateFilterMode === "cancelled"
                ? "bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-md scale-[1.02]"
                : "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
            }`}
          >
            <FaBan size={12} />
            <span>Cancelled (Calls)</span>
          </button>
        </div>

        {/* Secondary Filter Row */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          {/* Hospital Select */}
          <div className="sm:col-span-4 relative">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1">
              <FaHospital className="text-cyan-500" /> Hospital Clinic:
            </label>
            <select
              value={selectedHospital}
              onChange={(e) => setSelectedHospital(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-cyan-500 outline-none"
            >
              {HOSPITALS_LIST.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          </div>

          {/* Custom Date Search */}
          <div className="sm:col-span-3">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1">
              <FaCalendarAlt className="text-cyan-500" /> Specific Date:
            </label>
            <input
              type="date"
              value={customDate}
              onChange={(e) => {
                setCustomDate(e.target.value);
                if (e.target.value) setDateFilterMode("custom");
              }}
              className="w-full py-2 px-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-cyan-500 outline-none"
            />
          </div>

          {/* Search by Patient Name or Phone */}
          <div className="sm:col-span-5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1">
              <FaSearch className="text-cyan-500" /> Search Patient / Phone:
            </label>
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={12} />
              <input
                type="text"
                placeholder="Patient name, phone, or token ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-cyan-500 outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <IoClose size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ===================== APPOINTMENTS TABLE & CARDS (RESPONSIVE) ===================== */}
      <div className="flex-1 overflow-hidden no-print">
        {loading ? (
          <div className="h-64 flex flex-col items-center justify-center text-slate-400 gap-3">
            <div className="w-8 h-8 border-3 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-sm font-medium">Loading appointments...</p>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center p-6 bg-slate-50/50 dark:bg-slate-800/30 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
            <FaCalendarAlt className="text-4xl text-slate-300 dark:text-slate-600 mb-2" />
            <h4 className="font-semibold text-slate-700 dark:text-slate-300">
              No Appointments Found for Selected Filter
            </h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Try switching filters (e.g. "All Appointments" or select another hospital).
            </p>
          </div>
        ) : (
          <div className="w-full max-w-full min-w-0 flex flex-col bg-white/70 dark:bg-slate-800/70 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
            {/* Desktop / Tablet Table View - Constrained Scroll Container */}
            <div className="w-full max-w-full overflow-x-auto overflow-y-auto max-h-[540px] scrollbar-thin">
              <table className="w-full min-w-[720px] text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4"># Token</th>
                    <th className="py-3 px-4">Patient Name</th>
                    <th className="py-3 px-4">Phone / Contact</th>
                    <th className="py-3 px-4">Hospital / Location</th>
                    <th className="py-3 px-4">Date & Time</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {filteredAppointments.map((item, idx) => {
                    const isCancelled = Number(item.status) === 3;
                    const isTreated = Number(item.status) === 2;
                    return (
                      <tr
                        key={item.pid}
                        className={`hover:bg-cyan-50/40 dark:hover:bg-slate-700/30 transition-colors ${
                          isCancelled ? "opacity-60 bg-rose-50/20" : ""
                        }`}
                      >
                        <td className="py-3 px-4 text-xs font-mono font-bold text-slate-500">
                          #{item.pid}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-800 dark:text-slate-100">
                            {item.patientname}
                          </div>
                          {item.remarks && (
                            <div className="text-[11px] text-slate-400 truncate max-w-[200px]" title={item.remarks}>
                              {item.remarks}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {item.number ? (
                            <a
                              href={`tel:${item.number}`}
                              className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1.5"
                            >
                              <FaPhone size={10} /> {item.number}
                            </a>
                          ) : (
                            <span className="text-xs text-slate-400">N/A</span>
                          )}
                          <div className="text-[11px] text-slate-400 truncate max-w-[160px]">{item.email}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1 text-xs text-slate-700 dark:text-slate-300 font-semibold">
                            <FaHospital className="text-cyan-500 text-xs shrink-0" />
                            <span className="truncate max-w-[180px]">{item.location || item.area || "Main Clinic"}</span>
                          </div>
                          {item.area && item.location && (
                            <div className="text-[11px] text-slate-400 pl-4">{item.area}</div>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-xs text-slate-800 dark:text-slate-200">
                            {new Date(item.appointment_datetime).toLocaleDateString("en-US", {
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                            })}
                          </div>
                          <div className="text-xs text-slate-500">
                            {new Date(item.appointment_datetime).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center">{getStatusBadge(item)}</td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* TREAT / RX BUTTON */}
                            {!isCancelled && (
                              <button
                                onClick={() => handleOpenTreatModal(item)}
                                title={isTreated ? "View/Edit Saved Prescription" : "Treat Patient (Write Rx & Diet Plan)"}
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                                  isTreated
                                    ? "bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 hover:bg-purple-200"
                                    : "bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-md shadow-emerald-500/20"
                                }`}
                              >
                                <FaStethoscope size={11} />
                                <span>{isTreated ? "Rx View" : "Treat"}</span>
                              </button>
                            )}

                            {/* DEDICATED PRINT BUTTON (FOR TREATED PATIENTS) */}
                            {isTreated && (
                              <button
                                onClick={() => handleDirectPrintFromTable(item)}
                                title="Print Prescription Slip"
                                className="p-1.5 rounded-lg bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300 hover:bg-teal-200 transition-all cursor-pointer"
                              >
                                <FaPrint size={12} />
                              </button>
                            )}

                            {/* VIEW DETAILS */}
                            <button
                              onClick={() => setSelectedItem(item)}
                              title="View Patient Details"
                              className="p-1.5 rounded-lg bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-200 transition-all cursor-pointer"
                            >
                              <FaEye size={12} />
                            </button>

                            {/* EDIT BUTTON WITH LOG */}
                            {!isCancelled && (
                              <button
                                onClick={() => handleOpenEditModal(item)}
                                title="Edit Appointment (With History Log)"
                                className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 hover:bg-amber-200 transition-all cursor-pointer"
                              >
                                <FaEdit size={12} />
                              </button>
                            )}

                            {/* CANCEL BUTTON: HIDE IF CANCELLED OR ALREADY TREATED */}
                            {!isCancelled && !isTreated && (
                              <button
                                onClick={() => handleOpenCancelModal(item)}
                                title="Cancel Appointment (User Call Pe Cancel Karwaya)"
                                className="p-1.5 rounded-lg bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300 hover:bg-rose-200 transition-all cursor-pointer"
                              >
                                <FaBan size={12} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 text-xs text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row justify-between items-center gap-2">
              <span>
                Showing {filteredAppointments.length} of {appointments.length} appointments
              </span>
              <span className="text-[11px] text-slate-400">
                🔒 Audit Enabled: Edit & Cancellations are tracked with logs.
              </span>
            </div>
          </div>
        )}
      </div>

      {/* ===================== TREAT & RX & DIET MODAL (LOADS SAVED RX + PREVIOUS HISTORY) ===================== */}
      {treatModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-2 sm:p-4 md:p-6 overflow-y-auto animate-fadeIn no-print">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-4xl w-full p-4 sm:p-6 md:p-7 shadow-2xl border border-slate-200 dark:border-slate-800 my-auto max-h-[95vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 text-white flex items-center justify-center text-xl shadow-lg shrink-0">
                  <FaStethoscope />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                      Clinical Prescription & Diet Plan
                    </h3>
                    {existingRxId && (
                      <span className="text-[10px] font-bold uppercase bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 px-2 py-0.5 rounded-full">
                        Existing Saved Rx
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Dr. Ghulam Abbas Gill • Consultant Gastroenterologist & Hepatologist
                  </p>
                </div>
              </div>
              <button
                onClick={() => setTreatModalItem(null)}
                className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <IoClose size={22} />
              </button>
            </div>

            {/* PREVIOUS PRESCRIPTION BANNER FOR RECURRING PATIENTS */}
            {previousRx && (
              <div className="mt-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/40 dark:to-indigo-950/40 border border-blue-200 dark:border-blue-800 rounded-2xl text-xs space-y-2 shrink-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-blue-900 dark:text-blue-200 font-bold">
                    <FaHistory className="text-blue-600" />
                    <span>
                      Previous Medical Record Found: Treated on {new Date(previousRx.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowPreviousDrawer(!showPreviousDrawer)}
                      className="px-2.5 py-1 bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-700 rounded-lg text-blue-700 dark:text-blue-300 font-bold text-[11px] flex items-center gap-1 cursor-pointer hover:bg-blue-50"
                    >
                      {showPreviousDrawer ? <FaChevronUp size={10} /> : <FaChevronDown size={10} />}
                      <span>{showPreviousDrawer ? "Hide Past Rx" : "View Past Rx"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyPreviousRx}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-[11px] flex items-center gap-1 cursor-pointer shadow-sm"
                    >
                      <FaCopy size={10} />
                      <span>Copy Previous Medicines & Diet</span>
                    </button>
                  </div>
                </div>

                {/* Collapsible Previous Rx Drawer */}
                {showPreviousDrawer && (
                  <div className="mt-2 p-3 bg-white dark:bg-slate-900 rounded-xl border border-blue-100 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 space-y-2">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px]">
                      <div>BP: {previousRx.blood_pressure || "N/A"}</div>
                      <div>Weight: {previousRx.weight || "N/A"}</div>
                      <div>Sugar: {previousRx.blood_sugar || "N/A"}</div>
                      <div>Date: {new Date(previousRx.created_at).toLocaleDateString()}</div>
                    </div>
                    <div>
                      <strong className="text-slate-900 dark:text-slate-100 block mb-0.5">Previous Medicines:</strong>
                      <div className="flex flex-wrap gap-1">
                        {previousRx.medicines?.map((m, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-semibold text-[11px]">
                            {m.name} ({m.dosage}) - {m.timing}
                          </span>
                        ))}
                      </div>
                    </div>
                    {previousRx.diet_allowed && (
                      <div className="text-[11px]">
                        <strong>Previous Diet Allowed:</strong> {previousRx.diet_allowed}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Scrollable Form Content */}
            <div className="flex-1 overflow-y-auto py-3 space-y-4 text-xs sm:text-sm">
              {loadingRx ? (
                <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-2">
                  <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-xs">Loading patient prescription records...</p>
                </div>
              ) : (
                <>
                  {/* Patient Basic Details (Auto-filled) */}
                  <div className="p-3.5 sm:p-4 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/40 rounded-2xl grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">Patient Name:</span>
                      <input
                        type="text"
                        value={prescriptionForm.patient_name}
                        onChange={(e) => setPrescriptionForm({ ...prescriptionForm, patient_name: e.target.value })}
                        className="w-full mt-1 font-bold text-sm bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">Contact Phone:</span>
                      <input
                        type="text"
                        value={prescriptionForm.patient_phone}
                        onChange={(e) => setPrescriptionForm({ ...prescriptionForm, patient_phone: e.target.value })}
                        className="w-full mt-1 font-semibold text-sm bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">Age (Optional):</span>
                      <input
                        type="text"
                        placeholder="e.g. 35 yrs"
                        value={prescriptionForm.patient_age}
                        onChange={(e) => setPrescriptionForm({ ...prescriptionForm, patient_age: e.target.value })}
                        className="w-full mt-1 bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">Gender:</span>
                      <select
                        value={prescriptionForm.patient_gender}
                        onChange={(e) => setPrescriptionForm({ ...prescriptionForm, patient_gender: e.target.value })}
                        className="w-full mt-1 bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  {/* Patient Vitals (Optional) */}
                  <div>
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                      <FaNotesMedical className="text-cyan-500" /> Patient Vitals (Optional - Saved in DB)
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                      <div className="bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                        <label className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Weight</label>
                        <input
                          type="text"
                          placeholder="e.g. 72 kg"
                          value={prescriptionForm.weight}
                          onChange={(e) => setPrescriptionForm({ ...prescriptionForm, weight: e.target.value })}
                          className="w-full bg-transparent font-semibold text-xs text-slate-800 dark:text-slate-100 outline-none"
                        />
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                        <label className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Blood Pressure</label>
                        <input
                          type="text"
                          placeholder="e.g. 120/80"
                          value={prescriptionForm.blood_pressure}
                          onChange={(e) => setPrescriptionForm({ ...prescriptionForm, blood_pressure: e.target.value })}
                          className="w-full bg-transparent font-semibold text-xs text-slate-800 dark:text-slate-100 outline-none"
                        />
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                        <label className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Blood Sugar</label>
                        <input
                          type="text"
                          placeholder="e.g. 110 mg/dL"
                          value={prescriptionForm.blood_sugar}
                          onChange={(e) => setPrescriptionForm({ ...prescriptionForm, blood_sugar: e.target.value })}
                          className="w-full bg-transparent font-semibold text-xs text-slate-800 dark:text-slate-100 outline-none"
                        />
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                        <label className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Temperature</label>
                        <input
                          type="text"
                          placeholder="e.g. 98.6 °F"
                          value={prescriptionForm.temperature}
                          onChange={(e) => setPrescriptionForm({ ...prescriptionForm, temperature: e.target.value })}
                          className="w-full bg-transparent font-semibold text-xs text-slate-800 dark:text-slate-100 outline-none"
                        />
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-800 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 col-span-2 sm:col-span-1">
                        <label className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">Pulse Rate</label>
                        <input
                          type="text"
                          placeholder="e.g. 76 bpm"
                          value={prescriptionForm.pulse_rate}
                          onChange={(e) => setPrescriptionForm({ ...prescriptionForm, pulse_rate: e.target.value })}
                          className="w-full bg-transparent font-semibold text-xs text-slate-800 dark:text-slate-100 outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Chief Complaints / Symptoms */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                      Chief Complaints / Symptoms:
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Acid peptic disease, abdominal pain, bloating, reflux for 2 weeks..."
                      value={prescriptionForm.symptoms}
                      onChange={(e) => setPrescriptionForm({ ...prescriptionForm, symptoms: e.target.value })}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100"
                    />
                  </div>

                  {/* Rx Medicines List (Dynamic Add/Remove) */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                        <span className="text-base text-emerald-600 font-serif font-bold">℞</span> Prescribed Medicines
                      </h4>
                      <button
                        type="button"
                        onClick={handleAddMedicine}
                        className="px-3 py-1 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer hover:bg-emerald-200"
                      >
                        <FaPlus size={10} /> Add Medicine
                      </button>
                    </div>

                    <div className="space-y-2">
                      {prescriptionForm.medicines.map((med, index) => (
                        <div
                          key={index}
                          className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                        >
                          <div className="sm:col-span-3">
                            <input
                              type="text"
                              placeholder="Medicine Name (e.g. Omeprazole)"
                              value={med.name}
                              onChange={(e) => handleMedicineChange(index, "name", e.target.value)}
                              className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold text-slate-800 dark:text-slate-100"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <input
                              type="text"
                              placeholder="Dosage (40mg)"
                              value={med.dosage}
                              onChange={(e) => handleMedicineChange(index, "dosage", e.target.value)}
                              className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-800 dark:text-slate-100"
                            />
                          </div>
                          <div className="sm:col-span-3">
                            <select
                              value={med.timing}
                              onChange={(e) => handleMedicineChange(index, "timing", e.target.value)}
                              className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-800 dark:text-slate-100"
                            >
                              <option value="1-0-0 (Morning - Before Meal)">1-0-0 (Morning - Before Meal)</option>
                              <option value="1-0-1 (Morning & Night - After Meal)">1-0-1 (Morning & Night - After Meal)</option>
                              <option value="1-1-1 (Thrice Daily - After Meal)">1-1-1 (Thrice Daily - After Meal)</option>
                              <option value="0-0-1 (Night at Bedtime)">0-0-1 (Night at Bedtime)</option>
                              <option value="As Needed (SOS / Pain)">As Needed (SOS / Pain)</option>
                            </select>
                          </div>
                          <div className="sm:col-span-2">
                            <input
                              type="text"
                              placeholder="Duration (14 days)"
                              value={med.duration}
                              onChange={(e) => handleMedicineChange(index, "duration", e.target.value)}
                              className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-800 dark:text-slate-100"
                            />
                          </div>
                          <div className="sm:col-span-2 flex items-center justify-end">
                            <button
                              type="button"
                              onClick={() => handleRemoveMedicine(index)}
                              className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                              title="Remove Medicine"
                            >
                              <FaTrash size={12} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Suggested Diagnostic Tests */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                      Suggested Diagnostic Tests / Investigations:
                    </label>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {[
                        "Upper GI Endoscopy",
                        "Colonoscopy",
                        "LFT (Liver Function Tests)",
                        "CBC",
                        "Ultrasound Abdomen",
                        "H. Pylori Stool Antigen",
                        "HBsAg & Anti-HCV",
                        "Serum Ferritin",
                      ].map((test) => (
                        <button
                          key={test}
                          type="button"
                          onClick={() => handleAddQuickTest(test)}
                          className="px-2 py-1 bg-cyan-50 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800 rounded-md text-[11px] font-semibold hover:bg-cyan-100 cursor-pointer"
                        >
                          + {test}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      placeholder="e.g. Upper GI Endoscopy, CBC, LFTs, Ultrasound Abdomen..."
                      value={prescriptionForm.suggested_tests}
                      onChange={(e) => setPrescriptionForm({ ...prescriptionForm, suggested_tests: e.target.value })}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100"
                    />
                  </div>

                  {/* DIET PLANNING (What to eat / What to avoid) */}
                  <div className="p-3.5 sm:p-4 bg-gradient-to-br from-amber-50/70 via-white to-emerald-50/70 dark:from-slate-800 dark:to-slate-850 border border-amber-200/70 dark:border-slate-700 rounded-2xl space-y-3">
                    <div className="flex items-center gap-2 text-amber-800 dark:text-amber-400 font-extrabold text-xs uppercase tracking-wider">
                      <FaAppleAlt />
                      <span>Clinical Diet Planning (Gastroenterology Guidelines)</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="font-bold text-emerald-800 dark:text-emerald-400 block mb-1">
                          ✅ Allowed Foods (Kiya Khana Hai):
                        </label>
                        <textarea
                          rows={3}
                          value={prescriptionForm.diet_allowed}
                          onChange={(e) => setPrescriptionForm({ ...prescriptionForm, diet_allowed: e.target.value })}
                          className="w-full p-2.5 bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/50 rounded-xl text-xs resize-none text-slate-800 dark:text-slate-100"
                        />
                      </div>

                      <div>
                        <label className="font-bold text-rose-800 dark:text-rose-400 block mb-1">
                          ❌ Restricted Foods (Kiya Nahi Khana):
                        </label>
                        <textarea
                          rows={3}
                          value={prescriptionForm.diet_avoid}
                          onChange={(e) => setPrescriptionForm({ ...prescriptionForm, diet_avoid: e.target.value })}
                          className="w-full p-2.5 bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800/50 rounded-xl text-xs resize-none text-slate-800 dark:text-slate-100"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1 text-xs">
                        Dietary Instructions & Meal Timings:
                      </label>
                      <input
                        type="text"
                        value={prescriptionForm.diet_notes}
                        onChange={(e) => setPrescriptionForm({ ...prescriptionForm, diet_notes: e.target.value })}
                        className="w-full p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  {/* General Advice & Follow-Up Date */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                        General Clinical Advice / Remarks:
                      </label>
                      <input
                        type="text"
                        value={prescriptionForm.doctor_advice}
                        onChange={(e) => setPrescriptionForm({ ...prescriptionForm, doctor_advice: e.target.value })}
                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                        Next Follow-up Date:
                      </label>
                      <input
                        type="date"
                        value={prescriptionForm.follow_up_date}
                        onChange={(e) => setPrescriptionForm({ ...prescriptionForm, follow_up_date: e.target.value })}
                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Modal Bottom Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800 shrink-0">
              <button
                type="button"
                onClick={() => {
                  printPrescriptionDocument({
                    ...prescriptionForm,
                    token_id: treatModalItem?.pid || 1,
                  });
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <FaPrint /> Print Preview
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTreatModalItem(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={savingPrescription}
                  onClick={() => handleSavePrescription(true)}
                  className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <FaSave /> {savingPrescription ? "Saving..." : "Save Rx & Print"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== CANCEL APPOINTMENT MODAL (CALL LOG) ===================== */}
      {cancelModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn no-print">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-rose-100 dark:border-rose-900/30">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-900/50 text-rose-600 flex items-center justify-center text-xl">
                <FaPhoneAlt />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Cancel Appointment</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Record Cancellation & Audit Log</p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl mb-4 text-xs space-y-1">
              <p>
                <strong className="text-slate-700 dark:text-slate-300">Patient:</strong> {cancelModalItem.patientname}
              </p>
              <p>
                <strong className="text-slate-700 dark:text-slate-300">Phone:</strong> {cancelModalItem.number}
              </p>
              <p>
                <strong className="text-slate-700 dark:text-slate-300">Slot:</strong>{" "}
                {new Date(cancelModalItem.appointment_datetime).toLocaleString()}
              </p>
            </div>

            <div className="space-y-3.5 mb-5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Cancellation Source / Call Type:
                </label>
                <select
                  value={cancellationSource}
                  onChange={(e) => setCancellationSource(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-100"
                >
                  <option value="Patient Call (User Call Pe Cancel Karwaya)">
                    📞 Patient Call (User Call Pe Cancel Karwaya)
                  </option>
                  <option value="Patient WhatsApp Request">💬 Patient WhatsApp Request</option>
                  <option value="Patient Emergency / Unavailable">🚨 Patient Emergency / Personal Issue</option>
                  <option value="Doctor Reschedule / Unavailable">👨‍⚕️ Doctor Reschedule / Emergency</option>
                  <option value="No-Show (Patient Did Not Arrive)">❌ No-Show (Patient Did Not Arrive)</option>
                  <option value="Other Custom Reason">📝 Other Reason</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Cancellation Notes & Reason (For Audit Log):
                </label>
                <textarea
                  rows={3}
                  value={cancellationReason}
                  onChange={(e) => setCancellationReason(e.target.value)}
                  placeholder="e.g. Patient called saying they have an emergency and wish to cancel..."
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-rose-500 outline-none resize-none"
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setCancelModalItem(null)}
                className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Go Back
              </button>
              <button
                disabled={cancellingLoading}
                onClick={handleConfirmCancel}
                className="px-5 py-2 bg-gradient-to-r from-rose-500 to-pink-600 text-white rounded-xl text-xs font-bold hover:shadow-lg transition-all cursor-pointer flex items-center gap-1.5"
              >
                <FaBan /> {cancellingLoading ? "Cancelling..." : "Confirm Cancellation (Log Call)"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================== EDIT APPOINTMENT MODAL ===================== */}
      {editModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn no-print">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-amber-100 dark:border-amber-900/30">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-lg">
                  <FaEdit />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Edit Appointment</h3>
                  <p className="text-xs text-slate-500">Appointment #{editModalItem.pid} (Changes Logged)</p>
                </div>
              </div>
              <button
                onClick={() => setEditModalItem(null)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <IoClose size={20} />
              </button>
            </div>

            <form onSubmit={handleConfirmEdit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Patient Name *</label>
                  <input
                    type="text"
                    required
                    value={editForm.patientname}
                    onChange={(e) => setEditForm({ ...editForm, patientname: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={editForm.number}
                    onChange={(e) => setEditForm({ ...editForm, number: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Hospital Clinic</label>
                  <select
                    value={editForm.location}
                    onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100"
                  >
                    <option value="Life Line Hospital">Life Line Hospital (Johar Town)</option>
                    <option value="Al Shafi Specialist Clinic">Al Shafi Specialist Clinic (Chahmeeran)</option>
                    <option value="Sadiq Hospital">Sadiq Hospital (Rahim Yar Khan)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Date & Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={editForm.appointment_datetime}
                    onChange={(e) => setEditForm({ ...editForm, appointment_datetime: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Symptoms / Remarks</label>
                <input
                  type="text"
                  value={editForm.remarks}
                  onChange={(e) => setEditForm({ ...editForm, remarks: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                  Reason for Edit (For Audit Log):
                </label>
                <input
                  type="text"
                  placeholder="e.g. Patient called to reschedule time"
                  value={editForm.edit_reason}
                  onChange={(e) => setEditForm({ ...editForm, edit_reason: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-slate-100 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setEditModalItem(null)}
                  className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editingLoading}
                  className="px-5 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl text-xs font-bold hover:shadow-lg transition-all cursor-pointer"
                >
                  {editingLoading ? "Saving..." : "Save Changes & Log"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================== VIEW DETAILS MODAL ===================== */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn no-print">
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 dark:border-slate-700 relative">
            <button
              onClick={() => setSelectedItem(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 transition-all cursor-pointer"
            >
              <IoClose size={20} />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                {selectedItem.patientname?.charAt(0) || "P"}
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">{selectedItem.patientname}</h3>
                <span className="text-xs text-slate-400">Token ID: #{selectedItem.pid}</span>
              </div>
            </div>

            <div className="space-y-3 mb-5 text-xs text-slate-700 dark:text-slate-300">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 flex items-center gap-3">
                <FaPhone className="text-cyan-500" />
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Phone Number</span>
                  <a href={`tel:${selectedItem.number}`} className="font-bold text-cyan-600 text-sm">
                    {selectedItem.number || "Not provided"}
                  </a>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 flex items-center gap-3">
                <FaHospital className="text-cyan-500" />
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Hospital / Location</span>
                  <p className="font-bold">{selectedItem.location || selectedItem.area || "Main Clinic"}</p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 flex items-center gap-3">
                <FaCalendarAlt className="text-cyan-500" />
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Scheduled Date & Time</span>
                  <p className="font-bold">{new Date(selectedItem.appointment_datetime).toLocaleString()}</p>
                </div>
              </div>

              {selectedItem.remarks && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 flex items-start gap-3">
                  <FaNotesMedical className="text-cyan-500 mt-1" />
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Consultation Reason / Remarks</span>
                    <p className="italic text-slate-600 dark:text-slate-300 mt-0.5">{selectedItem.remarks}</p>
                  </div>
                </div>
              )}

              {/* Cancellation Log info if cancelled */}
              {Number(selectedItem.status) === 3 && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 space-y-1">
                  <span className="text-[10px] font-extrabold uppercase flex items-center gap-1">
                    <FaBan /> Cancellation Audit Log:
                  </span>
                  <p className="text-xs">
                    <strong>Source:</strong> {selectedItem.cancellation_source || "Patient Call"}
                  </p>
                  <p className="text-xs">
                    <strong>Reason:</strong> {selectedItem.cancellation_reason || "Cancelled via call"}
                  </p>
                  {selectedItem.cancelled_at && (
                    <p className="text-[11px] opacity-80">
                      <strong>Cancelled At:</strong> {new Date(selectedItem.cancelled_at).toLocaleString()}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="flex gap-2 justify-end pt-3 border-t border-slate-100 dark:border-slate-700">
              <button
                onClick={() => setSelectedItem(null)}
                className="px-5 py-2 bg-slate-100 dark:bg-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientDetails;
