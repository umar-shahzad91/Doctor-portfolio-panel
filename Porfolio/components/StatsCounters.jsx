'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Users, Award, Star, TrendingUp, Clock, Activity, ShieldCheck, HeartPulse } from 'lucide-react';

const StatsCounters = () => {
  const stats = [
    {
      id: 1,
      label: 'Years Clinical Experience',
      value: 15,
      suffix: '+',
      description: 'Dedicated patient care & endoscopy expertise',
      icon: <Clock size={28} className="text-emerald-500" />,
      color: 'from-emerald-500 to-teal-600',
      bgColor: 'bg-emerald-50',
    },
    {
      id: 2,
      label: 'Patients Treated',
      value: 100000,
      formatK: true,
      suffix: '+',
      description: 'Satisfied patients across Punjab & Sindh',
      icon: <Users size={28} className="text-teal-500" />,
      color: 'from-teal-500 to-cyan-600',
      bgColor: 'bg-teal-50',
    },
    {
      id: 3,
      label: 'Patient Rating Score',
      value: 4.9,
      suffix: ' / 5',
      description: 'Top-rated gastroenterology specialist',
      icon: <Star size={28} className="text-amber-500" />,
      color: 'from-amber-500 to-orange-500',
      bgColor: 'bg-amber-50',
    },
    {
      id: 4,
      label: 'Procedure Success Rate',
      value: 98,
      suffix: '%',
      description: 'Minimally invasive diagnostic accuracy',
      icon: <TrendingUp size={28} className="text-blue-500" />,
      color: 'from-blue-500 to-indigo-600',
      bgColor: 'bg-blue-50',
    },
  ];

  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisible(true);
        }
      },
      { threshold: 0.25 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="w-full py-16 sm:py-20 bg-gradient-to-b from-slate-50 to-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-800 px-3.5 py-1.5 rounded-full text-xs font-bold">
            <Activity size={15} />
            <span>Proven Track Record</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Trusted by Over 100,000+ Patients
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            Delivering excellence in gastroenterology and interventional endoscopy with unwavering dedication.
          </p>
        </div>

        {/* Stats Grid */}
        <div ref={ref} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((item, index) => (
            <StatCard key={item.id} {...item} start={visible} delay={index * 120} />
          ))}
        </div>
      </div>
    </section>
  );
};

const StatCard = ({ icon, label, value, suffix, description, start, delay, color, formatK }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    if (start && !hasAnimated) {
      const timeout = setTimeout(() => {
        let startTime = null;
        const duration = 1800;
        const isDecimal = value % 1 !== 0;

        const easeOutQuad = (t) => t * (2 - t);

        const animateCounter = (timestamp) => {
          if (!startTime) startTime = timestamp;
          const progress = Math.min((timestamp - startTime) / duration, 1);
          const eased = easeOutQuad(progress);

          if (isDecimal) {
            setDisplayValue((eased * value).toFixed(1));
          } else if (formatK) {
            const currentNum = Math.floor(eased * value);
            if (currentNum >= 1000) {
              setDisplayValue(Math.floor(currentNum / 1000) + 'k');
            } else {
              setDisplayValue(currentNum);
            }
          } else {
            setDisplayValue(Math.floor(eased * value));
          }

          if (progress < 1) {
            requestAnimationFrame(animateCounter);
          } else {
            setHasAnimated(true);
          }
        };

        requestAnimationFrame(animateCounter);
      }, delay);

      return () => clearTimeout(timeout);
    }
  }, [start, value, delay, hasAnimated, formatK]);

  return (
    <div
      className={`group relative bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-lg hover:shadow-xl hover:border-emerald-500/50 transition-all duration-300 transform hover:-translate-y-1 ${
        start ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
      style={{ transitionDuration: '600ms', transitionDelay: `${delay}ms` }}
    >
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="w-13 h-13 p-3 rounded-2xl bg-slate-50 border border-slate-100 group-hover:scale-110 transition-transform duration-300 shadow-sm">
          {icon}
        </div>
        <div className="text-right">
          <div className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {displayValue}
            <span className="text-emerald-600">{suffix}</span>
          </div>
        </div>
      </div>

      <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
        {label}
      </h3>
      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{description}</p>
    </div>
  );
};

export default StatsCounters;
