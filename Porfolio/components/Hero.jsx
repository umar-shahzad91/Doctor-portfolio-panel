'use client';

import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Award,
  Users,
  Star,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  PhoneCall,
  Clock,
  Sparkles,
  MapPin,
  HeartPulse,
} from 'lucide-react';
import AppointmentModal from './AppointmentModal';

const Hero = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentWord, setCurrentWord] = useState(0);

  const rotatingWords = [
    'Advanced Gastroenterology',
    'Interventional Endoscopy',
    'Comprehensive Liver Care',
    'Therapeutic Colonoscopy',
    'Digestive Wellness',
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentWord((prev) => (prev + 1) % rotatingWords.length);
    }, 3200);
    return () => clearInterval(interval);
  }, [rotatingWords.length]);

  return (
    <>
      <section id="home" className="relative w-full overflow-hidden bg-slate-950 text-white pt-8 pb-16 lg:pt-14 lg:pb-24">
        {/* Ambient Glowing Background Elements */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-10 right-1/4 w-72 h-72 bg-cyan-600/15 rounded-full blur-3xl pointer-events-none" />

        {/* Subtle grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-6 sm:space-y-8 text-center lg:text-left">
              {/* Trust Badge */}
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs sm:text-sm font-semibold shadow-inner backdrop-blur-md">
                <Award size={16} className="text-emerald-400 animate-pulse" />
                <span>15+ Years of Clinical Mastery & Patient Trust</span>
              </div>

              {/* Main Headline */}
              <div className="space-y-3">
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
                  Compassionate Care in{' '}
                  <span className="block mt-1 text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 min-h-[1.2em]">
                    {rotatingWords[currentWord]}
                  </span>
                </h1>

                <div className="pt-2">
                  <p className="text-xl sm:text-2xl font-bold text-slate-100">
                    Dr. Ghulam Abbas Gill
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-emerald-400 mt-0.5">
                    MBBS, MCPS (Medicine), FCPS (Gastroenterology), CHPE
                  </p>
                </div>

                <p className="text-sm sm:text-base lg:text-lg text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                  Providing cutting-edge diagnostic & therapeutic endoscopy, liver disease management, and specialized gastrointestinal treatments across premier hospitals in <strong>Lahore</strong> and <strong>Rahim Yar Khan</strong>.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-2">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="w-full sm:w-auto flex items-center justify-center gap-2.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-extrabold px-7 py-3.5 rounded-2xl shadow-xl shadow-emerald-500/25 hover:shadow-emerald-500/40 hover:scale-[1.02] transition-all text-sm sm:text-base"
                >
                  <Calendar size={18} />
                  <span>Book Appointment Now</span>
                  <ArrowRight size={16} />
                </button>

                <a
                  href="#schedule"
                  className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-800/80 hover:bg-slate-800 text-white font-bold px-6 py-3.5 rounded-2xl border border-slate-700 hover:border-emerald-500/50 transition-all text-sm sm:text-base"
                >
                  <Clock size={18} className="text-teal-400" />
                  <span>View Hospital Schedules</span>
                </a>
              </div>

              {/* Quick Practice Highlights */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-4 max-w-lg mx-auto lg:mx-0">
                {[
                  { value: '15+', label: 'Years Exp.', icon: <Award size={16} className="text-emerald-400" /> },
                  { value: '100K+', label: 'Treated', icon: <Users size={16} className="text-teal-400" /> },
                  { value: '98%', label: 'Satisfaction', icon: <Star size={16} className="text-yellow-400" /> },
                ].map((item, i) => (
                  <div
                    key={i}
                    className="p-2.5 sm:p-3 rounded-2xl bg-slate-900/80 border border-slate-800 text-center"
                  >
                    <div className="flex items-center justify-center gap-1 text-sm sm:text-lg font-black text-white">
                      {item.icon}
                      <span>{item.value}</span>
                    </div>
                    <p className="text-[10px] sm:text-xs text-slate-400 font-medium mt-0.5">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Doctor Visual Column */}
            <div className="lg:col-span-5 relative mt-6 lg:mt-0 flex justify-center">
              <div className="relative w-full max-w-md">
                {/* Glow Backdrop */}
                <div className="absolute -inset-4 bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 rounded-3xl blur-2xl opacity-30 animate-pulse-slow" />

                {/* Main Card Image */}
                <div className="relative rounded-3xl overflow-hidden border border-white/15 bg-slate-900 shadow-2xl">
                  <img
                    src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=900&h=1100&fit=crop&q=85"
                    alt="Dr. Ghulam Abbas Gill - Gastroenterologist"
                    className="w-full h-[400px] sm:h-[460px] object-cover object-top filter brightness-95 contrast-105"
                  />

                  {/* Gradient Overlay for bottom text */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

                  {/* Doctor badge at bottom of picture */}
                  <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-white/10 shadow-xl">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                          <CheckCircle2 size={14} />
                          <span>Verified Senior Specialist</span>
                        </div>
                        <p className="text-sm font-extrabold text-white mt-0.5">
                          Dr. Ghulam Abbas Gill
                        </p>
                        <p className="text-[11px] text-slate-300">
                          Fellow College of Physicians & Surgeons
                        </p>
                      </div>

                      <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 shrink-0">
                        <HeartPulse size={22} className="animate-pulse" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating Experience Card */}
                <div className="absolute -top-4 -left-4 sm:-left-6 p-3 sm:p-4 rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-100 animate-float hidden sm:block">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-black text-base shadow-md">
                      15+
                    </div>
                    <div>
                      <p className="text-xs font-black leading-tight text-slate-900">Years Experience</p>
                      <p className="text-[10px] text-slate-500 font-medium">Gastro & Endoscopy</p>
                    </div>
                  </div>
                </div>

                {/* Floating Rating Card */}
                <div className="absolute top-1/2 -right-4 sm:-right-6 p-3 sm:p-4 rounded-2xl bg-slate-900/95 backdrop-blur-md text-white shadow-2xl border border-slate-700 animate-float-slow hidden sm:block">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center text-yellow-400">
                      <Star size={18} fill="currentColor" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-black text-white">4.9 / 5.0</span>
                        <span className="text-[10px] text-emerald-400 font-bold">Top Rated</span>
                      </div>
                      <p className="text-[10px] text-slate-400 font-medium">10,000+ Reviews</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Appointment Modal Component */}
      <AppointmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};

export default Hero;
