'use client';

import React, { useState } from 'react';
import {
  Award,
  Users,
  Star,
  TrendingUp,
  GraduationCap,
  Stethoscope,
  CheckCircle,
  ShieldCheck,
  HeartHandshake,
  Calendar,
  Sparkles,
} from 'lucide-react';
import AppointmentModal from './AppointmentModal';

const AboutUs = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const pillars = [
    {
      icon: <Award className="text-emerald-600" size={24} />,
      title: 'FCPS Gastroenterology',
      desc: 'Highest specialized surgical & diagnostic endoscopy fellowship in Pakistan.',
    },
    {
      icon: <Users className="text-teal-600" size={24} />,
      title: '100,000+ Patients Treated',
      desc: 'Proven clinical track record resolving acute and chronic gastrointestinal disorders.',
    },
    {
      icon: <ShieldCheck className="text-blue-600" size={24} />,
      title: 'Advanced Interventions',
      desc: 'Painless endoscopy, colonoscopy, ERCP, and biliary stone removals.',
    },
    {
      icon: <HeartHandshake className="text-rose-600" size={24} />,
      title: 'Patient-First Ethics',
      desc: 'Transparent guidance, tailored diet plans, and holistic recovery support.',
    },
  ];

  return (
    <>
      <section id="about" className="w-full py-16 sm:py-24 bg-white relative overflow-hidden">
        {/* Decorative background grid */}
        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left: Doctor Visual + Floating Badges */}
            <div className="lg:col-span-5 relative order-2 lg:order-1">
              <div className="relative mx-auto max-w-md">
                {/* Glow ring */}
                <div className="absolute -inset-4 bg-gradient-to-tr from-emerald-500/20 via-teal-500/20 to-cyan-500/20 rounded-3xl blur-2xl opacity-70" />

                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-100">
                  <img
                    src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=800&h=1000&fit=crop&q=85"
                    alt="Dr. Ghulam Abbas Gill"
                    className="w-full h-[460px] sm:h-[520px] object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

                  {/* Overlay Credential Box */}
                  <div className="absolute bottom-5 left-5 right-5 p-4 rounded-2xl bg-white/95 backdrop-blur-md shadow-xl border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md">
                        <GraduationCap size={22} />
                      </div>
                      <div>
                        <h4 className="text-sm font-extrabold text-slate-900">
                          Senior Consultant Gastroenterologist
                        </h4>
                        <p className="text-xs text-emerald-700 font-semibold">
                          Services Hospital & CPSP Fellow
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating Rating Pill */}
                <div className="absolute -top-4 -right-4 sm:-right-6 bg-white p-3.5 rounded-2xl shadow-xl border border-slate-100 hidden sm:flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-500">
                    <Star size={22} fill="currentColor" />
                  </div>
                  <div>
                    <p className="text-base font-black text-slate-900 leading-tight">4.9 / 5.0</p>
                    <p className="text-[11px] text-slate-500 font-medium">Patient Satisfaction</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Content Information */}
            <div className="lg:col-span-7 space-y-6 sm:space-y-7 order-1 lg:order-2">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 px-3.5 py-1.5 rounded-full text-xs font-bold">
                  <Stethoscope size={15} />
                  <span>About Dr. Ghulam Abbas Gill</span>
                </div>

                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  Dedicated to Digestive & Liver Health Excellence
                </h2>

                <p className="text-base sm:text-lg text-emerald-800 font-bold">
                  Consultant Gastroenterologist & Interventional Endoscopist
                </p>
              </div>

              <div className="space-y-4 text-slate-600 text-sm sm:text-base leading-relaxed">
                <p>
                  <strong>Dr. Ghulam Abbas Gill</strong> is a renowned Consultant Gastroenterologist and Interventional Endoscopist with over <strong>15+ years of distinguished clinical experience</strong>. He specializes in the prevention, diagnosis, and advanced treatment of gastrointestinal, liver, and pancreatico-biliary disorders.
                </p>
                <p>
                  Having earned his fellowship from the prestigious <strong>College of Physicians and Surgeons Pakistan (FCPS Gastroenterology)</strong> and specialized training from Dr. Ruth K. M. Pfau Civil Hospital Karachi, Dr. Gill integrates cutting-edge medical technology with empathetic patient-centered care.
                </p>
              </div>

              {/* 4 Pillars Grid */}
              <div className="grid sm:grid-cols-2 gap-3.5 pt-2">
                {pillars.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-emerald-500/50 hover:bg-emerald-50/30 transition-all duration-200"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-white rounded-xl shadow-sm border border-slate-100 shrink-0">
                        {item.icon}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{item.title}</h4>
                        <p className="text-xs text-slate-600 mt-0.5 leading-snug">{item.desc}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom CTA */}
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  onClick={() => setIsModalOpen(true)}
                  className="flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-3.5 px-6 rounded-2xl shadow-lg shadow-emerald-600/20 hover:scale-[1.02] transition-all text-sm"
                >
                  <Calendar size={18} />
                  <span>Book Consultation</span>
                </button>

                <a
                  href="#contact"
                  className="flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-emerald-700 bg-slate-100 hover:bg-slate-200 py-3.5 px-5 rounded-2xl transition-colors"
                >
                  <span>Contact Clinic</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <AppointmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};

export default AboutUs;
