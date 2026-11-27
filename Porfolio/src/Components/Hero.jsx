import React, { useState, useEffect } from "react";
import { Calendar, Award, Users, Star, ArrowRight, Phone, Check } from "lucide-react";
import AppointmentModal from "./AppointmentModal";

const Hero = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentWord, setCurrentWord] = useState(0);
  
  const rotatingWords = [
    "Digestive Health",
    "Liver Care",
    "Endoscopy Excellence",
    "Complete Wellness"
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentWord((prev) => (prev + 1) % rotatingWords.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <section className="relative w-full min-h-screen overflow-hidden pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-30 lg:pb-20">
        {/* Full-Screen Background Image */}
        <div className="absolute inset-0 w-full h-full">
          <img
            src="https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=1920&h=1080&fit=crop&q=80"
            alt="Medical Team"
            className="w-full h-full object-cover"
          />
          
          {/* Gradient Overlay for better text readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900/90 via-gray-900/70 to-transparent"></div>
          
          {/* Secondary overlay for depth */}
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 via-transparent to-transparent"></div>
        </div>

        {/* Content Overlay */}
        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full">
            <div className="max-w-full sm:max-w-3xl">
              {/* Badge */}
              <div className="inline-flex w-auto max-w-full items-center gap-2 bg-emerald-500/90 backdrop-blur-sm text-white px-3 py-2 sm:px-5 sm:py-2.5 rounded-full text-[10px] sm:text-sm font-semibold mb-6 sm:mb-8 animate-fade-in-down shadow-xl leading-tight">
                <Award size={14} className="sm:w-[18px] sm:h-[18px] animate-pulse shrink-0" />
                <span className="block">15+ Years of Excellence in Healthcare</span>
              </div>

              {/* Main Heading */}
              <div className="space-y-4 sm:space-y-6 mb-6 sm:mb-10">
                <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-[0.95] sm:leading-tight animate-fade-in-up">
                  Expert Care for Your{" "}
                  <div className="relative inline-block min-h-[1.1em] sm:min-h-[1.2em]">
                    <span 
                      key={currentWord}
                      className="inline-block bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent animate-text-slide-up"
                    >
                      {rotatingWords[currentWord]}
                    </span>
                  </div>
                </h1>

                <div className="space-y-2 sm:space-y-3 animate-fade-in-up animation-delay-200">
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white">
                    Dr. Ghulam Abbas Gill
                  </h2>
                  <p className="text-base sm:text-xl md:text-2xl text-emerald-400 font-semibold leading-snug">
                    Advanced Gastroenterology & Interventional Endoscopy
                  </p>
                </div>

                <p className="text-base sm:text-lg md:text-xl text-gray-200 leading-relaxed max-w-xl sm:max-w-2xl animate-fade-in-up animation-delay-400">
                  Providing compassionate, world-class digestive health care with proven expertise and cutting-edge technology
                </p>
              </div>

              {/* Key Features */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-8 sm:mb-10 animate-fade-in-up animation-delay-600">
                {[
                  { icon: <Users size={20} />, text: "100,000+ Patients Treated" },
                  { icon: <Star size={20} />, text: "4.9/5 Patient Rating" },
                  { icon: <Check size={20} />, text: "98% Success Rate" }
                ].map((item, index) => (
                  <div 
                    key={index}
                    className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-3 rounded-lg border border-white/20 hover:bg-white/20 transition-all group"
                  >
                    <div className="bg-emerald-500 p-2 rounded-lg group-hover:scale-110 transition-transform">
                      {item.icon}
                    </div>
                    <span className="text-white font-semibold text-sm">{item.text}</span>
                  </div>
                ))}
              </div>

            </div>
          </div>
        </div>

       

        {/* Scroll Indicator */}
        <div className="absolute bottom-5 left-1/2 transform -translate-x-1/2 z-20 animate-bounce sm:bottom-8">
          <div className="flex flex-col items-center gap-2 text-white/70 hover:text-white transition-colors cursor-pointer">
            <span className="text-sm font-medium">Scroll to explore</span>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </div>
      </section>

      <AppointmentModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fade-in-down {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes text-slide-up {
          0% {
            opacity: 0;
            transform: translateY(100%);
          }
          15% {
            opacity: 1;
            transform: translateY(0);
          }
          85% {
            opacity: 1;
            transform: translateY(0);
          }
          100% {
            opacity: 0;
            transform: translateY(-100%);
          }
        }

        @keyframes cta-rise {
          0% {
            opacity: 0;
            transform: translateY(24px) scale(0.96);
          }
          50% {
            opacity: 0.7;
            transform: translateY(8px) scale(1.02);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        
        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out;
        }

        .animate-cta-rise {
          animation: cta-rise 0.6s ease-out;
        }
        
        .animate-fade-in-down {
          animation: fade-in-down 0.6s ease-out;
        }
        
        .animate-text-slide-up {
          animation: text-slide-up 3s ease-in-out;
        }
        
        .animation-delay-200 {
          animation-delay: 200ms;
        }
        
        .animation-delay-400 {
          animation-delay: 400ms;
        }
        
        .animation-delay-600 {
          animation-delay: 600ms;
        }
        
        .animation-delay-800 {
          animation-delay: 800ms;
        }
        
        .animation-delay-1000 {
          animation-delay: 1000ms;
        }
      `}</style>
    </>
  );
};

export default Hero;