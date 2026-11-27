'use client';

import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Award,
  BookOpen,
  Briefcase,
  FileCheck,
  ShieldCheck,
  CheckCircle2,
  Building,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const EducationCertifications = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [itemsPerView, setItemsPerView] = useState(3);

  const credentials = [
    {
      id: 1,
      degree: 'FCPS (Gastroenterology)',
      fullTitle: 'Fellow of the College of Physicians and Surgeons Pakistan',
      institute: 'Services Hospital Lahore / College of Physicians & Surgeons Pakistan (CPSP)',
      field: 'Sub-Specialty Gastroenterology & Hepatology',
      badge: 'Fellowship',
      color: 'from-emerald-600 to-teal-700',
      icon: <Award size={26} className="text-white" />,
    },
    {
      id: 2,
      degree: 'MCPS (Medicine)',
      fullTitle: 'Member of the College of Physicians and Surgeons Pakistan',
      institute: 'Services Hospital Lahore / CPSP',
      field: 'Internal Medicine Specialty',
      badge: 'Membership',
      color: 'from-teal-600 to-cyan-700',
      icon: <Briefcase size={26} className="text-white" />,
    },
    {
      id: 3,
      degree: 'Advanced Endoscopy Training',
      fullTitle: 'Fellowship in Therapeutic & Interventional Endoscopy',
      institute: 'Dr. Ruth K. M. Pfau Civil Hospital Karachi (CHK)',
      field: 'ERCP, Stenting, Hemostasis & Colonoscopy',
      badge: 'Super-Specialty',
      color: 'from-blue-600 to-indigo-700',
      icon: <BookOpen size={26} className="text-white" />,
    },
    {
      id: 4,
      degree: 'MBBS',
      fullTitle: 'Bachelor of Medicine and Bachelor of Surgery',
      institute: 'Liaquat University of Medical & Health Sciences (LUMHS), Pakistan',
      field: 'Undergraduate Medical Degree',
      badge: 'Medical Degree',
      color: 'from-cyan-600 to-blue-700',
      icon: <GraduationCap size={26} className="text-white" />,
    },
    {
      id: 5,
      degree: 'CHPE',
      fullTitle: 'Certificate in Health Professional Education',
      institute: 'Baqai Medical University',
      field: 'Postgraduate Medical Teaching & Pedagogy',
      badge: 'Pedagogy',
      color: 'from-purple-600 to-pink-700',
      icon: <FileCheck size={26} className="text-white" />,
    },
  ];

  // Responsive Items Per View
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setItemsPerView(1);
      } else if (window.innerWidth < 1024) {
        setItemsPerView(2);
      } else {
        setItemsPerView(3);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const maxIndex = Math.max(0, credentials.length - itemsPerView);

  // Autoplay timer with pause on hover
  useEffect(() => {
    if (isPaused || maxIndex <= 0) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 4500);
    return () => clearInterval(interval);
  }, [isPaused, maxIndex]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  return (
    <section id="education" className="w-full py-16 sm:py-24 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 px-3.5 py-1.5 rounded-full text-xs font-bold">
            <GraduationCap size={15} />
            <span>Academic Qualifications</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
            Education & Professional Accreditations
          </h2>

          <p className="text-sm sm:text-base text-slate-600">
            Gold-standard medical credentials and specialized postgraduate fellowships from premier institutions across Pakistan.
          </p>
        </div>

        {/* Credentials Animated Slides Track */}
        <div
          className="relative"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="overflow-hidden py-3 -my-3">
            <div
              className="flex transition-transform duration-500 ease-out -mx-3"
              style={{
                transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)`,
              }}
            >
              {credentials.map((item) => (
                <div
                  key={item.id}
                  className="px-3 shrink-0"
                  style={{ width: `${100 / itemsPerView}%` }}
                >
                  <div className="h-full group bg-slate-50 hover:bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 hover:border-emerald-500/50 shadow-sm hover:shadow-2xl transition-all duration-300 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-5">
                        <div className={`p-3 rounded-2xl bg-gradient-to-br ${item.color} shadow-md group-hover:scale-105 transition-transform`}>
                          {item.icon}
                        </div>
                        <span className="text-[11px] font-bold text-slate-700 bg-white px-3 py-1 rounded-full border border-slate-200">
                          {item.badge}
                        </span>
                      </div>

                      <h3 className="text-2xl font-black text-slate-900 group-hover:text-emerald-700 transition-colors">
                        {item.degree}
                      </h3>

                      <p className="text-xs font-bold text-emerald-800 mt-1">
                        {item.fullTitle}
                      </p>

                      <div className="mt-4 pt-3 border-t border-slate-200/80 space-y-1.5">
                        <p className="text-xs text-slate-600 flex items-start gap-1.5">
                          <Building size={14} className="text-teal-600 shrink-0 mt-0.5" />
                          <span>{item.institute}</span>
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-emerald-700">{item.field}</span>
                      <CheckCircle2 size={16} className="text-emerald-600" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Slider Controls (Prev / Next & Dots) */}
          {maxIndex > 0 && (
            <div className="flex items-center justify-between mt-8 px-2">
              <button
                onClick={handlePrev}
                className="w-10 h-10 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 shadow-md flex items-center justify-center transition-all cursor-pointer"
                aria-label="Previous credential slide"
              >
                <ChevronLeft size={20} />
              </button>

              <div className="flex items-center gap-1.5">
                {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                      currentIndex === idx
                        ? 'w-7 bg-emerald-600'
                        : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                    }`}
                    aria-label={`Go to credential slide ${idx + 1}`}
                  />
                ))}
              </div>

              <button
                onClick={handleNext}
                className="w-10 h-10 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 shadow-md flex items-center justify-center transition-all cursor-pointer"
                aria-label="Next credential slide"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </div>

        {/* Verification Strip */}
        <div className="mt-12 p-5 rounded-3xl bg-gradient-to-r from-emerald-50 via-teal-50 to-cyan-50 border border-emerald-200/80 max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-600 text-white shrink-0">
              <ShieldCheck size={24} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">
                Pakistan Medical & Dental Council (PMDC) Registered
              </p>
              <p className="text-xs text-slate-600">
                Fully verified specialist registration for Gastroenterology practice in Pakistan.
              </p>
            </div>
          </div>

          <span className="text-xs font-bold bg-white text-emerald-800 px-3.5 py-1.5 rounded-xl border border-emerald-300 shadow-sm shrink-0">
            Verified Specialist
          </span>
        </div>
      </div>
    </section>
  );
};

export default EducationCertifications;
