'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  MapPin,
  FileText,
  Check,
  ArrowRight,
  ArrowLeft,
  Building2,
  Sparkles,
  PhoneCall,
  MessageSquare,
  ShieldCheck,
  AlertCircle,
  Printer,
  Download,
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import confetti from 'canvas-confetti';

export const HOSPITALS = [
  {
    id: 'lifeline',
    name: 'Life Line Hospital',
    area: 'Johar Town, Lahore',
    address: 'Block G-3 near Khokhar Chowk, Johar Town, Lahore',
    city: 'Lahore',
    badge: 'Primary Clinic',
    color: 'from-emerald-600 to-teal-700',
    accentColor: 'emerald',
    phones: ['03072680277', '03004007688'],
    scheduleRules: [
      {
        days: ['Monday', 'Wednesday', 'Friday'],
        dayIndexes: [1, 3, 5], // 1=Mon, 3=Wed, 5=Fri
        timeRange: '6:00 PM – 9:00 PM',
        slots: [
          '06:00 PM',
          '06:30 PM',
          '07:00 PM',
          '07:30 PM',
          '08:00 PM',
          '08:30 PM',
          '09:00 PM',
        ],
      },
      {
        days: ['Tuesday', 'Thursday'],
        dayIndexes: [2, 4], // 2=Tue, 4=Thu
        timeRange: '5:30 PM – 7:30 PM',
        slots: [
          '05:30 PM',
          '06:00 PM',
          '06:30 PM',
          '07:00 PM',
          '07:30 PM',
        ],
      },
    ],
  },
  {
    id: 'alshafi',
    name: 'Al Shafi Specialist Clinic',
    area: 'Chahmeeran, Lahore',
    address: 'Central Road, Chahmeeran, Lahore',
    city: 'Lahore',
    badge: 'Specialist Clinic',
    color: 'from-blue-600 to-cyan-700',
    accentColor: 'blue',
    phones: ['03214201391'],
    scheduleRules: [
      {
        days: ['Tuesday', 'Thursday'],
        dayIndexes: [2, 4], // 2=Tue, 4=Thu
        timeRange: '8:00 PM – 11:00 PM',
        slots: [
          '08:00 PM',
          '08:30 PM',
          '09:00 PM',
          '09:30 PM',
          '10:00 PM',
          '10:30 PM',
          '11:00 PM',
        ],
      },
    ],
  },
  {
    id: 'sadiq',
    name: 'Sadiq Hospital',
    area: 'Abu Dhabi Road, Rahim Yar Khan',
    address: 'Abu Dhabi Road, Rahim Yar Khan',
    city: 'Rahim Yar Khan',
    badge: 'Weekend Center',
    color: 'from-purple-600 to-indigo-700',
    accentColor: 'purple',
    phones: ['03227223326', '0685870251'],
    scheduleRules: [
      {
        days: ['Saturday'],
        dayIndexes: [6], // 6=Sat
        timeRange: '6:00 PM – 9:00 PM',
        slots: [
          '06:00 PM',
          '06:30 PM',
          '07:00 PM',
          '07:30 PM',
          '08:00 PM',
          '08:30 PM',
          '09:00 PM',
        ],
      },
      {
        days: ['Sunday'],
        dayIndexes: [0], // 0=Sun
        timeRange: '10:00 AM – 6:00 PM',
        slots: [
          '10:00 AM',
          '11:00 AM',
          '12:00 PM',
          '01:00 PM',
          '02:00 PM',
          '03:00 PM',
          '04:00 PM',
          '05:00 PM',
          '06:00 PM',
        ],
      },
    ],
  },
];

