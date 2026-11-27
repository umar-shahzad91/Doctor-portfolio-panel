import React from "react";
import { Award, Users, Star, TrendingUp, GraduationCap, Stethoscope } from "lucide-react";

const AboutUs = () => {
  const achievements = [
    { 
      icon: <Award size={28} />, 
      value: "15+", 
      label: "Years Experience",
      color: "from-emerald-500 to-teal-600"
    },
    { 
      icon: <Users size={28} />, 
      value: "10K+", 
      label: "Patients Treated",
      color: "from-blue-500 to-cyan-600"
    },
    { 
      icon: <Star size={28} />, 
      value: "4.9", 
      label: "Patient Rating",
      color: "from-yellow-500 to-orange-500"
    },
    { 
      icon: <TrendingUp size={28} />, 
      value: "98%", 
      label: "Success Rate",
      color: "from-purple-500 to-pink-600"
    },
  ];

  const qualifications = [
    { icon: <GraduationCap size={20} />, text: "MBBS" },
    { icon: <Stethoscope size={20} />, text: "MCPS (Medicine)" },
    { icon: <Award size={20} />, text: "FCPS (Gastroenterology)" },
    { icon: <GraduationCap size={20} />, text: "CHPE (Medical Education)" },
  ];

  return (
    <section id="about" className="w-full py-16 px-4 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 items-center">
          {/* Left: Image */}
          <div className="relative order-2 lg:order-1">
            <div className="relative z-10">
              <div className="absolute -inset-4 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-3xl blur-2xl opacity-20"></div>
              <img
                src="https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=800&h=1000&fit=crop"
                alt="Dr. Ghulam Abbas Gill"
                className="relative rounded-3xl shadow-2xl w-full h-[420px] sm:h-[500px] lg:h-[600px] object-cover"
              />
            </div>

            {/* Floating Card */}
            <div className="absolute bottom-6 left-6 bg-white rounded-2xl shadow-2xl p-6 max-w-xs animate-float">
              <div className="flex items-center gap-4">
                <div className="bg-gradient-to-br from-yellow-400 to-orange-500 p-4 rounded-xl">
                  <Star className="text-white fill-white" size={28} />
                </div>
                <div>
                  <div className="text-3xl font-bold text-gray-900">4.9/5</div>
                  <p className="text-sm text-gray-600 font-medium">Patient Rating</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Content */}
          <div className="space-y-8 order-1 lg:order-2">
            <div>
              <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-semibold mb-4">
                <Stethoscope size={16} />
                <span>About Doctor</span>
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                Dr. Ghulam Abbas Gill
              </h2>
              <div className="space-y-2 mb-6">
                <p className="text-lg sm:text-xl font-semibold text-emerald-600">
                  Gastroenterologist & Interventional Endoscopist
                </p>
                <div className="flex flex-wrap gap-2">
                  {qualifications.map((qual, index) => (
                    <span 
                      key={index}
                      className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium"
                    >
                      {qual.icon}
                      {qual.text}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4 text-gray-600 leading-relaxed">
              <p className="text-lg">
                Dr. Ghulam Abbas Gill is a highly experienced Gastroenterologist and Interventional Endoscopist with over 15 years of dedicated service in digestive health care.
              </p>
              <p>
                With specialized training in advanced endoscopic procedures and a deep commitment to patient care, Dr. Gill has successfully treated over 10,000 patients, earning the trust and respect of the medical community and patients alike.
              </p>
              <p>
                His expertise spans comprehensive digestive system care, liver disease management, therapeutic endoscopy, and minimally invasive procedures. Dr. Gill combines cutting-edge medical technology with a compassionate, patient-centered approach.
              </p>
            </div>

          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </section>
  );
};

export default AboutUs;