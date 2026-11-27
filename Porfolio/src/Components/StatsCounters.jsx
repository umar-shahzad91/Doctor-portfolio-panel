import React, { useEffect, useRef, useState } from "react";
import { Users, Award, Star, TrendingUp, Clock } from "lucide-react";

const StatsCounters = () => {
  const stats = [
    { 
      id: 1, 
      label: "Years Experience", 
      value: 15, 
      suffix: "+", 
      icon: <Clock size={32} />,
      color: "from-emerald-500 to-teal-600",
      bgColor: "bg-emerald-50"
    },
    { 
      id: 2, 
      label: "Happy Patients", 
      value: 10000, 
      suffix: "+", 
      icon: <Users size={32} />,
      color: "from-blue-500 to-cyan-600",
      bgColor: "bg-blue-50"
    },
    { 
      id: 3, 
      label: "Patient Rating", 
      value: 4.9, 
      suffix: "", 
      icon: <Star size={32} />,
      color: "from-yellow-500 to-orange-500",
      bgColor: "bg-yellow-50"
    },
    { 
      id: 4, 
      label: "Success Rate", 
      value: 98, 
      suffix: "%", 
      icon: <TrendingUp size={32} />,
      color: "from-purple-500 to-pink-600",
      bgColor: "bg-purple-50"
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
      { threshold: 0.3 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="w-full py-20 px-4 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-semibold mb-4">
            <Award size={16} />
            <span>Our Achievements</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Trusted by Thousands
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Numbers that speak for our commitment to excellence in healthcare
          </p>
        </div>

        {/* Stats Grid */}
        <div ref={ref} className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((item, index) => (
            <StatCard key={item.id} {...item} start={visible} delay={index * 100} />
          ))}
        </div>

      </div>
    </section>
  );
};

const StatCard = ({ icon, label, value, suffix, start, delay, color, bgColor }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    if (start && !hasAnimated) {
      const timeout = setTimeout(() => {
        let startTime = null;
        const duration = 2000;
        const isDecimal = value % 1 !== 0;

        const easeOutQuad = (t) => t * (2 - t);

        const animateCounter = (timestamp) => {
          if (!startTime) startTime = timestamp;
          const progress = Math.min((timestamp - startTime) / duration, 1);
          const eased = easeOutQuad(progress);
          
          if (isDecimal) {
            setDisplayValue((eased * value).toFixed(1));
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
  }, [start, value, delay, hasAnimated]);

  return (
    <div 
      className={`group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl border-2 border-gray-100 hover:border-transparent p-8 transition-all duration-300 transform hover:-translate-y-2 ${
        start ? 'animate-fade-in' : 'opacity-0'
      }`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Background Gradient on Hover */}
      <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity`}></div>

      {/* Icon */}
      <div className={`relative inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br ${color} rounded-xl mb-6 text-white group-hover:scale-110 transition-transform`}>
        {icon}
      </div>

      {/* Value */}
      <div className="relative">
        <div className={`text-5xl font-bold bg-gradient-to-br ${color} bg-clip-text text-transparent mb-2`}>
          {displayValue}
          {suffix}
        </div>
        <p className="text-gray-600 font-medium">{label}</p>
      </div>

      {/* Decorative Element */}
      <div className={`absolute top-0 right-0 w-20 h-20 bg-gradient-to-br ${color} opacity-5 rounded-bl-full`}></div>
    </div>
  );
};

export default StatsCounters;