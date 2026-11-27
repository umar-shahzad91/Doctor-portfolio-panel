'use client';

import React, { useState } from "react";
import { Mail, Phone, MapPin, Clock, Send, CheckCircle } from "lucide-react";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: ""
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Add your form submission logic here
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
    setFormData({ name: "", email: "", phone: "", message: "" });
  };

  const contactInfo = [
    {
      icon: <Phone size={24} />,
      title: "Phone",
      info: "+92 333 7223326",
      link: "tel:+923337223326",
      color: "from-emerald-500 to-teal-600"
    },
    {
      icon: <Mail size={24} />,
      title: "Email",
      info: "dr.ghulamabbas@example.com",
      link: "mailto:dr.ghulamabbas@example.com",
      color: "from-blue-500 to-cyan-600"
    },
    {
      icon: <MapPin size={24} />,
      title: "Location",
      info: "Life Line Hospital, Johar Town, Lahore",
      link: "#",
      color: "from-purple-500 to-pink-600"
    }
  ];

  const locations = [
    {
      name: "Life Line Hospital",
      address: "Johar Town, Lahore",
      timings: "Mon-Fri: 2:00 PM - 7:30 PM",
      color: "border-emerald-500"
    },
    {
      name: "Dr. Ghulam Abbas Gill Clinic",
      address: "Main Location",
      timings: "Sat-Sun: 12:30 PM - 7:30 PM",
      color: "border-blue-500"
    },
    {
      name: "Online Consultation",
      address: "Video Call",
      timings: "Mon-Thu: 9:30 PM - 10:30 PM",
      color: "border-purple-500"
    }
  ];

  return (
    <section id="contact" className="w-full py-16 px-4 sm:py-20 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-16">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-semibold mb-4">
            <Phone size={16} />
            <span>Get In Touch</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Contact Us
          </h2>
          <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
            Have questions? We're here to help. Reach out to us anytime
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 sm:gap-12">
          {/* Left: Contact Info */}
          <div className="space-y-6 sm:space-y-8">
            {/* Contact Cards */}
            <div className="space-y-4">
              {contactInfo.map((item, index) => (
                <a
                  key={index}
                  href={item.link}
                  className="flex items-center gap-3 sm:gap-4 bg-white p-4 sm:p-6 rounded-2xl shadow-lg hover:shadow-xl border-2 border-gray-100 hover:border-emerald-500 transition-all group break-words"
                >
                  <div className={`flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br ${item.color} rounded-xl text-white group-hover:scale-110 transition-transform`}>
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-600 mb-1">{item.title}</p>
                    <p className="text-base sm:text-lg font-bold text-gray-900 break-words leading-snug">{item.info}</p>
                  </div>
                </a>
              ))}
            </div>

            {/* Practice Locations */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border-2 border-gray-100">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-3 rounded-xl">
                  <Clock className="text-white" size={24} />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Practice Locations</h3>
              </div>

              <div className="space-y-4">
                {locations.map((location, index) => (
                  <div 
                    key={index}
                    className={`p-4 rounded-xl border-l-4 ${location.color} bg-gray-50`}
                  >
                    <h4 className="font-bold text-gray-900 mb-1">{location.name}</h4>
                    <p className="text-sm text-gray-600 mb-2">{location.address}</p>
                    <p className="text-sm font-semibold text-emerald-600">{location.timings}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Map Placeholder */}
            <div className="bg-gray-200 rounded-2xl overflow-hidden h-64 relative">
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-emerald-500/20 to-teal-600/20">
                <div className="text-center">
                  <MapPin className="text-emerald-600 mx-auto mb-2" size={40} />
                  <p className="text-gray-700 font-semibold">Map View</p>
                  <p className="text-sm text-gray-600">Interactive map coming soon</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="bg-white rounded-2xl shadow-xl p-5 sm:p-8 border-2 border-gray-100">
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Send us a Message</h3>
              <p className="text-gray-600">Fill out the form below and we'll get back to you shortly</p>
            </div>

            {submitted && (
              <div className="mb-6 bg-emerald-50 border-2 border-emerald-500 rounded-lg p-4 flex items-center gap-3 animate-fade-in">
                <CheckCircle className="text-emerald-600" size={24} />
                <p className="text-emerald-700 font-semibold">Message sent successfully!</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter your name"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-emerald-500 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="your.email@example.com"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-emerald-500 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="+92 300 0000000"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-emerald-500 focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Your Message *
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows="5"
                  placeholder="Tell us how we can help you..."
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-emerald-500 focus:outline-none transition-colors resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white py-4 rounded-lg font-semibold text-lg hover:shadow-lg hover:scale-105 transition-all"
              >
                <Send size={20} />
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </section>
  );
};

export default Contact;