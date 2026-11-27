import React from "react";
import { Facebook, Twitter, Instagram, Mail, Phone, MapPin, Heart, Stethoscope } from "lucide-react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { name: "Home", href: "#home" },
    { name: "About", href: "#about" },
    { name: "Expertise", href: "#expertise" },
    { name: "Education", href: "#education" },
    { name: "FAQ", href: "#faq" },
    { name: "Contact", href: "#contact" }
  ];

  const services = [
    "Gastroenterology",
    "Hepatology",
    "Endoscopy",
    "Colonoscopy",
    "Biliary Treatment",
    "Digestive Care"
  ];

  const contactInfo = [
    { icon: <Phone size={18} />, text: "+92 333 7223326", href: "tel:+923337223326" },
    { icon: <Mail size={18} />, text: "dr.ghulamabbas@example.com", href: "mailto:dr.ghulamabbas@example.com" },
    { icon: <MapPin size={18} />, text: "Life Line Hospital, Lahore", href: "#" }
  ];

  const socialLinks = [
    { icon: <Facebook size={20} />, href: "#", label: "Facebook" },
    { icon: <Twitter size={20} />, href: "#", label: "Twitter" },
    { icon: <Instagram size={20} />, href: "#", label: "Instagram" }
  ];

  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-gray-300">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12">
          {/* About Section */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-[16px] bg-[#00875a] flex items-center justify-center text-white shadow-[0_0_20px_rgba(16,185,129,0.45)]">
                  <Stethoscope className="text-white" size={24} strokeWidth={2.4} />
                </div>
                <div>
                  <h3 className="text-xl font-black text-white tracking-tight">Dr. Ghulam Abbas Gill</h3>
                  <p className="text-[10px] font-bold text-emerald-400 tracking-wider uppercase">
                    FCPS Gastroenterology &amp; Endoscopy
                  </p>
                </div>
              </div>
              <p className="text-gray-400 leading-relaxed">
                Expert Gastroenterologist providing comprehensive digestive health care with 15+ years of experience.
              </p>
            </div>
            
            {/* Social Links */}
            <div className="flex gap-3">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  aria-label={social.label}
                  className="group flex items-center justify-center w-10 h-10 bg-gray-800 rounded-lg border border-gray-700 hover:bg-gradient-to-br hover:from-emerald-500 hover:to-teal-600 hover:border-transparent transition-all"
                >
                  <span className="text-gray-400 group-hover:text-white transition-colors">
                    {social.icon}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-bold text-white mb-6">Quick Links</h4>
            <ul className="space-y-3">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-gray-400 hover:text-emerald-400 transition-colors flex items-center gap-2 group"
                  >
                    <span className="w-0 h-0.5 bg-emerald-400 group-hover:w-4 transition-all"></span>
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-lg font-bold text-white mb-6">Our Services</h4>
            <ul className="space-y-3">
              {services.map((service, index) => (
                <li key={index}>
                  <a
                    href="#expertise"
                    className="text-gray-400 hover:text-emerald-400 transition-colors flex items-center gap-2 group"
                  >
                    <span className="w-0 h-0.5 bg-emerald-400 group-hover:w-4 transition-all"></span>
                    {service}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-bold text-white mb-6">Contact Info</h4>
            <ul className="space-y-4">
              {contactInfo.map((info, index) => (
                <li key={index}>
                  <a
                    href={info.href}
                    className="flex items-start gap-3 text-gray-400 hover:text-emerald-400 transition-colors group"
                  >
                    <span className="mt-1 text-emerald-500 group-hover:scale-110 transition-transform">
                      {info.icon}
                    </span>
                    <span className="text-sm leading-relaxed">{info.text}</span>
                  </a>
                </li>
              ))}
            </ul>

            {/* Working Hours */}
            <div className="mt-6 bg-gray-800 rounded-lg p-4 border border-gray-700">
              <h5 className="text-white font-semibold mb-2 flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                Working Hours
              </h5>
              <p className="text-sm text-gray-400">Mon - Fri: 2:00 PM - 7:30 PM</p>
              <p className="text-sm text-gray-400">Sat - Sun: 12:30 PM - 7:30 PM</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-400">
            <p>
              © {currentYear} Dr. Ghulam Abbas Gill. All rights reserved.
            </p>
            <div className="flex items-center gap-2">
              <span>Developed with</span>
              <Heart className="text-red-500 fill-red-500" size={16} />
              <span>by</span>
              <a href="#" className="text-emerald-400 hover:text-emerald-300 font-semibold">
                Umar
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;