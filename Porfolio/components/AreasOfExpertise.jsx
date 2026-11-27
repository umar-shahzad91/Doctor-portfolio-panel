'use client';

import React, { useState, useEffect } from 'react';
import {
  Activity,
  Stethoscope,
  Heart,
  Droplet,
  Pill,
  Wind,
  AlertCircle,
  TrendingUp,
  Shield,
  FileText,
  Microscope,
  Zap,
  Search,
  Calendar,
  Sparkles,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import AppointmentModal from './AppointmentModal';

const AreasOfExpertise = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [itemsPerView, setItemsPerView] = useState(3);

  const expertiseItems = [
    {
      id: 'gastro',
      category: 'Digestive',
      name: 'Gastroenterology',
      urdu: 'نظام انہضام کا مکمل علاج',
      icon: <Activity className="text-emerald-500" size={26} />,
      desc: 'Comprehensive clinical evaluation and treatment of stomach, small intestine, esophagus, and colon disorders.',
      badge: 'Core Specialty',
    },
    {
      id: 'hepatology',
      category: 'Liver',
      name: 'Hepatology (Liver Specialist)',
      urdu: 'جگر کے امراض، ہیپاٹائٹس و فیٹی لیور',
      icon: <Heart className="text-rose-500" size={26} />,
      desc: 'Expert care for Hepatitis B & C, Fatty Liver Disease, Liver Cirrhosis, Jaundice, and Liver function restoration.',
      badge: 'High Demand',
    },
    {
      id: 'endoscopy',
      category: 'Procedures',
      name: 'Upper GI Endoscopy',
      urdu: 'معدے اور خوراک کی نالی کی اینڈوسکوپی',
      icon: <Stethoscope className="text-teal-500" size={26} />,
      desc: 'Painless diagnostic visualization of esophagus, stomach, and duodenum with immediate biopsy sampling.',
      badge: 'Interventional',
    },
    {
      id: 'colonoscopy',
      category: 'Procedures',
      name: 'Colonoscopy & Polypectomy',
      urdu: 'بڑی آنت کا معائنہ اور رسولی نکالنا',
      icon: <TrendingUp className="text-blue-500" size={26} />,
      desc: 'Screening for colon cancer, ulcerative colitis, Crohn’s disease, and painless removal of polyps.',
      badge: 'Preventive',
    },
    {
      id: 'biliary',
      category: 'Liver',
      name: 'Biliary Stone & ERCP',
      urdu: 'پتہ اور بائل ڈکٹ کی پتھری کا علاج',
      icon: <Droplet className="text-purple-500" size={26} />,
      desc: 'Minimally invasive clearance of common bile duct (CBD) stones, biliary strictures, and stent placement.',
      badge: 'Advanced',
    },
    {
      id: 'biopsy',
      category: 'Procedures',
      name: 'Diagnostic Biopsy',
      urdu: 'معدے اور آنتوں کی بائیوپسی',
      icon: <Microscope className="text-cyan-500" size={26} />,
      desc: 'Safe tissue sample extraction for histopathological analysis of tumors, H. Pylori, and chronic inflammation.',
      badge: 'Diagnostic',
    },
    {
      id: 'abdomen',
      category: 'Digestive',
      name: 'Chronic Abdomen Pain',
      urdu: 'پیٹ کا شدید و پرانا درد (پیٹ کا درد)',
      icon: <AlertCircle className="text-amber-500" size={26} />,
      desc: 'Accurate differential diagnosis for recurrent upper and lower abdominal cramps, bloating, and food intolerances.',
      badge: 'Common Condition',
    },
    {
      id: 'acid-peptic',
      category: 'Digestive',
      name: 'Acid Peptic Disease (GERD/Ulcers)',
      urdu: 'سینے کی جلن، تیزابیت اور معدے کے السر',
      icon: <Wind className="text-orange-500" size={26} />,
      desc: 'Therapy for severe acid reflux, gastric ulcers, H. pylori infection, heartburn, and swallowing difficulties.',
      badge: 'Routine Care',
    },
    {
      id: 'constipation',
      category: 'Digestive',
      name: 'Constipation & Irritable Bowel (IBS)',
      urdu: 'دائمی قبض اور آئی بی ایس کا مکمل علاج',
      icon: <Pill className="text-indigo-500" size={26} />,
      desc: 'Modern pharmacological and dietary protocols for chronic constipation, diarrhea cycles, and IBS relief.',
      badge: 'Lifestyle Care',
    },
    {
      id: 'bleeding',
      category: 'Digestive',
      name: 'GI Bleeding & Anemia',
      urdu: 'خون کی کمی اور معدے سے خون آنا',
      icon: <Zap className="text-red-500" size={26} />,
      desc: 'Emergency endoscopic hemostasis, band ligation for esophageal varices, and therapeutic anemia recovery.',
      badge: 'Urgent Care',
    },
    {
      id: 'cancer-screening',
      category: 'Procedures',
      name: 'GI & Bile Duct Cancer Screening',
      urdu: 'کینسر اسکریننگ و قبل از وقت تشخیص',
      icon: <FileText className="text-pink-500" size={26} />,
      desc: 'Early detection protocols for stomach, colorectal, liver, and biliary tract malignancies.',
      badge: 'Oncology GI',
    },
    {
      id: 'cystic',
      category: 'Digestive',
      name: 'Pancreatic & Metabolic Disorders',
      urdu: 'لببلبہ اور سسٹک فبروسز کے امراض',
      icon: <Shield className="text-sky-500" size={26} />,
      desc: 'Specialized management of acute/chronic pancreatitis, cystic fibrosis digestive complications, and malabsorption.',
      badge: 'Sub-Specialty',
    },
  ];

  const categories = ['All', 'Digestive', 'Liver', 'Procedures'];

  const filteredItems = expertiseItems.filter((item) => {
    const matchesCat = activeCategory === 'All' || item.category === activeCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.urdu.includes(searchQuery) ||
      item.desc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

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

  const maxIndex = Math.max(0, filteredItems.length - itemsPerView);

  // Reset to slide 0 when filter/search changes
  useEffect(() => {
    setCurrentIndex(0);
  }, [activeCategory, searchQuery]);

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
    <>
      <section id="expertise" className="w-full py-16 sm:py-24 bg-slate-50 relative overflow-hidden">
        {/* Subtle decorative circles */}
        <div className="absolute top-10 left-10 w-96 h-96 bg-emerald-100/50 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-teal-100/50 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Section Header */}
          <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 px-3.5 py-1.5 rounded-full text-xs font-bold">
              <Stethoscope size={15} />
              <span>Clinical Specializations</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
              Areas of Medical Expertise
            </h2>

            <p className="text-sm sm:text-base text-slate-600">
              Advanced diagnostics, interventional endoscopy, and evidence-based therapeutic treatments for all gastrointestinal and hepatic conditions.
            </p>
          </div>

          {/* Filters & Search Toolbar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 bg-white p-3 rounded-2xl shadow-sm border border-slate-200">
            {/* Category Pills */}
            <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    activeCategory === cat
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {cat === 'All' ? 'All Treatments' : cat}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search size={16} className="absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search symptom / illness..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:border-emerald-500 focus:bg-white transition-colors"
              />
            </div>
          </div>

          {/* Specialties Animated Slides Track */}
          {filteredItems.length > 0 && (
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
                  {filteredItems.map((item) => (
                    <div
                      key={item.id}
                      className="px-3 shrink-0"
                      style={{ width: `${100 / itemsPerView}%` }}
                    >
                      <div className="h-full group relative bg-white rounded-3xl p-6 border border-slate-200/80 shadow-md hover:shadow-2xl hover:border-emerald-500/50 transition-all duration-300 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-3 mb-4">
                            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 group-hover:scale-110 transition-transform duration-300 shadow-sm">
                              {item.icon}
                            </div>
                            <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                              {item.badge}
                            </span>
                          </div>

                          <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                            {item.name}
                          </h3>

                          <p className="text-xs font-semibold text-emerald-600 mt-0.5" dir="rtl">
                            {item.urdu}
                          </p>

                          <p className="text-xs sm:text-sm text-slate-600 mt-3 leading-relaxed">
                            {item.desc}
                          </p>
                        </div>

                        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                          <button
                            onClick={() => setIsModalOpen(true)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 transition-colors cursor-pointer"
                          >
                            <span>Book For This</span>
                            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                          </button>
                          <span className="text-[11px] text-slate-400 font-medium">{item.category}</span>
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
                    aria-label="Previous slide"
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
                        aria-label={`Go to slide ${idx + 1}`}
                      />
                    ))}
                  </div>

                  <button
                    onClick={handleNext}
                    className="w-10 h-10 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 shadow-md flex items-center justify-center transition-all cursor-pointer"
                    aria-label="Next slide"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
            </div>
          )}

          {filteredItems.length === 0 && (
            <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-6">
              <p className="text-slate-500 text-sm">No medical condition found matching &quot;{searchQuery}&quot;.</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                }}
                className="mt-3 text-xs font-bold text-emerald-700 hover:underline"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </section>

      <AppointmentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};

export default AreasOfExpertise;
