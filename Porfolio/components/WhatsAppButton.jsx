'use client';

import React, { useState, useEffect } from "react";
import { MessageCircle, X } from "lucide-react";

const WhatsAppButton = ({ phone = "+923337223326" }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [showTooltip, setShowTooltip] = useState(true);

  useEffect(() => {
    // Show button after a slight delay for better UX
    const timer = setTimeout(() => setIsVisible(true), 1000);
    
    // Hide tooltip after 5 seconds
    const tooltipTimer = setTimeout(() => setShowTooltip(false), 5000);

    return () => {
      clearTimeout(timer);
      clearTimeout(tooltipTimer);
    };
  }, []);

  const whatsappUrl = `https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=Hello,%20I%20would%20like%20to%20book%20an%20appointment`;

  return (
    <>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`fixed bottom-6 right-6 z-50 group transition-all duration-500 ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'
        }`}
      >
        {/* Tooltip */}
        {showTooltip && (
          <div className="absolute bottom-full right-0 mb-3 animate-bounce-slow">
            <div className="relative bg-white rounded-xl shadow-2xl px-4 py-3 min-w-[200px] border-2 border-emerald-500">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  setShowTooltip(false);
                }}
                className="absolute -top-2 -right-2 bg-gray-800 text-white rounded-full p-1 hover:bg-gray-700 transition-colors"
              >
                <X size={14} />
              </button>
              <p className="text-sm font-semibold text-gray-900 mb-1">Need Help?</p>
              <p className="text-xs text-gray-600">Chat with us on WhatsApp!</p>
              <div className="absolute bottom-0 right-6 transform translate-y-1/2 rotate-45 w-3 h-3 bg-white border-r-2 border-b-2 border-emerald-500"></div>
            </div>
          </div>
        )}

        {/* Main Button */}
        <div className="relative">
          {/* Pulse Animation */}
          <div className="absolute inset-0 bg-emerald-500 rounded-full animate-ping opacity-75"></div>
          
          {/* Button */}
          <div className="relative flex items-center gap-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white pl-5 pr-4 py-3.5 rounded-full shadow-2xl hover:shadow-emerald-500/50 transition-all hover:scale-110 group-hover:gap-4">
            <span className="font-semibold text-sm tracking-wide hidden sm:inline">
              Chat With Us
            </span>
            <div className="bg-white/20 p-2 rounded-full backdrop-blur-sm">
              <MessageCircle size={24} className="group-hover:scale-110 transition-transform" />
            </div>
          </div>

          {/* Notification Badge */}
          <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center border-2 border-white animate-pulse">
            1
          </div>
        </div>
      </a>

      <style jsx>{`
        @keyframes bounce-slow {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        .animate-bounce-slow {
          animation: bounce-slow 2s infinite;
        }
      `}</style>
    </>
  );
};

export default WhatsAppButton;