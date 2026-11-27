'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { supabase } from '../../lib/supabaseClient';
import {
  CheckCircle2,
  Calendar,
  Clock,
  MapPin,
  User,
  Phone,
  AlertCircle,
  Stethoscope,
  ArrowLeft,
  FileCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import Link from 'next/link';

function ConfirmContent() {
  const searchParams = useSearchParams();
  const pid = searchParams.get('pid');

  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('processing'); // 'processing' | 'confirmed' | 'already' | 'error'
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!pid) {
      setStatus('error');
      setErrorMsg('No appointment token found in confirmation link.');
      setLoading(false);
      return;
    }

    const confirmBooking = async () => {
      try {
        setLoading(true);

        // 1. Fetch appointment from Supabase
        const { data, error } = await supabase
          .from('appointment')
          .select('*')
          .eq('pid', pid)
          .maybeSingle();

        if (error || !data) {
          setStatus('error');
          setErrorMsg('Appointment details could not be found or link has expired.');
          setLoading(false);
          return;
        }

        setAppointment(data);
        const currentStatus = Number(data.status);

        // If already approved or treated
        if (currentStatus === 1) {
          setStatus('already');
          setLoading(false);
          return;
        } else if (currentStatus === 2) {
          setStatus('already');
          setLoading(false);
          return;
        }

        // 2. Update status to 1 (Confirmed / Approved)
        const { error: updateError } = await supabase
          .from('appointment')
          .update({ status: 1 })
          .eq('pid', pid);

        if (updateError) throw updateError;

        // 3. Insert audit log
        try {
          await supabase.from('appointment_logs').insert([
            {
              appointment_id: Number(pid),
              action: 'PATIENT_CONFIRMED_WHATSAPP',
              actor: 'Patient (Self Confirm)',
              reason: 'Patient clicked WhatsApp verification link to confirm slot',
              details: {
                patientname: data.patientname,
                number: data.number,
                datetime: data.appointment_datetime,
              },
            },
          ]);
        } catch (logErr) {
          console.warn('Audit log write note:', logErr);
        }

        setStatus('confirmed');

        // Confetti celebration
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
          });
        } catch {}
      } catch (err) {
        console.error('Confirmation error:', err);
        setStatus('error');
        setErrorMsg(err.message || 'Error updating appointment status.');
      } finally {
        setLoading(false);
      }
    };

    confirmBooking();
  }, [pid]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <div className="w-14 h-14 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-base font-bold text-slate-200">Verifying your WhatsApp Confirmation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 text-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-center">
        {/* Status Icon */}
        <div className="flex justify-center">
          {status === 'confirmed' || status === 'already' ? (
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-4xl border border-emerald-500/40 shadow-[0_0_30px_rgba(16,185,129,0.45)]">
              <CheckCircle2 size={36} />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center text-4xl border border-rose-500/40">
              <AlertCircle size={36} />
            </div>
          )}
        </div>

        {/* Title */}
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            {status === 'confirmed'
              ? 'Appointment Confirmed!'
              : status === 'already'
              ? 'Already Confirmed'
              : 'Confirmation Issue'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5">
            {status === 'confirmed'
              ? 'Aap ki booking doctor portal par successfully confirm ho chuki hai.'
              : status === 'already'
              ? 'Yeh appointment pehle se hi confirmed status par hai.'
              : errorMsg}
          </p>
        </div>

        {/* Appointment Details Card */}
        {appointment && (
          <div className="bg-black/40 border border-white/10 rounded-2xl p-4 text-left space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="text-slate-400 uppercase font-bold text-[10px]">Token ID</span>
              <span className="font-mono font-black text-emerald-400 text-sm">#{appointment.pid}</span>
            </div>

            <div className="flex items-center gap-2.5">
              <User size={16} className="text-cyan-400 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 block">Patient Name</span>
                <span className="font-bold text-white text-sm">{appointment.patientname}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <MapPin size={16} className="text-amber-400 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 block">Hospital / Clinic</span>
                <span className="font-semibold text-white">
                  {appointment.location || appointment.area || 'Life Line Hospital, Lahore'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Calendar size={16} className="text-teal-400 shrink-0" />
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

            <div className="flex items-center gap-2.5">
              <Phone size={16} className="text-emerald-400 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 block">Phone</span>
                <span className="font-semibold text-white">{appointment.number}</span>
              </div>
            </div>
          </div>
        )}

        {/* Real-time Status Notice */}
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-left flex items-start gap-2.5 text-xs text-emerald-300">
          <FileCheck size={18} className="shrink-0 mt-0.5 text-emerald-400" />
          <div>
            <span className="font-bold block">Doctor Portal Status: CONFIRMED</span>
            <p className="text-[11px] text-slate-300">
              Doctor dashboard par pending se change ho kar approved ho chuka hai. Barah-e-karam apne time slot se 15 minute pehle tashreef layein.
            </p>
          </div>
        </div>

        {/* Home Button */}
        <div>
          <Link
            href="/"
            className="w-full py-3 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <ArrowLeft size={16} />
            <span>Return to Doctor Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ConfirmPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-emerald-400"></div>
        </div>
      }
    >
      <ConfirmContent />
    </Suspense>
  );
}
