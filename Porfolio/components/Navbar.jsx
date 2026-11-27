'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X, Calendar, Phone, Stethoscope, ChevronRight, Clock, Shield } from 'lucide-react';
import AppointmentModal from './AppointmentModal';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedHospitalId, setSelectedHospitalId] = useState(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 25);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'About Dr.', href: '#about' },
    { name: 'Hospital Schedule', href: '#schedule' },
    { name: 'Specialties', href: '#expertise' },
    { name: 'Qualifications', href: '#education' },
    { name: 'Reviews', href: '#reviews' },
    { name: 'FAQ', href: '#faq' },
    { name: 'Contact', href: '#contact' },
  ];

  const handleOpenAppointment = (hospitalId = null) => {
    setSelectedHospitalId(hospitalId);
    setIsModalOpen(true);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Top Notification / Emergency Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-slate-200 text-xs py-2 px-4 border-b border-white/5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold text-[11px] border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              Live Practice
            </span>
            <span className="hidden sm:inline text-slate-300">
              Consultation at Life Line Hospital & Al Shafi Clinic (Lahore) | Sadiq Hospital (Rahim Yar Khan)
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px] shrink-0 font-medium">
            <a
              href="tel:03072680277"
              className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              <Phone size={12} />
              <span>Lahore: 0307-2680277</span>
            </a>
            <span className="text-slate-600 hidden md:inline">|</span>
            <a
              href="tel:03227223326"
              className="hidden md:flex items-center gap-1 text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              <Phone size={12} />
              <span>RYK: 0322-7223326</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Glassmorphic Navigation Bar */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-md shadow-lg shadow-slate-900/5 py-2.5 sm:py-3 border-b border-slate-200/80'
            : 'bg-white py-3 sm:py-4 border-b border-slate-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 sm:gap-4">
            {/* Doctor Brand Logo - Clean, Standard Proportions */}
            <a href="#home" className="flex items-center gap-2.5 sm:gap-3 group shrink-0 min-w-0">
              <div className="relative shrink-0">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-[12px] sm:rounded-[14px] bg-[#00875a] flex items-center justify-center text-white shadow-[0_0_16px_rgba(16,185,129,0.5),0_3px_8px_rgba(0,135,90,0.25)] transition-transform duration-300 group-hover:scale-105">
                  <Stethoscope size={20} strokeWidth={2.4} className="text-white drop-shadow-sm" />
                </div>
              </div>

              <div className="min-w-0">
                <h1 className="text-sm sm:text-base lg:text-[17px] font-black text-slate-900 tracking-tight leading-none truncate">
                  Dr. Ghulam Abbas Gill
                </h1>
                <p className="text-[8px] sm:text-[9.5px] font-bold text-[#00875a] tracking-wider uppercase mt-1 leading-none truncate">
                  FCPS GASTROENTEROLOGY &amp; ENDOSCOPY
                </p>
              </div>
            </a>

            {/* Desktop Navigation Links */}
            <nav className="hidden xl:flex items-center gap-3.5 2xl:gap-6">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  className="text-xs 2xl:text-sm font-semibold text-slate-700 hover:text-[#00875a] transition-colors relative py-1 group whitespace-nowrap"
                >
                  {link.name}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#00875a] group-hover:w-full transition-all duration-300 rounded-full" />
                </a>
              ))}
            </nav>

            {/* Actions & Hamburger Toggle (Strictly Non-Clipping) */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {/* Timetable Pill Button (Visible on 2xl desktops and inside mobile menu) */}
              <a
                href="#schedule"
                className="hidden 2xl:inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#00875a] bg-slate-100/90 hover:bg-emerald-50 px-3 py-2 rounded-xl transition-all border border-slate-200/80 cursor-pointer whitespace-nowrap"
              >
                <Clock size={13} className="text-[#00875a]" />
                <span>Timetable</span>
              </a>

              {/* Book Appointment CTA Button */}
              <button
                onClick={() => handleOpenAppointment()}
                className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#00875a] hover:bg-[#00704a] text-white shadow-md shadow-emerald-700/20 hover:shadow-emerald-700/35 transition-all text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                <Calendar size={14} className="shrink-0" />
                <span className="hidden sm:inline">Book Appointment</span>
                <span className="sm:hidden">Book</span>
              </button>

              {/* Mobile / Tablet Menu Toggle (Visible whenever desktop links are hidden: xl:hidden) */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="xl:hidden p-2 sm:p-2.5 rounded-xl text-slate-700 hover:text-[#00875a] hover:bg-emerald-50 border border-slate-200/80 transition-all focus:outline-none cursor-pointer shrink-0"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile & Tablet Dropdown Drawer (Smooth, Responsive Grid) */}
        {mobileMenuOpen && (
          <div className="xl:hidden bg-white/98 backdrop-blur-xl border-t border-slate-100 shadow-2xl animate-fade-in transition-all">
            <div className="max-w-7xl mx-auto px-4 py-5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pb-2">
                {navLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between p-3 rounded-xl text-xs sm:text-sm font-bold text-slate-800 hover:bg-emerald-50 hover:text-[#00875a] transition-all border border-slate-100 hover:border-emerald-200"
                  >
                    <span>{link.name}</span>
                    <ChevronRight size={14} className="text-[#00875a]" />
                  </a>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <button
                  onClick={() => handleOpenAppointment()}
                  className="w-full flex items-center justify-center gap-2 bg-[#00875a] hover:bg-[#00704a] text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-emerald-600/20 text-sm cursor-pointer"
                >
                  <Calendar size={18} />
                  <span>Book Appointment (3 Clinics)</span>
                </button>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <a
                    href="tel:03072680277"
                    className="flex items-center justify-center gap-1.5 p-2.5 rounded-xl border border-emerald-300 text-[#00875a] font-semibold bg-emerald-50/50 hover:bg-emerald-100 transition-colors"
                  >
                    <Phone size={14} /> Call Lahore
                  </a>
                  <a
                    href="tel:03227223326"
                    className="flex items-center justify-center gap-1.5 p-2.5 rounded-xl border border-cyan-300 text-cyan-800 font-semibold bg-cyan-50/50 hover:bg-cyan-100 transition-colors"
                  >
                    <Phone size={14} /> Call RYK
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Appointment Modal */}
      <AppointmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialHospitalId={selectedHospitalId}
      />
    </>
  );
};

export default Navbar;
