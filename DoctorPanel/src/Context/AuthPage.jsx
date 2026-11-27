import { useState } from "react";
import { supabase } from "../Supabase_client";
import { FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaSignInAlt, FaUserPlus, FaHospital, FaStethoscope, FaPhone, FaBuilding } from "react-icons/fa";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    specialty: "",
    phone: "",
    hospital: "",
    licenseNumber: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validateForm = () => {
    if (!isLogin) {
      // Signup validation
      if (!formData.name.trim()) {
        toast.error("Please enter your name");
        return false;
      }
      if (!formData.email.trim()) {
        toast.error("Please enter your email");
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        toast.error("Please enter a valid email address");
        return false;
      }
      if (formData.password.length < 6) {
        toast.error("Password must be at least 6 characters");
        return false;
      }
      if (formData.password !== formData.confirmPassword) {
        toast.error("Passwords do not match");
        return false;
      }
      if (!formData.specialty.trim()) {
        toast.error("Please enter your specialty");
        return false;
      }
    } else {
      // Login validation
      if (!formData.email.trim()) {
        toast.error("Please enter your email");
        return false;
      }
      if (!formData.password) {
        toast.error("Please enter your password");
        return false;
      }
    }
    return true;
  };

  const handleSignup = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Step 1: Sign up with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name: formData.name,
            user_type: 'doctor'
          }
        }
      });

      if (authError) throw authError;

      // Step 2: Create doctor profile in doctors table
      if (authData.user) {
        const { error: profileError } = await supabase
          .from('doctors')
          .insert({
            auth_id: authData.user.id,
            name: formData.name,
            email: formData.email,
            specialty: formData.specialty,
            phone: formData.phone || null,
            hospital: formData.hospital || null,
            license_number: formData.licenseNumber || null
          });

        if (profileError) {
          console.error('Profile creation error:', profileError);
          // Don't throw here - user is created, profile can be updated later
        }
      }

      toast.success(
        <div>
          <div className="font-bold">Signup successful!</div>
          <div className="text-sm">Check your email for verification</div>
        </div>,
        { autoClose: 5000 }
      );
      
      // Clear form after successful signup
      setFormData({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        specialty: "",
        phone: "",
        hospital: "",
        licenseNumber: ""
      });
      
      // Switch to login after signup
      setIsLogin(true);
    } catch (error) {
      toast.error(
        <div>
          <div className="font-bold">Signup failed</div>
          <div className="text-sm">{error.message}</div>
        </div>
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password
      });

      if (error) throw error;

      toast.success(
        <div>
          <div className="font-bold">Login successful!</div>
          <div className="text-sm">Redirecting to dashboard...</div>
        </div>
      );
      
      // Redirect to dashboard after 2 seconds
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 2000);
    } catch (error) {
      toast.error(
        <div>
          <div className="font-bold">Login failed</div>
          <div className="text-sm">{error.message}</div>
        </div>
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLogin) {
      handleLogin();
    } else {
      handleSignup();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-indigo-900 p-4">
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
      
      <div className="w-full max-w-6xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl shadow-2xl overflow-hidden border border-white/20 dark:border-gray-700/30">
        <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[650px]">
          {/* Left Side - Brand/Info */}
          <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 p-10 text-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full opacity-10">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="absolute rounded-full border-4 border-white"
                  style={{
                    width: `${100 + i * 40}px`,
                    height: `${100 + i * 40}px`,
                    top: `${i * 20}%`,
                    left: `${i * 15}%`,
                  }}
                />
              ))}
            </div>

            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <FaHospital className="text-3xl" />
                </div>
                <h1 className="text-3xl font-bold">MediCare Pro</h1>
              </div>
              <h2 className="text-4xl font-bold mb-4">
                {isLogin ? "Welcome Back, Doctor!" : "Join Our Medical Network"}
              </h2>
              <p className="text-blue-100 text-lg mb-6">
                {isLogin
                  ? "Access your patient management dashboard, view appointments, and manage your practice."
                  : "Create your professional profile and join thousands of doctors using our platform."}
              </p>
              
              {isLogin ? (
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 mt-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-green-500/20 rounded-lg">
                      <FaStethoscope />
                    </div>
                    <div>
                      <h3 className="font-bold">Quick Stats</h3>
                      <p className="text-sm opacity-90">500+ active doctors • 10,000+ patients</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 mt-6">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                      ✓
                    </div>
                    <span>Create your professional profile</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                      ✓
                    </div>
                    <span>Manage patient appointments</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                      ✓
                    </div>
                    <span>Access medical records securely</span>
                  </div>
                </div>
              )}
            </div>

            <div className="relative z-10">
              <div className="mb-4">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="w-10 h-10 rounded-full bg-gradient-to-r from-pink-400 to-rose-500 border-2 border-white"></div>
                  ))}
                </div>
              </div>
              <p className="text-white/80 text-sm">
                Trusted by medical professionals nationwide
              </p>
            </div>
          </div>

          {/* Right Side - Form */}
          <div className="p-6 sm:p-8 lg:p-10 flex flex-col justify-center overflow-y-auto">
            {/* Mobile Branding */}
            <div className="lg:hidden mb-8">
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="p-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl">
                  <FaHospital className="text-2xl text-white" />
                </div>
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">MediCare Pro</h1>
              </div>
            </div>

            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">
                {isLogin ? "Doctor Sign In" : "Doctor Registration"}
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                {isLogin
                  ? "Enter your credentials to access your dashboard"
                  : "Complete your professional information"}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 max-h-[500px] overflow-y-auto pr-2">
              {!isLogin && (
                <>
                  <div className="group">
                    <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      <FaUser className="text-blue-500" />
                      Full Name *
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all text-gray-800 dark:text-white placeholder-gray-400 text-sm"
                        placeholder="Dr. John Smith"
                        disabled={loading}
                        required
                      />
                      <FaUser className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="group">
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        <FaStethoscope className="text-blue-500" />
                        Specialty *
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          name="specialty"
                          value={formData.specialty}
                          onChange={handleChange}
                          className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all text-gray-800 dark:text-white placeholder-gray-400 text-sm"
                          placeholder="Cardiology, Neurology, etc."
                          disabled={loading}
                          required
                        />
                        <FaStethoscope className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      </div>
                    </div>

                    <div className="group">
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        <FaPhone className="text-blue-500" />
                        Phone Number
                      </label>
                      <div className="relative">
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all text-gray-800 dark:text-white placeholder-gray-400 text-sm"
                          placeholder="+1 (555) 123-4567"
                          disabled={loading}
                        />
                        <FaPhone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="group">
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        <FaBuilding className="text-blue-500" />
                        Hospital/Clinic
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          name="hospital"
                          value={formData.hospital}
                          onChange={handleChange}
                          className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all text-gray-800 dark:text-white placeholder-gray-400 text-sm"
                          placeholder="Medical Center Name"
                          disabled={loading}
                        />
                        <FaBuilding className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      </div>
                    </div>

                    <div className="group">
                      <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        <FaUser className="text-blue-500" />
                        License Number
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          name="licenseNumber"
                          value={formData.licenseNumber}
                          onChange={handleChange}
                          className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all text-gray-800 dark:text-white placeholder-gray-400 text-sm"
                          placeholder="MD-123456"
                          disabled={loading}
                        />
                        <FaUser className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="group">
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  <FaEnvelope className="text-blue-500" />
                  Email Address *
                </label>
                <div className="relative">
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all text-gray-800 dark:text-white placeholder-gray-400 text-sm"
                    placeholder="doctor@example.com"
                    disabled={loading}
                    required
                  />
                  <FaEnvelope className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                </div>
              </div>

              <div className="group">
                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  <FaLock className="text-blue-500" />
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-12 pr-12 py-3 bg-white dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all text-gray-800 dark:text-white placeholder-gray-400 text-sm"
                    placeholder={isLogin ? "Enter your password" : "Create a strong password"}
                    disabled={loading}
                    required
                  />
                  <FaLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    disabled={loading}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
                {!isLogin && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Must be at least 6 characters with letters and numbers
                  </p>
                )}
              </div>

              {!isLogin && (
                <div className="group">
                  <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    <FaLock className="text-blue-500" />
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="w-full pl-12 pr-12 py-3 bg-white dark:bg-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all text-gray-800 dark:text-white placeholder-gray-400 text-sm"
                      placeholder="Confirm your password"
                      disabled={loading}
                      required
                    />
                    <FaLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      disabled={loading}
                    >
                      {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>
              )}

              {isLogin && (
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Remember me</span>
                  </label>
                  <button
                    type="button"
                    className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 hover:from-purple-600 hover:via-indigo-600 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none mt-4"
              >
                <div className="flex items-center justify-center gap-3">
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      {isLogin ? "Signing In..." : "Creating Account..."}
                    </>
                  ) : (
                    <>
                      {isLogin ? <FaSignInAlt /> : <FaUserPlus />}
                      {isLogin ? "Sign In" : "Create Doctor Account"}
                    </>
                  )}
                </div>
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-gray-600 dark:text-gray-400">
                {isLogin ? "New doctor?" : "Already registered?"}{" "}
                <button
                  type="button"
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-semibold transition-colors"
                  disabled={loading}
                >
                  {isLogin ? "Create an account" : "Sign in here"}
                </button>
              </p>
            </div>

            <div className="mt-4 text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                By signing up, you agree to our{" "}
                <a href="#" className="text-blue-500 hover:underline">Terms of Service</a>{" "}
                and{" "}
                <a href="#" className="text-blue-500 hover:underline">Privacy Policy</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;