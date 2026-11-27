import { useState, useEffect } from "react";
import { TbXboxX } from "react-icons/tb";
import { supabase } from "../Supabase_client";
import { FaCalendarAlt, FaCheckCircle, FaExclamationCircle } from "react-icons/fa";

const LeaveModal = ({ isOpen, onClose, doctorId }) => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Reset states when modal closes
  useEffect(() => {
    if (!isOpen) {
      setStartDate("");
      setEndDate("");
      setSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const options = { day: "numeric", month: "short", year: "numeric" };
    const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
    const formattedDate = date.toLocaleDateString("en-US", options);
    return `${dayName}, ${formattedDate}`;
  };

  const calculateLeaveDays = () => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const leaveDays = calculateLeaveDays();
  const leaveMessage =
    startDate && endDate
      ? `${formatDate(startDate)} → ${formatDate(endDate)}`
      : "";

  const isValid = startDate && endDate && new Date(startDate) <= new Date(endDate);

  const handleApplyLeave = async () => {
    if (!isValid) return;

    setLoading(true);
    const { data, error } = await supabase
      .from("doctorleave")
      .insert([
        {
          doctor_id: doctorId,
          start_date: startDate,
          end_date: endDate,
        },
      ]);

    setLoading(false);

    if (error) {
      alert("Error applying leave: " + error.message);
    } else {
      setSuccess(true);
      setTimeout(() => {
        onClose();
        setStartDate("");
        setEndDate("");
        setSuccess(false);
      }, 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-lg p-4 transition-all duration-300">
      {/* Modal Container - Centered with max height */}
      <div className="relative w-full max-w-2xl max-h-[90vh] bg-gradient-to-br from-white via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-indigo-900 rounded-3xl shadow-2xl overflow-hidden animate-fadeIn">
        
        {/* Close Button - Top Right */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-full hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-500 transition-all duration-200 shadow-lg"
        >
          <TbXboxX size={24} />
        </button>

        {/* Success State */}
        {success ? (
          <div className="p-8 sm:p-12 flex flex-col items-center justify-center min-h-[400px] text-center">
            <div className="mb-6 p-4 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full shadow-xl">
              <FaCheckCircle className="text-6xl text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
              Leave Applied Successfully!
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6 max-w-md">
              Your leave has been submitted for review. You'll be notified once it's approved.
            </p>
            <div className="p-4 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-xl">
              <p className="text-gray-700 dark:text-gray-200 font-medium">
                {leaveMessage}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {leaveDays} day{leaveDays !== 1 ? 's' : ''} of leave
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="p-6 sm:p-8 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                  <FaCalendarAlt className="text-2xl" />
                </div>
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold">Apply for Leave</h2>
                  <p className="text-indigo-100 opacity-90 mt-1">Select your leave dates</p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 sm:p-8 overflow-y-auto max-h-[calc(90vh-200px)]">
              {/* Date Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-gray-700 dark:text-gray-300 font-semibold">
                    <div className="w-2 h-2 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"></div>
                    Start Date
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full p-4 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:focus:border-indigo-400 transition-all text-lg"
                    />
                    {startDate && (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-indigo-500">
                        ✓
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 text-gray-700 dark:text-gray-300 font-semibold">
                    <div className="w-2 h-2 rounded-full bg-gradient-to-r from-pink-500 to-rose-500"></div>
                    End Date
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      min={startDate || new Date().toISOString().split('T')[0]}
                      className="w-full p-4 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 dark:focus:border-indigo-400 transition-all text-lg"
                    />
                    {endDate && (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-indigo-500">
                        ✓
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Leave Summary */}
              {startDate && endDate && (
                <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl border border-blue-100 dark:border-blue-800/30">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h4 className="font-semibold text-gray-800 dark:text-white mb-1">Leave Summary</h4>
                      <p className="text-gray-600 dark:text-gray-300 text-sm">
                        {leaveMessage}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                          {leaveDays}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          day{leaveDays !== 1 ? 's' : ''}
                        </div>
                      </div>
                      <div className="h-10 w-px bg-gray-300 dark:bg-gray-700"></div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-gray-700 dark:text-gray-300">
                          {(leaveDays * 8).toFixed(1)}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          work hours
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Validation Message */}
              {startDate && endDate && new Date(startDate) > new Date(endDate) && (
                <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-rose-50 dark:from-red-900/20 dark:to-rose-900/20 rounded-xl border border-red-200 dark:border-red-800/30 flex items-center gap-3">
                  <FaExclamationCircle className="text-red-500 text-xl flex-shrink-0" />
                  <p className="text-red-600 dark:text-red-400 text-sm">
                    End date must be after start date
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button
                  onClick={onClose}
                  className="flex-1 py-4 px-6 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:from-gray-200 hover:to-gray-300 dark:hover:from-gray-700 dark:hover:to-gray-800 transition-all duration-200 shadow-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={handleApplyLeave}
                  disabled={!isValid || loading}
                  className={`flex-1 py-4 px-6 font-bold rounded-xl text-white text-lg transition-all duration-200 shadow-lg ${
                    isValid
                      ? "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-pink-500 hover:via-purple-500 hover:to-indigo-500 cursor-pointer hover:shadow-xl transform hover:-translate-y-0.5"
                      : "bg-gradient-to-r from-gray-300 to-gray-400 cursor-not-allowed"
                  }`}
                >
                  {loading ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </div>
                  ) : (
                    "Apply Leave"
                  )}
                </button>
              </div>

              {/* Help Text */}
              <div className="mt-6 text-center">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Your leave request will be sent for approval. You'll be notified via email.
                </p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Add custom animation */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default LeaveModal;