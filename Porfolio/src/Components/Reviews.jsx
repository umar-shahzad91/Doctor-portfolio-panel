'use client';

import React, { useState, useEffect } from 'react';
import { Star, Quote, CheckCircle, ThumbsUp, Sparkles, MessageSquare, ChevronLeft, ChevronRight } from 'lucide-react';

const Reviews = () => {
  const [filter, setFilter] = useState('All');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [itemsPerView, setItemsPerView] = useState(3);

  const reviewsData = [
    {
      id: 1,
      name: 'Ahmed Khan',
      city: 'Johar Town, Lahore',
      condition: 'Chronic Stomach Ulcer & Acidity',
      category: 'Stomach',
      comment:
        'Dr. Ghulam Abbas is exceptionally knowledgeable and calm. After months of unbearable burning pain and multiple failed treatments, his endoscopic diagnosis and medication healed my ulcer in 3 weeks. Highly recommended!',
      rating: 5,
      initials: 'AK',
      color: 'from-emerald-500 to-teal-600',
      date: 'Verified Patient • Life Line Hospital',
    },
    {
      id: 2,
      name: 'Fatima Ali',
      city: 'Chahmeeran, Lahore',
      condition: 'Hepatitis & Fatty Liver Care',
      category: 'Liver',
      comment:
        'Outstanding liver specialist. Dr. Gill took time to explain my LFT reports thoroughly and guided me on lifestyle changes without unnecessary costly medicines. My liver enzymes are back to normal!',
      rating: 5,
      initials: 'FA',
      color: 'from-blue-500 to-cyan-600',
      date: 'Verified Patient • Al Shafi Clinic',
    },
    {
      id: 3,
      name: 'Hassan Raza',
      city: 'Rahim Yar Khan',
      condition: 'Biliary Stone / ERCP Procedure',
      category: 'Procedures',
      comment:
        'We traveled from Khanpur to Sadiq Hospital RYK. Dr. Ghulam Abbas performed the CBD stone removal smoothly with zero post-procedure pain. His team was courteous and attentive.',
      rating: 5,
      initials: 'HR',
      color: 'from-purple-500 to-pink-600',
      date: 'Verified Patient • Sadiq Hospital',
    },
    {
      id: 4,
      name: 'Ayesha Malik',
      city: 'Model Town, Lahore',
      condition: 'Diagnostic Colonoscopy',
      category: 'Procedures',
      comment:
        'I was terrified of having a colonoscopy, but Dr. Gill made the whole process completely painless and comfortable with mild sedation. Clear report delivered on the same day.',
      rating: 5,
      initials: 'AM',
      color: 'from-amber-500 to-orange-600',
      date: 'Verified Patient • Life Line Hospital',
    },
    {
      id: 5,
      name: 'Usman Shah',
      city: 'Baghbanpura, Lahore',
      condition: 'Severe IBS & Constipation',
      category: 'Stomach',
      comment:
        'After 5 years of suffering from severe gut motility and chronic constipation, Dr. Gill prescribed an effective targeted regimen that brought permanent relief. Truly a blessing.',
      rating: 5,
      initials: 'US',
      color: 'from-emerald-500 to-cyan-600',
      date: 'Verified Patient • Al Shafi Clinic',
    },
    {
      id: 6,
      name: 'Dr. Bilal Hussain',
      city: 'Sadiqabad / RYK',
      condition: 'Abdomen Pain (پیٹ کا شدید درد)',
      category: 'Stomach',
      comment:
        'As a fellow medical practitioner, I refer all my gastrointestinal and liver patients to Dr. Ghulam Abbas. His diagnostic accuracy and clinical judgment in endoscopy are top tier.',
      rating: 5,
      initials: 'BH',
      color: 'from-rose-500 to-red-600',
      date: 'Verified Doctor Review • Sadiq Hospital',
    },
  ];

  const categories = ['All', 'Stomach', 'Liver', 'Procedures'];

  const filteredReviews = reviewsData.filter(
    (r) => filter === 'All' || r.category === filter
  );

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

  const maxIndex = Math.max(0, filteredReviews.length - itemsPerView);

  // Reset to slide 0 when category filter changes
  useEffect(() => {
    setCurrentIndex(0);
  }, [filter]);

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
    <section id="reviews" className="w-full py-16 sm:py-24 bg-gradient-to-b from-white via-slate-50 to-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 px-3.5 py-1.5 rounded-full text-xs font-bold">
            <Star size={15} className="text-amber-500 fill-amber-500" />
            <span>Patient Testimonials</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
            Real Stories, Proven Recovery
          </h2>

          <p className="text-sm sm:text-base text-slate-600">
            Read firsthand experiences from patients treated at Life Line Hospital, Al Shafi Clinic, and Sadiq Hospital.
          </p>

          {/* Rating Summary Bar */}
          <div className="pt-3 flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-700">
            <div className="flex items-center gap-1 text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={18} fill="currentColor" />
              ))}
            </div>
            <span className="font-extrabold text-slate-900 text-sm">4.9 out of 5.0</span>
            <span className="text-slate-400">•</span>
            <span className="text-emerald-700">98% Recommendation Rate</span>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex items-center justify-center gap-2 mb-10 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                filter === cat
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {cat === 'All' ? 'All Reviews' : cat}
            </button>
          ))}
        </div>

        {/* Reviews Animated Slides Track */}
        {filteredReviews.length > 0 && (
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
                {filteredReviews.map((review) => (
                  <div
                    key={review.id}
                    className="px-3 shrink-0"
                    style={{ width: `${100 / itemsPerView}%` }}
                  >
                    <div className="h-full group bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-md hover:shadow-2xl hover:border-emerald-500/50 transition-all duration-300 flex flex-col justify-between">
                      <div>
                        {/* Header row */}
                        <div className="flex items-center justify-between gap-3 mb-4">
                          <div className="flex items-center gap-1 text-amber-400">
                            {[...Array(review.rating)].map((_, i) => (
                              <Star key={i} size={15} fill="currentColor" />
                            ))}
                          </div>
                          <Quote size={22} className="text-slate-200 group-hover:text-emerald-200 transition-colors" />
                        </div>

                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic mb-5">
                          &quot;{review.comment}&quot;
                        </p>
                      </div>

                      {/* Patient Info */}
                      <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                        <div
                          className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${review.color} text-white font-extrabold text-sm flex items-center justify-center shadow-sm shrink-0`}
                        >
                          {review.initials}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                              {review.name}
                            </h4>
                            <CheckCircle size={13} className="text-emerald-600 shrink-0" />
                          </div>
                          <p className="text-[11px] font-semibold text-emerald-700 truncate">
                            {review.condition}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5 truncate">{review.date}</p>
                        </div>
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
                  aria-label="Previous review slide"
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
                      aria-label={`Go to review slide ${idx + 1}`}
                    />
                  ))}
                </div>

                <button
                  onClick={handleNext}
                  className="w-10 h-10 rounded-full bg-white border border-slate-200 text-slate-700 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 shadow-md flex items-center justify-center transition-all cursor-pointer"
                  aria-label="Next review slide"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default Reviews;