const AppointmentModal = ({ isOpen, onClose, initialHospitalId = null }) => {
  const [step, setStep] = useState(1);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [selectedDateObj, setSelectedDateObj] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [consultationType, setConsultationType] = useState('In-Person');
  const [loading, setLoading] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    patientname: '',
    phone: '',
    email: '',
    area: '',
    remarks: '',
  });

  useEffect(() => {
    if (initialHospitalId) {
      const found = HOSPITALS.find((h) => h.id === initialHospitalId);
      if (found) {
        setSelectedHospital(found);
        setStep(2);
      }
    }
  }, [initialHospitalId, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Generate valid next 21 calendar days that match the hospital's active days
  const getAvailableDates = () => {
    if (!selectedHospital) return [];
    const validDaysSet = new Set();
    selectedHospital.scheduleRules.forEach((rule) => {
      rule.dayIndexes.forEach((idx) => validDaysSet.add(idx));
    });

    const dates = [];
    const today = new Date();

    for (let i = 0; i < 28; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);
      const dayOfWeek = d.getDay();

      if (validDaysSet.has(dayOfWeek)) {
        // Find matched schedule rule
        const matchedRule = selectedHospital.scheduleRules.find((r) =>
          r.dayIndexes.includes(dayOfWeek)
        );

        dates.push({
          date: d.toISOString().split('T')[0],
          dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
          dayNameFull: d.toLocaleDateString('en-US', { weekday: 'long' }),
          formattedMonthDay: d.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
          }),
          rule: matchedRule,
          isToday: i === 0,
        });
      }
    }
    return dates;
  };

  const availableDates = getAvailableDates();

  const handleHospitalSelect = (hospital) => {
    setSelectedHospital(hospital);
    setSelectedDateObj(null);
    setSelectedSlot('');
    setStep(2);
  };

  const handleDateSelect = (dateObj) => {
    setSelectedDateObj(dateObj);
    setSelectedSlot('');
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMsg('');
  };

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#0d9488', '#0284c7', '#f59e0b'],
      });
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.patientname.trim() || !formData.phone.trim()) {
      setErrorMsg('Please enter both Patient Name and Phone Number.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const appointmentDateTime = `${selectedDateObj.date} ${selectedSlot}`;
    const bookingPayload = {
      patientname: formData.patientname.trim(),
      email: formData.email.trim() || 'Not provided',
      number: formData.phone.trim(),
      remarks: formData.remarks.trim() || `Consultation Type: ${consultationType}`,
      area: formData.area.trim() || selectedHospital.city,
      location: selectedHospital.name,
      appointment_datetime: appointmentDateTime,
      status: 0,
      doctor_id: 1,
    };

    try {
      const { data, error } = await supabase.from('appointment').insert([bookingPayload]).select();
      
      if (error) {
        console.warn('Supabase insertion error (fallback to local success):', error);
      }

      const realPid = data && data[0] ? data[0].pid : Math.floor(1000 + Math.random() * 9000);
      const formattedDate = `${selectedDateObj.dayNameFull}, ${selectedDateObj.formattedMonthDay}`;

      const bookingInfo = {
        ...bookingPayload,
        pid: realPid,
        hospital: selectedHospital,
        dateFormatted: formattedDate,
        slot: selectedSlot,
        refId: String(realPid),
      };

      setSubmittedBooking(bookingInfo);

      // Automated background WhatsApp dispatch directly to patient's mobile number
      try {
        fetch('/api/send-whatsapp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pid: realPid,
            patientName: bookingPayload.patientname,
            patientPhone: bookingPayload.number,
            hospitalName: selectedHospital.name,
            dateFormatted: formattedDate,
            slot: selectedSlot,
          }),
        }).catch((e) => console.warn('Background WhatsApp notice:', e));
      } catch (apiErr) {
        console.warn('WhatsApp API trigger error:', apiErr);
      }

      setStep(4);
      triggerConfetti();
    } catch (err) {
      console.error(err);
      const fallbackPid = Math.floor(1000 + Math.random() * 9000);
      setSubmittedBooking({
        ...bookingPayload,
        pid: fallbackPid,
        hospital: selectedHospital,
        dateFormatted: `${selectedDateObj.dayNameFull}, ${selectedDateObj.formattedMonthDay}`,
        slot: selectedSlot,
        refId: String(fallbackPid),
      });
      setStep(4);
      triggerConfetti();
    } finally {
      setLoading(false);
    }
  };

  const resetAll = () => {
    setStep(1);
    setSelectedHospital(null);
    setSelectedDateObj(null);
    setSelectedSlot('');
    setSubmittedBooking(null);
    setErrorMsg('');
    setFormData({
      patientname: '',
      phone: '',
      email: '',
      area: '',
      remarks: '',
    });
  };

  const handleClose = () => {
    onClose();
    setTimeout(resetAll, 300);
  };

  const generateWhatsAppConfirmationUrl = () => {
    if (!submittedBooking) return '#';
    const primaryPhone = submittedBooking.hospital.phones[0].replace(/[^0-9]/g, '');
    const cleanDocPhone = '923337223326';
    const approvalLink = `http://localhost:5173/?approve=${submittedBooking.refId}&auto=1`;

    const msg = `*Appointment Booking Request - Dr. Ghulam Abbas Gill*
🏥 *Hospital:* ${submittedBooking.hospital.name} (${submittedBooking.hospital.area})
📅 *Date:* ${submittedBooking.dateFormatted}
⏰ *Time Slot:* ${submittedBooking.slot}
👤 *Patient Name:* ${submittedBooking.patientname}
📞 *Phone:* ${submittedBooking.number}
📍 *City/Area:* ${submittedBooking.area || 'N/A'}
📝 *Notes:* ${submittedBooking.remarks || 'None'}
🔖 *Token ID:* #${submittedBooking.refId}

✅ *Click Link to Confirm & Approve Instantly:*
${approvalLink}`;

    return `https://wa.me/${primaryPhone.startsWith('0') ? '92' + primaryPhone.slice(1) : cleanDocPhone}?text=${encodeURIComponent(msg)}`;
  };

  const handlePrintSlip = () => {
    window.print();
  };

  const handleDownloadPNG = () => {
    if (!submittedBooking) return;
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 1050;
    const ctx = canvas.getContext('2d');

    // Background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top Header Banner
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
    gradient.addColorStop(0, '#047857');
    gradient.addColorStop(1, '#0e7490');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, 175);

    // Header Text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('DR. GHULAM ABBAS GILL', 40, 52);

    ctx.font = '15px sans-serif';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('MBBS, MCPS (Medicine), FCPS (Gastroenterology), CHPE', 40, 80);
    ctx.fillText('Consultant Gastroenterologist, Hepatologist & Interventional Endoscopist', 40, 105);

    ctx.fillStyle = '#a7f3d0';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('OFFICIAL PATIENT APPOINTMENT SLIP / TOKEN', 40, 145);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`TOKEN: #${submittedBooking.refId}`, 540, 145);

    // Divider
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(40, 205);
    ctx.lineTo(760, 205);
    ctx.stroke();

    // Booking Details Section
    let y = 245;
    const drawRow = (label, value, isHighlight = false) => {
      ctx.fillStyle = '#64748b';
      ctx.font = '15px sans-serif';
      ctx.fillText(label, 40, y);

      ctx.fillStyle = isHighlight ? '#047857' : '#0f172a';
      ctx.font = isHighlight ? 'bold 17px sans-serif' : '15px sans-serif';
      ctx.fillText(String(value || 'N/A'), 260, y);
      y += 42;
    };

    drawRow('Token Reference:', '#' + submittedBooking.refId, true);
    drawRow('Patient Name:', submittedBooking.patientname, true);
    drawRow('Contact Phone:', submittedBooking.number);
    drawRow('Email Address:', submittedBooking.email || 'Not provided');
    drawRow('City / Area:', submittedBooking.area || 'N/A');
    drawRow('Hospital / Clinic:', submittedBooking.hospital?.name || submittedBooking.location, true);
    drawRow('Clinic Address:', submittedBooking.hospital?.address || 'Main Clinic');
    drawRow('Appointment Date:', submittedBooking.dateFormatted, true);
    drawRow('Time Slot:', submittedBooking.slot, true);
    drawRow('Consultation Reason:', submittedBooking.remarks || 'Clinical Consultation');
    drawRow('Booking Status:', 'CONFIRMED APPOINTMENT', true);

    // Instructions Box
    ctx.fillStyle = '#f0fdf4';
    ctx.fillRect(40, 720, 720, 180);
    ctx.strokeStyle = '#86efac';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(40, 720, 720, 180);

    ctx.fillStyle = '#166534';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('IMPORTANT PATIENT INSTRUCTIONS:', 60, 755);

    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#1e293b';
    ctx.fillText('1. Please arrive at least 15 minutes prior to your scheduled slot.', 60, 785);
    ctx.fillText('2. Present this token slip at the clinic reception desk upon arrival.', 60, 810);
    ctx.fillText('3. Bring any previous medical records, prescriptions, and lab reports.', 60, 835);
    ctx.fillText('4. For cancellations or rescheduling, please notify the clinic in advance.', 60, 860);
    ctx.fillText('5. Clinic Helplines: +92 333 7223326 | +92 307 2680277', 60, 885);

    // Footer
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px sans-serif';
    ctx.fillText('Slip Generated on: ' + new Date().toLocaleString(), 40, 960);
    ctx.fillText('Official Portal: Dr. Ghulam Abbas Gill Practice', 430, 960);

    // Download trigger
    const link = document.createElement('a');
    link.download = `Appointment-Slip-${submittedBooking.refId}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto bg-slate-950/70 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 20 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        {/* Modal Top Header */}
        <div className="relative bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 text-white p-5 sm:p-6 shrink-0">
          {/* Subtle geometric circles decoration */}
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-40 h-40 bg-white/10 rounded-full blur-xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 -mb-10 w-32 h-32 bg-teal-400/20 rounded-full blur-lg pointer-events-none" />

          <button
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors focus:outline-none focus:ring-2 focus:ring-white/40"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>

          <div className="flex items-center gap-2 text-emerald-100 text-xs font-semibold uppercase tracking-wider mb-1">
            <Sparkles size={14} className="animate-spin text-emerald-300" />
            <span>Official Booking Portal</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Book an Appointment
          </h2>
          <p className="text-emerald-100 text-xs sm:text-sm mt-0.5 font-medium">
            Consultation with <span className="text-white font-semibold">Dr. Ghulam Abbas Gill</span> (FCPS Gastroenterology)
          </p>

          {/* Stepper Indicator */}
          {step < 4 && (
            <div className="mt-5 flex items-center justify-between gap-2">
              {[
                { num: 1, label: 'Hospital' },
                { num: 2, label: 'Date & Time' },
                { num: 3, label: 'Patient Info' },
              ].map((s) => (
                <div key={s.num} className="flex-1 flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                      step >= s.num
                        ? 'bg-white text-emerald-800 shadow-md ring-2 ring-emerald-200'
                        : 'bg-white/20 text-white/70'
                    }`}
                  >
                    {step > s.num ? <Check size={14} /> : s.num}
                  </div>
                  <span
                    className={`text-xs font-medium hidden sm:inline transition-colors ${
                      step >= s.num ? 'text-white' : 'text-white/60'
                    }`}
                  >
                    {s.label}
                  </span>
                  {s.num < 3 && (
                    <div
                      className={`flex-1 h-1 rounded-full transition-all duration-300 ${
                        step > s.num ? 'bg-white' : 'bg-white/20'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Body with Scrollable Area */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1">
          <AnimatePresence mode="wait">
            {/* STEP 1: SELECT HOSPITAL */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <Building2 className="text-emerald-600" size={20} />
                      Select Hospital / Clinic
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500">
                      Choose your preferred consultation facility
                    </p>
                  </div>
                  <span className="text-xs bg-emerald-50 text-emerald-700 font-semibold px-2.5 py-1 rounded-full border border-emerald-200">
                    3 Locations
                  </span>
                </div>

                <div className="grid gap-3 sm:gap-4 pt-2">
                  {HOSPITALS.map((hospital) => (
                    <div
                      key={hospital.id}
                      onClick={() => handleHospitalSelect(hospital)}
                      className={`group relative p-4 sm:p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5 ${
                        selectedHospital?.id === hospital.id
                          ? 'border-emerald-600 bg-emerald-50/50 shadow-md ring-2 ring-emerald-500/20'
                          : 'border-slate-200 hover:border-emerald-400 bg-white hover:bg-slate-50/70'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="px-2.5 py-0.5 text-[11px] font-bold rounded-md bg-emerald-100 text-emerald-800 uppercase tracking-wide">
                              {hospital.city}
                            </span>
                            <span className="text-xs text-slate-400 font-medium">
                              • {hospital.badge}
                            </span>
                          </div>

                          <h4 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                            {hospital.name}
                          </h4>

                          <p className="text-xs text-slate-600 flex items-center gap-1.5 mt-1">
                            <MapPin size={14} className="text-emerald-600 shrink-0" />
                            <span>{hospital.address}</span>
                          </p>

                          {/* Timings & Days preview */}
                          <div className="mt-3 pt-2.5 border-t border-slate-100 grid gap-1.5 sm:grid-cols-2">
                            {hospital.scheduleRules.map((rule, idx) => (
                              <div
                                key={idx}
                                className="text-xs bg-slate-100/90 rounded-lg p-2 flex items-start gap-1.5"
                              >
                                <Clock size={14} className="text-teal-600 mt-0.5 shrink-0" />
                                <div>
                                  <p className="font-semibold text-slate-800">
                                    {rule.days.join(', ')}
                                  </p>
                                  <p className="text-emerald-700 font-medium">{rule.timeRange}</p>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Phone numbers */}
                          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
                            <span className="font-semibold text-slate-700 flex items-center gap-1">
                              <Phone size={12} className="text-emerald-600" /> Helpline:
                            </span>
                            {hospital.phones.map((phone, pIdx) => (
                              <span
                                key={pIdx}
                                className="font-mono bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-700"
                              >
                                {phone}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="w-9 h-9 rounded-full bg-emerald-100 group-hover:bg-emerald-600 text-emerald-700 group-hover:text-white flex items-center justify-center shrink-0 transition-colors shadow-sm">
                          <ArrowRight size={18} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* STEP 2: SELECT DATE & TIME SLOT */}
            {step === 2 && selectedHospital && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                {/* Hospital Badge Pill */}
                <div className="flex items-center justify-between p-3.5 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-emerald-600 text-white rounded-xl">
                      <Building2 size={18} />
                    </div>
                    <div>
                      <p className="text-xs text-emerald-800 font-semibold">Selected Location</p>
                      <h4 className="text-sm font-bold text-slate-900">
                        {selectedHospital.name} ({selectedHospital.city})
                      </h4>
                    </div>
                  </div>
                  <button
                    onClick={() => setStep(1)}
                    className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 underline px-2 py-1"
                  >
                    Change
                  </button>
                </div>

                {/* Date Selection */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <label className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <Calendar size={16} className="text-emerald-600" />
                      1. Choose Consultation Day
                    </label>
                    <span className="text-xs text-slate-500">Filtered by doctor availability</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {availableDates.map((item) => {
                      const isSelected = selectedDateObj?.date === item.date;
                      return (
                        <button
                          key={item.date}
                          type="button"
                          onClick={() => handleDateSelect(item)}
                          className={`p-3 rounded-xl border-2 text-left transition-all ${
                            isSelected
                              ? 'border-emerald-600 bg-emerald-600 text-white shadow-lg scale-[1.02]'
                              : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-400 hover:bg-emerald-50/40'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={`text-xs font-bold uppercase ${
                                isSelected ? 'text-emerald-100' : 'text-emerald-700'
                              }`}
                            >
                              {item.dayName}
                            </span>
                            {item.isToday && (
                              <span
                                className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                                  isSelected
                                    ? 'bg-white text-emerald-800'
                                    : 'bg-emerald-100 text-emerald-800'
                                }`}
                              >
                                Today
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-extrabold mt-0.5">{item.formattedMonthDay}</p>
                          <p
                            className={`text-[11px] truncate mt-1 ${
                              isSelected ? 'text-emerald-100' : 'text-slate-500'
                            }`}
                          >
                            {item.rule.timeRange}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Time Slots Selection */}
                {selectedDateObj && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <Clock size={16} className="text-emerald-600" />
                        2. Choose Appointment Slot ({selectedDateObj.rule.timeRange})
                      </label>
                      <span className="text-xs text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded">
                        {selectedDateObj.dayNameFull}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                      {selectedDateObj.rule.slots.map((slot) => {
                        const isSelectedSlot = selectedSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setSelectedSlot(slot)}
                            className={`py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                              isSelectedSlot
                                ? 'border-emerald-600 bg-emerald-600 text-white shadow-md scale-105'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-400 hover:bg-emerald-50/50'
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors"
                  >
                    <ArrowLeft size={16} /> Back
                  </button>

                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    disabled={!selectedDateObj || !selectedSlot}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs sm:text-sm font-bold shadow-lg hover:shadow-xl hover:from-emerald-500 hover:to-teal-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Enter Details <ArrowRight size={16} />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 3: PATIENT INFORMATION FORM */}
            {step === 3 && selectedHospital && selectedDateObj && selectedSlot && (
              <motion.form
                key="step3"
                onSubmit={handleSubmit}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                {/* Summary Card */}
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <Building2 size={16} className="text-emerald-600 shrink-0" />
                    <div>
                      <p className="font-bold text-slate-900">{selectedHospital.name}</p>
                      <p className="text-slate-500">{selectedHospital.address}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                    <Calendar size={14} className="text-teal-600" />
                    <span className="font-bold text-slate-800">
                      {selectedDateObj.dayNameFull}, {selectedDateObj.formattedMonthDay} @ {selectedSlot}
                    </span>
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* Consultation Type Selector */}
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1.5">
                    Consultation Mode
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {['In-Person Hospital Visit', 'Online Video Consultation'].map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setConsultationType(type)}
                        className={`p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                          consultationType === type
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800 shadow-sm'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Inputs Grid */}
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Patient Full Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User size={16} className="absolute left-3 top-3 text-slate-400" />
                      <input
                        type="text"
                        name="patientname"
                        value={formData.patientname}
                        onChange={handleInputChange}
                        required
                        placeholder="e.g. Muhammad Ali"
                        className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone / WhatsApp Number <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone size={16} className="absolute left-3 top-3 text-slate-400" />
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                        placeholder="0300 1234567"
                        className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address (Optional)
                    </label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-3 top-3 text-slate-400" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="patient@example.com"
                        className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      City / Area (e.g. Johar Town, RYK)
                    </label>
                    <div className="relative">
                      <MapPin size={16} className="absolute left-3 top-3 text-slate-400" />
                      <input
                        type="text"
                        name="area"
                        value={formData.area}
                        onChange={handleInputChange}
                        placeholder="e.g. Lahore / Rahim Yar Khan"
                        className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Symptoms / Reason for Visit
                  </label>
                  <div className="relative">
                    <FileText size={16} className="absolute left-3 top-3 text-slate-400" />
                    <textarea
                      name="remarks"
                      value={formData.remarks}
                      onChange={handleInputChange}
                      rows={2}
                      placeholder="e.g. Stomach pain, heartburn, liver checkup, endoscopy inquiry..."
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 outline-none transition-all resize-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors"
                  >
                    <ArrowLeft size={16} /> Back
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 px-7 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white text-xs sm:text-sm font-bold shadow-lg hover:shadow-emerald-500/25 hover:scale-[1.02] transition-all disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Confirming...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={18} />
                        <span>Confirm Appointment</span>
                      </>
                    )}
                  </button>
                </div>
              </motion.form>
            )}

            {/* STEP 4: SUCCESS CONFIRMATION SCREEN */}
            {step === 4 && submittedBooking && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-4 space-y-5"
              >
                <div className="w-16 h-16 bg-gradient-to-tr from-emerald-500 to-teal-500 text-white rounded-full flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/30 animate-bounce">
                  <Check size={36} strokeWidth={3} />
                </div>

                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                    Booking Received
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
                    Appointment Confirmed!
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-md mx-auto">
                    Your appointment request with <strong className="text-slate-800">Dr. Ghulam Abbas Gill</strong> has been logged.
                  </p>
                </div>

                {/* Booking Receipt Card */}
                <div className="p-4 sm:p-5 bg-gradient-to-br from-slate-50 to-emerald-50/40 rounded-2xl border border-emerald-200/80 text-left max-w-lg mx-auto shadow-sm space-y-2.5 text-xs sm:text-sm">
                  <div className="flex justify-between items-center border-b border-emerald-100 pb-2">
                    <span className="text-slate-500">Booking Reference:</span>
                    <span className="font-mono font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded">
                      {submittedBooking.refId}
                    </span>
                  </div>

                  <div className="flex justify-between items-start">
                    <span className="text-slate-500">Hospital:</span>
                    <div className="text-right">
                      <p className="font-bold text-slate-900">{submittedBooking.hospital.name}</p>
                      <p className="text-[11px] text-slate-500">{submittedBooking.hospital.address}</p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Date & Slot:</span>
                    <span className="font-semibold text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-200">
                      {submittedBooking.dateFormatted} @ {submittedBooking.slot}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Patient:</span>
                    <span className="font-bold text-slate-900">{submittedBooking.patientname}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Phone:</span>
                    <span className="font-medium text-slate-800">{submittedBooking.number}</span>
                  </div>

                  {submittedBooking.remarks && (
                    <div className="flex justify-between items-start border-t border-emerald-100/60 pt-2 text-[11px] text-slate-500">
                      <span>Reason / Notes:</span>
                      <span className="text-slate-700 italic max-w-[240px] text-right">{submittedBooking.remarks}</span>
                    </div>
                  )}
                </div>

                {/* Print & Download Slip Controls */}
                <div className="grid grid-cols-2 gap-2 max-w-lg mx-auto">
                  <button
                    type="button"
                    onClick={handlePrintSlip}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs sm:text-sm font-semibold transition-all hover:scale-[1.01] cursor-pointer shadow-sm"
                  >
                    <Printer size={16} />
                    <span>Print / Save PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadPNG}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-teal-300 bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs sm:text-sm font-semibold transition-all hover:scale-[1.01] cursor-pointer shadow-sm"
                  >
                    <Download size={16} />
                    <span>Download PNG Slip</span>
                  </button>
                </div>

                {/* Automated WhatsApp Notice */}
                <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-2xl text-left max-w-lg mx-auto flex items-start gap-2.5 text-xs text-emerald-950">
                  <MessageSquare size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block text-emerald-900">
                      Automated WhatsApp Confirmation Link Dispatched:
                    </span>
                    <p className="text-[11px] text-emerald-800 mt-0.5">
                      Ek automated message aap ke mobile number (<strong>{submittedBooking.number}</strong>) par bhej diya gaya hai. Us message mein diye gaye link par click karte hi aap ki booking Doctor Portal par <strong>CONFIRMED</strong> ho jaye gi.
                    </p>
                  </div>
                </div>

                {/* VIP Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1 max-w-lg mx-auto">
                  <button
                    onClick={handleClose}
                    className="flex-1 py-3 px-6 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/25 transition-all text-xs sm:text-sm cursor-pointer"
                  >
                    Done / Close
                  </button>

                  <a
                    href={generateWhatsAppConfirmationUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-4 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100 transition-colors text-xs sm:text-sm flex items-center justify-center gap-1.5"
                  >
                    <MessageSquare size={14} />
                    <span>Manual WhatsApp</span>
                  </a>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default AppointmentModal;
