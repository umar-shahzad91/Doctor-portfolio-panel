import React, { useState } from "react";
import { ChevronDown, HelpCircle, Clock, MapPin, DollarSign, Award } from "lucide-react";

const FaqSection = () => {
  const [activeIndex, setActiveIndex] = useState(null);

  const faqs = [
    {
      icon: (
        <span className="font-black text-[13px] tracking-tight leading-none select-none">
          Rs
        </span>
      ),
      question: "What is the consultation fee?",
      answer: (
        <div className="space-y-4">
          <p className="text-gray-700 mb-4">Dr. Ghulam Abbas's consultation fee ranges from Rs. 2,000 to Rs. 2,500 depending on the location:</p>
          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-gray-50">
            <table className="min-w-[320px] w-full">
              <thead>
                <tr className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white">
                  <th className="px-4 py-3 text-left font-semibold text-sm sm:text-base">Location</th>
                  <th className="px-4 py-3 text-left font-semibold text-sm sm:text-base">Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr className="hover:bg-emerald-50 transition">
                  <td className="px-4 py-3 text-gray-700 text-sm sm:text-base">Online Video Consultation</td>
                  <td className="px-4 py-3 font-semibold text-emerald-600 text-sm sm:text-base">Rs. 2,000</td>
                </tr>
                <tr className="hover:bg-emerald-50 transition">
                  <td className="px-4 py-3 text-gray-700 text-sm sm:text-base">Life Line Hospital (Johar Town)</td>
                  <td className="px-4 py-3 font-semibold text-emerald-600 text-sm sm:text-base">Rs. 2,500</td>
                </tr>
                <tr className="hover:bg-emerald-50 transition">
                  <td className="px-4 py-3 text-gray-700 text-sm sm:text-base">Dr. Ghulam Abbas Gill Clinic</td>
                  <td className="px-4 py-3 font-semibold text-emerald-600 text-sm sm:text-base">Rs. 2,000</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm text-gray-600 mt-3">* Payment can be made via cash, card, or online transfer</p>
        </div>
      ),
    },
    {
      icon: <Award size={20} />,
      question: "What is the experience of Dr. Ghulam Abbas?",
      answer: (
        <div className="space-y-3">
          <p className="text-gray-700">Dr. Ghulam Abbas has <strong className="text-emerald-600">15+ years of experience</strong> in Gastroenterology and Interventional Endoscopy.</p>
          <ul className="space-y-2 text-gray-700">
            <li className="flex items-start gap-2">
              <span className="text-emerald-600 mt-1">•</span>
              <span>Over 10,000 patients successfully treated</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-600 mt-1">•</span>
              <span>Specialized in advanced endoscopic procedures</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-600 mt-1">•</span>
              <span>98% patient satisfaction rate</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-600 mt-1">•</span>
              <span>Continuous medical education and training</span>
            </li>
          </ul>
        </div>
      ),
    },
    {
      icon: <HelpCircle size={20} />,
      question: "What is the patient feedback?",
      answer: (
        <div className="space-y-3">
          <p className="text-gray-700"><strong className="text-emerald-600">98% of patients</strong> had a positive experience with Dr. Ghulam Abbas.</p>
          <div className="grid md:grid-cols-3 gap-4 mt-4">
            <div className="bg-emerald-50 rounded-lg p-4 text-center border border-emerald-200">
              <div className="text-3xl font-bold text-emerald-600 mb-1">4.9/5</div>
              <p className="text-sm text-gray-600">Average Rating</p>
            </div>
            <div className="bg-blue-50 rounded-lg p-4 text-center border border-blue-200">
              <div className="text-3xl font-bold text-blue-600 mb-1">10K+</div>
              <p className="text-sm text-gray-600">Happy Patients</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4 text-center border border-purple-200">
              <div className="text-3xl font-bold text-purple-600 mb-1">98%</div>
              <p className="text-sm text-gray-600">Success Rate</p>
            </div>
          </div>
        </div>
      ),
    },
    {
      icon: <Award size={20} />,
      question: "What are the qualifications?",
      answer: (
        <div className="space-y-3">
          <p className="text-gray-700 mb-4">Dr. Ghulam Abbas holds the following qualifications:</p>
          <div className="grid gap-3">
            <div className="flex items-center gap-3 bg-emerald-50 rounded-lg p-3 border border-emerald-200">
              <div className="bg-emerald-600 text-white px-3 py-1 rounded-md font-bold text-sm">1</div>
              <span className="font-semibold text-gray-800">MBBS - Bachelor of Medicine & Surgery</span>
            </div>
            <div className="flex items-center gap-3 bg-blue-50 rounded-lg p-3 border border-blue-200">
              <div className="bg-blue-600 text-white px-3 py-1 rounded-md font-bold text-sm">2</div>
              <span className="font-semibold text-gray-800">MCPS (Medicine)</span>
            </div>
            <div className="flex items-center gap-3 bg-purple-50 rounded-lg p-3 border border-purple-200">
              <div className="bg-purple-600 text-white px-3 py-1 rounded-md font-bold text-sm">3</div>
              <span className="font-semibold text-gray-800">FCPS (Gastroenterology)</span>
            </div>
            <div className="flex items-center gap-3 bg-orange-50 rounded-lg p-3 border border-orange-200">
              <div className="bg-orange-600 text-white px-3 py-1 rounded-md font-bold text-sm">4</div>
              <span className="font-semibold text-gray-800">CHPE (Medical Education)</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      icon: <Clock size={20} />,
      question: "What are the practice locations and timings?",
      answer: (
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-6 border border-emerald-200">
            <h4 className="flex items-center gap-2 font-bold text-emerald-700 mb-3 text-lg">
              <MapPin size={20} />
              Online Video Consultation
            </h4>
            <div className="space-y-2 text-gray-700">
              <p><strong>Monday - Thursday:</strong> 09:30 PM - 10:30 PM</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200">
            <h4 className="flex items-center gap-2 font-bold text-blue-700 mb-3 text-lg">
              <MapPin size={20} />
              Life Line Hospital (Johar Town)
            </h4>
            <div className="space-y-2 text-gray-700">
              <p><strong>Monday - Thursday:</strong> 02:00 PM - 03:00 PM, 05:00 PM - 07:30 PM</p>
              <p><strong>Friday:</strong> 05:00 PM - 07:30 PM</p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-200">
            <h4 className="flex items-center gap-2 font-bold text-purple-700 mb-3 text-lg">
              <MapPin size={20} />
              Dr. Ghulam Abbas Gill Clinic
            </h4>
            <div className="space-y-2 text-gray-700">
              <p><strong>Saturday - Sunday:</strong> 12:30 PM - 01:30 PM, 06:00 PM - 07:30 PM</p>
            </div>
          </div>

          <p className="text-sm text-gray-600 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            ⏰ <strong>Note:</strong> It's recommended to book an appointment in advance to avoid waiting time
          </p>
        </div>
      ),
    },
  ];

  const toggle = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <section id="faq" className="w-full py-16 px-4 sm:py-20 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-16">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-semibold mb-4">
            <HelpCircle size={16} />
            <span>FAQ</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-base sm:text-lg text-gray-600">
            Find answers to common questions about appointments, fees, and services
          </p>
        </div>

        {/* FAQ Items */}
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div 
              key={index} 
              className={`bg-white border-2 rounded-2xl shadow-md overflow-hidden transition-all duration-300 ${
                activeIndex === index 
                  ? 'border-emerald-500 shadow-lg' 
                  : 'border-gray-200 hover:border-emerald-300'
              }`}
            >
              <button
                onClick={() => toggle(index)}
                className="w-full text-left px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-3 sm:gap-4 hover:bg-emerald-50 transition-colors group"
              >
                <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                  <div className={`flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg transition-colors ${
                    activeIndex === index 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-emerald-100 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white'
                  }`}>
                    {faq.icon}
                  </div>
                  <span className="font-semibold text-gray-900 text-base sm:text-lg break-words">{faq.question}</span>
                </div>
                <ChevronDown 
                  size={24} 
                  className={`text-emerald-600 transition-transform duration-300 flex-shrink-0 ${
                    activeIndex === index ? 'rotate-180' : ''
                  }`}
                />
              </button>
              
              {activeIndex === index && (
                <div className="px-6 py-5 bg-gray-50 border-t-2 border-emerald-100 animate-fade-in">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Contact CTA */}
        <div className="mt-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl shadow-xl p-6 sm:p-8 text-center text-white">
          <h3 className="text-xl sm:text-2xl font-bold mb-3">Still have questions?</h3>
          <p className="text-emerald-100 mb-6">Contact us directly for more information</p>
          <div className="flex flex-col sm:flex-row flex-wrap gap-4 justify-center">
            <a 
              href="tel:+923337223326"
              className="inline-flex items-center gap-2 bg-white text-emerald-600 px-6 py-3 rounded-lg font-semibold hover:bg-emerald-50 transition-colors"
            >
              Call Now
            </a>
            <a 
              href="https://wa.me/923337223326"
              className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white px-6 py-3 rounded-lg font-semibold hover:bg-white/30 transition-colors"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from { 
            opacity: 0; 
            transform: translateY(-10px);
          }
          to { 
            opacity: 1; 
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </section>
  );
};

export default FaqSection;