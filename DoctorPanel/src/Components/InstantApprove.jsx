import React, { useState, useEffect } from 'react';
import { supabase } from '../Supabase_client';
import {
  FaCheckCircle,
  FaCalendarAlt,
  FaHospital,
  FaUser,
  FaPhone,
  FaWhatsapp,
  FaArrowRight,
  FaClock,
  FaStethoscope,
  FaTimesCircle,
} from 'react-icons/fa';

const InstantApprove = ({ appointmentId, autoApprove = false }) => {
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [status, setStatus] = useState(null); // 'approved' | 'cancelled' | 'pending' | 'treated'
  const [message, setMessage] = useState('');

  // Fetch Appointment Details
  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('appointment')
          .select('*')
          .eq('pid', appointmentId)
          .maybeSingle();

        if (error || !data) {
          setMessage('Appointment record not found or link has expired.');
          setLoading(false);
          return;
        }

        setAppointment(data);
        const currentStatus = Number(data.status);

        if (currentStatus === 1) {
          setStatus('approved');
          setMessage('This appointment is already Approved and Confirmed.');
        } else if (currentStatus === 2) {
          setStatus('treated');
          setMessage('This patient has already been Treated.');
        } else if (currentStatus === 3) {
          setStatus('cancelled');
          setMessage('This appointment was Cancelled.');
        } else {
          setStatus('pending');
          // If auto-approve flag is set in link, approve immediately
          if (autoApprove) {
            handleApprove(data);
          }
        }
      } catch (err) {
        console.error(err);
        setMessage('Network error loading appointment.');
      } finally {
        setLoading(false);
      }
    };

    if (appointmentId) {
      fetchAppointment();
    }
  }, [appointmentId, autoApprove]);

  // Execute Approval
  const handleApprove = async (itemToApprove = appointment) => {
    if (!itemToApprove) return;
    try {
      setActionLoading(true);

      // 1. Update appointment status in Supabase
      const { error } = await supabase
        .from('appointment')
        .update({ status: 1 })
        .eq('pid', itemToApprove.pid);

      if (error) throw error;

      // 2. Insert audit log
      try {
        await supabase.from('appointment_logs').insert([
          {
            appointment_id: itemToApprove.pid,
            action: 'APPROVED_VIA_ONE_CLICK_LINK',
            actor: 'Doctor / WhatsApp Link',
            reason: 'Approved via WhatsApp instant 1-click confirmation link',
            details: {
              patientname: itemToApprove.patientname,
              number: itemToApprove.number,
              slot: itemToApprove.appointment_datetime,
            },
          },
        ]);
      } catch (logErr) {
        console.warn('Log error:', logErr);
      }

      setStatus('approved');
      setMessage('Appointment Approved & Confirmed Successfully!');
    } catch (err) {
      console.error(err);
      alert('Error approving appointment: ' + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Generate WhatsApp message to notify patient
  const getPatientWhatsAppUrl = () => {
    if (!appointment) return '#';
    const rawPhone = (appointment.number || '').replace(/[^0-9]/g, '');
    const cleanPhone = rawPhone.startsWith('0') ? '92' + rawPhone.slice(1) : rawPhone;
    const formattedDate = new Date(appointment.appointment_datetime).toLocaleDateString('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    const formattedTime = new Date(appointment.appointment_datetime).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const patientMsg = `*Appointment Confirmed - Dr. Ghulam Abbas Gill*
Salam ${appointment.patientname || 'Patient'},

Aap ki appointment Dr. Ghulam Abbas Gill (Gastroenterologist) ke sath *CONFIRM* ho gayi hai.

🏥 *Hospital:* ${appointment.location || appointment.area || 'Life Line Hospital, Lahore'}
📅 *Date:* ${formattedDate}
⏰ *Time:* ${formattedTime}
🔖 *Token #:* #${appointment.pid}

Barah-e-karam apne time slot se 15 minute pehle tashreef layein.
Helpline: +92 333 7223326`;

    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(patientMsg)}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white p-4">
        <div className="text-center space-y-3">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-400 mx-auto"></div>
          <p className="text-sm font-semibold text-slate-300">Processing Appointment Link...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 text-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-5">
        {/* Top Icon Badge */}
        <div className="flex justify-center">
          {status === 'approved' ? (
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-3xl border border-emerald-500/40 shadow-[0_0_25px_rgba(16,185,129,0.4)] animate-bounce">
              <FaCheckCircle />
            </div>
          ) : status === 'cancelled' ? (
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center text-3xl border border-rose-500/40">
              <FaTimesCircle />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-teal-500/20 text-teal-300 flex items-center justify-center text-3xl border border-teal-500/40">
              <FaStethoscope />
            </div>
          )}
        </div>

        {/* Title */}
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            {status === 'approved'
              ? 'Appointment Confirmed!'
              : status === 'cancelled'
              ? 'Appointment Cancelled'
              : 'Confirm Appointment Request'}
          </h1>
          <p className="text-xs text-slate-300 mt-1">{message || '1-Click Instant Action'}</p>
        </div>

        {/* Appointment Card Details */}
        {appointment && (
          <div className="bg-black/30 border border-white/10 rounded-2xl p-4 text-left space-y-2.5 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="text-slate-400 uppercase font-bold text-[10px] tracking-wider">Token ID</span>
              <span className="font-mono font-black text-emerald-400 text-sm">#{appointment.pid}</span>
            </div>

            <div className="flex items-center gap-2.5">
              <FaUser className="text-cyan-400 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 block">Patient Name</span>
                <span className="font-bold text-white text-sm">{appointment.patientname}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <FaPhone className="text-emerald-400 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 block">Contact Phone</span>
                <span className="font-semibold text-white">{appointment.number}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <FaHospital className="text-amber-400 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 block">Hospital / Clinic</span>
                <span className="font-semibold text-white">
                  {appointment.location || appointment.area || 'Life Line Hospital, Lahore'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <FaCalendarAlt className="text-teal-400 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 block">Date & Time</span>
                <span className="font-semibold text-white">
                  {new Date(appointment.appointment_datetime).toLocaleString('en-GB', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </span>
              </div>
            </div>

            {appointment.remarks && (
              <div className="pt-2 border-t border-white/10 text-[11px] text-slate-300">
                <span className="font-bold text-slate-400">Reason / Notes: </span>
                <span className="italic">{appointment.remarks}</span>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2.5 pt-2">
          {status === 'pending' && (
            <button
              onClick={() => handleApprove()}
              disabled={actionLoading}
              className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black text-sm rounded-xl shadow-lg shadow-emerald-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <FaCheckCircle size={18} />
              <span>{actionLoading ? 'Approving...' : 'Click to Approve Now'}</span>
            </button>
          )}

          {status === 'approved' && (
            <a
              href={getPatientWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-4 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <FaWhatsapp size={18} />
              <span>Send WhatsApp Confirmation to Patient</span>
            </a>
          )}

          <a
            href="/"
            className="w-full py-2.5 px-4 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Go to Doctor Portal Dashboard</span>
            <FaArrowRight size={12} />
          </a>
        </div>
      </div>
    </div>
  );
};

export default InstantApprove;
