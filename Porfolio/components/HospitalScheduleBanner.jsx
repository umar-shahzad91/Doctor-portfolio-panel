'use client';

import React, { useState } from 'react';
import {
  Building2,
  Calendar,
  Clock,
  Phone,
  MapPin,
  ArrowRight,
  Sparkles,
  PhoneCall,
  CheckCircle,
  ExternalLink,
} from 'lucide-react';
import { HOSPITALS } from './AppointmentModal';
import AppointmentModal from './AppointmentModal';

const HospitalScheduleBanner = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedHospitalId, setSelectedHospitalId] = useState(null);

  const handleBookHospital = (id) => {
    setSelectedHospitalId(id);
    setIsModalOpen(true);
  };

  return (
    <>
      <section id="schedule" className="w-full py-16 sm:py-24 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white relative overflow-hidden">
        {/* Subtle glow background */}
        <div className="absolute top-0 right-1/3 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs sm:text-sm font-semibold">
              <Clock size={16} className="text-emerald-400" />
              <span>Weekly Timetable & Practice Locations</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
              Hospital Consultation Schedule
            </h2>

            <p className="text-sm sm:text-base text-slate-300">
              Dr. Ghulam Abbas Gill provides regular outpatient consultations and interventional endoscopy across 3 specialized hospitals in Lahore and Rahim Yar Khan.
            </p>
          </div>

          {/* 3 Hospital Cards */}
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            {HOSPITALS.map((hospital, index) => (
              <div
                key={hospital.id}
                className="group relative bg-slate-800/80 hover:bg-slate-800 backdrop-blur-md rounded-3xl p-6 sm:p-7 border border-slate-700/80 hover:border-emerald-500/60 shadow-xl hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-300 flex flex-col justify-between"
              >
                {/* Top Badge */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {hospital.city}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      Location 0{index + 1}
                    </span>
                  </div>

                  {/* Hospital Title */}
                  <h3 className="text-xl sm:text-2xl font-bold text-white group-hover:text-emerald-300 transition-colors">
                    {hospital.name}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-300 flex items-start gap-1.5 mt-2 min-h-[40px]">
                    <MapPin size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                    <span>{hospital.address}</span>
                  </p>

                  {/* Timings List */}
                  <div className="mt-5 space-y-2.5 pt-4 border-t border-slate-700/80">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Consultation Timings
                    </p>

                    {hospital.scheduleRules.map((rule, rIdx) => (
                      <div
                        key={rIdx}
                        className="bg-slate-900/90 rounded-2xl p-3.5 border border-slate-700/60 space-y-1"
                      >
                        <div className="flex items-center justify-between text-xs font-bold">
                          <span className="text-white">{rule.days.join(', ')}</span>
                          <span className="text-emerald-400 font-mono">{rule.timeRange}</span>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          Pre-booking recommended for priority slot
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Helpline Numbers */}
                  <div className="mt-4 pt-3 border-t border-slate-700/60 space-y-1.5">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Phone size={12} className="text-teal-400" /> Helpline Numbers
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {hospital.phones.map((phone, pIdx) => (
                        <a
                          key={pIdx}
                          href={`tel:${phone}`}
                          className="inline-flex items-center gap-1.5 text-xs font-mono font-bold bg-slate-900 hover:bg-emerald-600/30 text-emerald-300 px-3 py-1.5 rounded-xl border border-emerald-500/30 transition-colors"
                        >
                          <PhoneCall size={12} />
                          <span>{phone}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Action Button */}
                <div className="mt-6 pt-4 border-t border-slate-700/80">
                  <button
                    onClick={() => handleBookHospital(hospital.id)}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-extrabold py-3 px-4 rounded-2xl shadow-lg shadow-emerald-500/20 hover:scale-[1.02] transition-all text-xs sm:text-sm"
                  >
                    <Calendar size={16} />
                    <span>Book at this Hospital</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Notice */}
          <div className="mt-10 p-4 sm:p-5 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 max-w-2xl mx-auto text-center flex flex-col sm:flex-row items-center justify-center gap-3 text-xs sm:text-sm text-emerald-200">
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold shrink-0">
              Note
            </span>
            <span>
              Emergency endoscopic procedures and hospital admissions are available 24/7 at respective attached facilities.
            </span>
          </div>
        </div>
      </section>

      <AppointmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialHospitalId={selectedHospitalId}
      />
    </>
  );
};

export default HospitalScheduleBanner;
