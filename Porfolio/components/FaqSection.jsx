'use client';

import React, { useState } from 'react';
import {
  ChevronDown,
  HelpCircle,
  Clock,
  MapPin,
  DollarSign,
  Award,
  Calendar,
  Phone,
  CheckCircle,
} from 'lucide-react';
import AppointmentModal from './AppointmentModal';

const FaqSection = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const faqs = [
    {
      id: 'fee',
      icon: (
        <span className="font-black text-[13px] tracking-tight leading-none select-none">
          Rs
        </span>
      ),
      question: 'What is the consultation fee for Dr. Ghulam Abbas Gill?',
      answer: (
        <div className="space-y-4">
          <p className="text-slate-600 text-xs sm:text-sm">
            The standard consultation fee is affordable and varies slightly by hospital facility:
          </p>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold">
                <tr>
                  <th className="px-4 py-3">Hospital / Facility</th>
                  <th className="px-4 py-3">City</th>
                  <th className="px-4 py-3 text-right">Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                <tr className="hover:bg-slate-50/70 transition">
                  <td className="px-4 py-3 font-semibold text-slate-900">Life Line Hospital (Johar Town)</td>
                  <td className="px-4 py-3 text-slate-500">Lahore</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-700">Rs. 2,500</td>
                </tr>
                <tr className="hover:bg-slate-50/70 transition">
                  <td className="px-4 py-3 font-semibold text-slate-900">Al Shafi Specialist Clinic (Chahmeeran)</td>
                  <td className="px-4 py-3 text-slate-500">Lahore</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-700">Rs. 2,000</td>
                </tr>
                <tr className="hover:bg-slate-50/70 transition">
                  <td className="px-4 py-3 font-semibold text-slate-900">Sadiq Hospital (Abu Dhabi Road)</td>
                  <td className="px-4 py-3 text-slate-500">Rahim Yar Khan</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-700">Rs. 2,500</td>
                </tr>
                <tr className="hover:bg-slate-50/70 transition">
                  <td className="px-4 py-3 font-semibold text-slate-900">Online Video Consultation</td>
                  <td className="px-4 py-3 text-slate-500">Remote / WhatsApp</td>
                  <td className="px-4 py-3 text-right font-bold text-emerald-700">Rs. 2,000</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-slate-500">
            * Follow-up checkup validity and procedure charges (Endoscopy/Colonoscopy) are explained separately during the consultation.
          </p>
        </div>
      ),
    },
    {
      id: 'schedule-faq',
      icon: <Clock size={20} />,
      question: 'What are the days and consultation timings at each clinic?',
      answer: (
        <div className="space-y-3 text-xs sm:text-sm text-slate-700">
          <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-200">
            <h5 className="font-bold text-emerald-900">1. Life Line Hospital (Johar Town, Lahore)</h5>
            <p className="text-slate-600 mt-0.5">
              • <strong>Mon, Wed, Fri:</strong> 6:00 PM – 9:00 PM<br />
              • <strong>Tue, Thu:</strong> 5:30 PM – 7:30 PM
            </p>
          </div>
          <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-200">
            <h5 className="font-bold text-blue-900">2. Al Shafi Specialist Clinic (Chahmeeran, Lahore)</h5>
            <p className="text-slate-600 mt-0.5">
              • <strong>Tue, Thu:</strong> 8:00 PM – 11:00 PM
            </p>
          </div>
          <div className="p-3 bg-purple-50/70 rounded-xl border border-purple-200">
            <h5 className="font-bold text-purple-900">3. Sadiq Hospital (Abu Dhabi Road, Rahim Yar Khan)</h5>
            <p className="text-slate-600 mt-0.5">
              • <strong>Saturday:</strong> 6:00 PM – 9:00 PM<br />
              • <strong>Sunday:</strong> 10:00 AM – 6:00 PM
            </p>
          </div>
        </div>
      ),
    },
    {
      id: 'prep',
      icon: <HelpCircle size={20} />,
      question: 'How do I prepare for an Endoscopy or Colonoscopy procedure?',
      answer: (
        <div className="space-y-2 text-xs sm:text-sm text-slate-600">
          <p>
            • <strong>Upper GI Endoscopy:</strong> Requires 6 to 8 hours of fasting (no food or liquids) before the examination to ensure a clear view of the stomach and duodenum.
          </p>
          <p>
            • <strong>Colonoscopy:</strong> Requires bowel preparation with a specialized cleansing solution the day prior to clear the colon. Full printed instructions and prescriptions are provided prior to the test.
          </p>
          <p>
            • Both procedures are performed safely with gentle mild sedation to ensure zero discomfort.
          </p>
        </div>
      ),
    },
    {
      id: 'booking-method',
      icon: <Calendar size={20} />,
      question: 'Do I need a prior appointment before visiting?',
      answer: (
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Yes, booking in advance is strongly recommended to minimize hospital waiting time and ensure your slot is reserved with Dr. Ghulam Abbas Gill. You can book instantly via this website or call the hospital helpline directly.
        </p>
      ),
    },
    {
      id: 'qualifications-faq',
      icon: <Award size={20} />,
      question: 'What are the credentials of Dr. Ghulam Abbas Gill?',
      answer: (
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Dr. Ghulam Abbas Gill holds <strong>MBBS, MCPS (Medicine), and FCPS (Gastroenterology)</strong> from the College of Physicians & Surgeons Pakistan, alongside Advanced Endoscopy training from Civil Hospital Karachi and a CHPE degree in Medical Education. He possesses over 15+ years of dedicated clinical experience.
        </p>
      ),
    },
  ];

  const toggle = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <>
      <section id="faq" className="w-full py-16 sm:py-24 bg-white relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Header */}
          <div className="text-center mb-12 space-y-3">
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 px-3.5 py-1.5 rounded-full text-xs font-bold">
              <HelpCircle size={15} />
              <span>Got Questions?</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h2>

            <p className="text-sm sm:text-base text-slate-600">
              Clear answers regarding fees, clinic schedules, endoscopy preparations, and booking procedures.
            </p>
          </div>

          {/* Accordion */}
          <div className="space-y-3.5">
            {faqs.map((faq, index) => {
              const isOpen = activeIndex === index;
              return (
                <div
                  key={faq.id}
                  className={`bg-slate-50 rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isOpen
                      ? 'border-emerald-500 bg-white shadow-lg ring-1 ring-emerald-500/20'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggle(index)}
                    className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 font-bold text-slate-900 text-sm sm:text-base transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          isOpen
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'bg-white text-emerald-700 border border-slate-200'
                        }`}
                      >
                        {faq.icon}
                      </div>
                      <span>{faq.question}</span>
                    </div>

                    <ChevronDown
                      size={20}
                      className={`text-slate-400 shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 text-emerald-600' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-slate-600 border-t border-slate-100">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Quick CTA Box */}
          <div className="mt-12 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
            <div>
              <h3 className="text-lg sm:text-xl font-bold">Have a specific medical question?</h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Reach out to our reception desk or book an appointment directly.
              </p>
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-extrabold rounded-xl shadow-lg transition-all shrink-0 text-xs sm:text-sm"
            >
              Book Appointment Now
            </button>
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

export default FaqSection;
