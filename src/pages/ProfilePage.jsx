import { useState, useEffect } from "react";
import { User, Mail, Calendar, Phone, MapPin, Heart, FileText, CheckCircle, AlertCircle } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../hooks/useAuth";

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();

  // Form state
  const [formData, setFormData] = useState({
    bloodType: "",
    age: "",
    height: "",
    weight: "",
    phone: "",
    address: "",
    allergies: ""
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // "success" or "error"
  const [isLoading, setIsLoading] = useState(false);

  // Load saved profile data on component mount
  useEffect(() => {
    if (user) {
      try {
        const savedProfile = JSON.parse(localStorage.getItem(`profile-${user.email}`) || "{}");
        setFormData(prev => ({
          ...prev,
          ...savedProfile
        }));
      } catch (error) {
        console.error("Error loading profile:", error);
      }
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setMessage(""); // Clear message when user starts typing
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    
    if (!user) {
      setMessageType("error");
      setMessage("User not authenticated");
      return;
    }

    // Validate at least some fields are filled
    if (!formData.age && !formData.bloodType && !formData.phone && !formData.allergies) {
      setMessageType("error");
      setMessage("Please fill in at least one field");
      return;
    }

    // Validate age if provided
    if (formData.age && (parseInt(formData.age) < 1 || parseInt(formData.age) > 150)) {
      setMessageType("error");
      setMessage("Please enter a valid age (1-150)");
      return;
    }

    // Validate height if provided
    if (formData.height && (parseInt(formData.height) < 50 || parseInt(formData.height) > 250)) {
      setMessageType("error");
      setMessage("Please enter a valid height (50-250 cm)");
      return;
    }

    // Validate weight if provided
    if (formData.weight && (parseInt(formData.weight) < 20 || parseInt(formData.weight) > 500)) {
      setMessageType("error");
      setMessage("Please enter a valid weight (20-500 kg)");
      return;
    }

    setIsLoading(true);
    setMessage("");

    try {
      // Save profile to localStorage
      localStorage.setItem(`profile-${user.email}`, JSON.stringify(formData));

      // Also update the user in auth context (optional)
      updateProfile({
        profile: formData
      });

      setMessageType("success");
      setMessage("✅ Profile saved successfully!");

      // Clear message after 3 seconds
      setTimeout(() => {
        setMessage("");
      }, 3000);
    } catch (error) {
      console.error("Error saving profile:", error);
      setMessageType("error");
      setMessage("Failed to save profile. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-gray-600">Please log in to view your profile</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">
            Patient Profile
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Manage your health information and preferences
          </p>
        </div>

        {/* User Info Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden mb-8">
          {/* Header with avatar */}
          <div className="bg-gradient-to-r from-blue-600 to-teal-500 p-8">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-lg">
                <span className="text-5xl">👤</span>
              </div>
              <div className="text-white">
                <h2 className="text-3xl font-bold">{user?.name || "User"}</h2>
                <p className="text-blue-100 mt-1">{user?.email}</p>
              </div>
            </div>
          </div>

          {/* Profile details */}
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Email */}
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center flex-shrink-0">
                <Mail className="text-blue-600 dark:text-blue-400" size={24} />
              </div>
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm font-semibold">Email</p>
                <p className="text-gray-900 dark:text-white font-bold">{user?.email}</p>
              </div>
            </div>

            {/* Account Created */}
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900 rounded-lg flex items-center justify-center flex-shrink-0">
                <Calendar className="text-teal-600 dark:text-teal-400" size={24} />
              </div>
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm font-semibold">Member Since</p>
                <p className="text-gray-900 dark:text-white font-bold">
                  {new Date().toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Status Messages */}
        {message && (
          <div className={`mb-8 px-4 py-3 rounded-lg flex items-start gap-3 ${
            messageType === "success" 
              ? "bg-green-50 dark:bg-green-900 border-2 border-green-300 dark:border-green-700 text-green-700 dark:text-green-100" 
              : "bg-red-50 dark:bg-red-900 border-2 border-red-300 dark:border-red-700 text-red-700 dark:text-red-100"
          }`}>
            {messageType === "success" ? (
              <CheckCircle size={20} className="flex-shrink-0 mt-0.5" />
            ) : (
              <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
            )}
            <span className="text-sm font-semibold">{message}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSaveProfile}>
          {/* Health Information Section */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden mb-8">
            <div className="bg-gradient-to-r from-purple-600 to-pink-500 p-6">
              <div className="flex items-center gap-3">
                <Heart className="text-white" size={28} />
                <h3 className="text-white text-2xl font-bold">Health Information</h3>
              </div>
            </div>

            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Blood Type */}
              <div className="border-2 border-gray-200 dark:border-gray-600 rounded-lg p-6 dark:bg-gray-700">
                <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-2">
                  Blood Type
                </label>
                <input
                  type="text"
                  name="bloodType"
                  value={formData.bloodType}
                  onChange={handleInputChange}
                  placeholder="e.g., O+"
                  className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-500 rounded-lg focus:outline-none focus:border-blue-500 dark:bg-gray-600 dark:text-white"
                />
              </div>

              {/* Age */}
              <div className="border-2 border-gray-200 dark:border-gray-600 rounded-lg p-6 dark:bg-gray-700">
                <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-2">Age</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleInputChange}
                  placeholder="Enter your age"
                  min="1"
                  max="150"
                  className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-500 rounded-lg focus:outline-none focus:border-blue-500 dark:bg-gray-600 dark:text-white"
                />
              </div>

              {/* Height */}
              <div className="border-2 border-gray-200 dark:border-gray-600 rounded-lg p-6 dark:bg-gray-700">
                <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-2">
                  Height (cm)
                </label>
                <input
                  type="number"
                  name="height"
                  value={formData.height}
                  onChange={handleInputChange}
                  placeholder="e.g., 170"
                  min="50"
                  max="250"
                  className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-500 rounded-lg focus:outline-none focus:border-blue-500 dark:bg-gray-600 dark:text-white"
                />
              </div>

              {/* Weight */}
              <div className="border-2 border-gray-200 dark:border-gray-600 rounded-lg p-6 dark:bg-gray-700">
                <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-2">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleInputChange}
                  placeholder="e.g., 70"
                  min="20"
                  max="500"
                  className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-500 rounded-lg focus:outline-none focus:border-blue-500 dark:bg-gray-600 dark:text-white"
                />
              </div>

              {/* Phone */}
              <div className="border-2 border-gray-200 dark:border-gray-600 rounded-lg p-6 md:col-span-2 dark:bg-gray-700">
                <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-2 flex items-center gap-2">
                  <Phone size={18} />
                  Phone Number
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-500 rounded-lg focus:outline-none focus:border-blue-500 dark:bg-gray-600 dark:text-white"
                />
              </div>

              {/* Address */}
              <div className="border-2 border-gray-200 dark:border-gray-600 rounded-lg p-6 md:col-span-2 dark:bg-gray-700">
                <label className="block text-gray-600 dark:text-gray-300 font-semibold mb-2 flex items-center gap-2">
                  <MapPin size={18} />
                  Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Your full address"
                  className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-500 rounded-lg focus:outline-none focus:border-blue-500 dark:bg-gray-600 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Medical History Section */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden mb-8">
            <div className="bg-gradient-to-r from-orange-500 to-red-500 p-6">
              <div className="flex items-center gap-3">
                <FileText className="text-white" size={28} />
                <h3 className="text-white text-2xl font-bold">Medical History</h3>
              </div>
            </div>

            <div className="p-8">
              <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
                Allergies & Medical Conditions
              </label>
              <textarea
                name="allergies"
                value={formData.allergies}
                onChange={handleInputChange}
                rows={4}
                placeholder="List any allergies, chronic conditions, or medications you're currently taking..."
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-500 rounded-lg focus:outline-none focus:border-blue-500 resize-none dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-end mb-8">
            <button
              type="button"
              onClick={() => setFormData({
                bloodType: "",
                age: "",
                height: "",
                weight: "",
                phone: "",
                address: "",
                allergies: ""
              })}
              className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-bold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              Clear
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-teal-500 text-white font-bold rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isLoading ? "Saving..." : "Save Profile"}
            </button>
          </div>

          {/* Disclaimer */}
          <div className="bg-yellow-50 dark:bg-yellow-900 border-2 border-yellow-200 dark:border-yellow-700 rounded-lg p-6 mb-8">
            <p className="text-yellow-900 dark:text-yellow-100 font-semibold mb-2">📋 Note</p>
            <p className="text-yellow-800 dark:text-yellow-200 text-sm">
              The information you provide helps us give you more personalized health
              recommendations. Your data is stored locally on your device and is secure. However, always consult a
              healthcare professional for serious medical concerns.
            </p>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
