import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, User as UserIcon, UserPlus, AlertCircle, CheckCircle } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export default function Signup() {
  const navigate = useNavigate();
  const { signup, login } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  // Real-time validation
  const validateForm = () => {
    const errors = {};

    if (!name.trim()) {
      errors.name = "Full name is required";
    } else if (name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters";
    }

    if (!email.trim()) {
      errors.email = "Email is required";
    }

    if (!password.trim()) {
      errors.password = "Password is required";
    } else if (password.length < 6) {
      errors.password = "Password must be at least 6 characters";
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      errors.password = "Password should contain uppercase, lowercase, and numbers";
    }

    if (confirmPassword !== password) {
      errors.confirmPassword = "Passwords do not match";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validate form
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Attempt signup
    const signupResult = signup(email, name, password);
    
    if (!signupResult.success) {
      setError(signupResult.message);
      setLoading(false);
      return;
    }

    setSuccess("Account created! Logging you in...");

    // Auto-login after successful signup
    await new Promise((resolve) => setTimeout(resolve, 800));
    const loginResult = login(email, password);
    
    if (loginResult.success) {
      setSuccess("Welcome! 🎉 Redirecting...");
      setTimeout(() => {
        navigate("/dashboard/chatbot");
      }, 1000);
    } else {
      setError("Account created but login failed. Please login manually.");
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    }
  };

  const handleFieldChange = (fieldName, setter) => {
    return (e) => {
      setter(e.target.value);
      if (validationErrors[fieldName]) {
        setValidationErrors(prev => ({ ...prev, [fieldName]: "" }));
      }
    };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-500 to-teal-500 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Card container */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden transition-colors">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-8 text-center">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <span className="text-3xl">🏥</span>
            </div>
            <h1 className="text-white font-bold text-3xl">MedCare AI</h1>
            <p className="text-purple-100 mt-2">Create Your Account</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSignup} className="p-8 space-y-5">
            {/* Success message */}
            {success && (
              <div className="bg-green-50 dark:bg-green-900 border-2 border-green-300 dark:border-green-700 text-green-700 dark:text-green-100 px-4 py-3 rounded-lg flex items-center space-x-2 animate-pulse">
                <CheckCircle size={20} className="flex-shrink-0" />
                <span className="font-semibold text-sm">{success}</span>
              </div>
            )}

            {/* Error message */}
            {error && (
              <div className="bg-red-50 dark:bg-red-900 border-2 border-red-300 dark:border-red-700 text-red-700 dark:text-red-100 px-4 py-3 rounded-lg flex items-start space-x-2">
                <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
                <span className="text-sm">{error}</span>
              </div>
            )}

            {/* Name input */}
            <div>
              <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
                Full Name
              </label>
              <div className="relative">
                <UserIcon
                  className="absolute left-3 top-3 text-gray-400"
                  size={20}
                />
                <input
                  type="text"
                  value={name}
                  onChange={handleFieldChange("name", setName)}
                  placeholder="John Doe"
                  className={`w-full pl-10 pr-4 py-3 border-2 rounded-lg focus:outline-none transition-colors dark:bg-gray-700 dark:text-white ${
                    validationErrors.name
                      ? "border-red-400 focus:border-red-500 dark:border-red-600"
                      : "border-gray-200 focus:border-blue-500 dark:border-gray-600 dark:focus:border-blue-400"
                  }`}
                />
              </div>
              {validationErrors.name && (
                <p className="text-red-500 dark:text-red-400 text-sm mt-1">✗ {validationErrors.name}</p>
              )}
            </div>

            {/* Email input */}
            <div>
              <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  className="absolute left-3 top-3 text-gray-400"
                  size={20}
                />
                <input
                  type="email"
                  value={email}
                  onChange={handleFieldChange("email", setEmail)}
                  placeholder="you@example.com"
                  className={`w-full pl-10 pr-4 py-3 border-2 rounded-lg focus:outline-none transition-colors dark:bg-gray-700 dark:text-white ${
                    validationErrors.email
                      ? "border-red-400 focus:border-red-500 dark:border-red-600"
                      : "border-gray-200 focus:border-blue-500 dark:border-gray-600 dark:focus:border-blue-400"
                  }`}
                />
              </div>
              {validationErrors.email && (
                <p className="text-red-500 dark:text-red-400 text-sm mt-1">✗ {validationErrors.email}</p>
              )}
            </div>

            {/* Password input */}
            <div>
              <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
                Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-3 text-gray-400"
                  size={20}
                />
                <input
                  type="password"
                  value={password}
                  onChange={handleFieldChange("password", setPassword)}
                  placeholder="••••••••"
                  className={`w-full pl-10 pr-4 py-3 border-2 rounded-lg focus:outline-none transition-colors dark:bg-gray-700 dark:text-white ${
                    validationErrors.password
                      ? "border-red-400 focus:border-red-500 dark:border-red-600"
                      : "border-gray-200 focus:border-blue-500 dark:border-gray-600 dark:focus:border-blue-400"
                  }`}
                />
              </div>
              {validationErrors.password && (
                <p className="text-red-500 dark:text-red-400 text-sm mt-1">✗ {validationErrors.password}</p>
              )}
              <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">
                At least 6 characters (mix of uppercase, lowercase, numbers)
              </p>
            </div>

            {/* Confirm password input */}
            <div>
              <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-3 text-gray-400"
                  size={20}
                />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={handleFieldChange("confirmPassword", setConfirmPassword)}
                  placeholder="••••••••"
                  className={`w-full pl-10 pr-4 py-3 border-2 rounded-lg focus:outline-none transition-colors dark:bg-gray-700 dark:text-white ${
                    validationErrors.confirmPassword && confirmPassword
                      ? "border-red-400 focus:border-red-500 dark:border-red-600"
                      : "border-gray-200 focus:border-blue-500 dark:border-gray-600 dark:focus:border-blue-400"
                  }`}
                />
              </div>
              {validationErrors.confirmPassword && (
                <p className="text-red-500 dark:text-red-400 text-sm mt-1">✗ {validationErrors.confirmPassword}</p>
              )}
            </div>

            {/* Signup button */}
            <button
              type="submit"
              disabled={loading || !name || !email || !password || !confirmPassword}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-3 rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <UserPlus size={20} />
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          {/* Login link */}
          <div className="px-8 py-6 bg-gray-50 dark:bg-gray-700 text-center border-t-2 border-gray-200 dark:border-gray-600 transition-colors">
            <p className="text-gray-600 dark:text-gray-300 text-sm mb-3">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-blue-600 dark:text-blue-400 font-bold hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
              >
                Login
              </Link>
            </p>
            <p className="text-gray-500 dark:text-gray-400 text-xs">
              By signing up, you agree to our Terms of Service
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-white text-sm mt-6">
          Professional AI Healthcare Assistant
        </p>
      </div>
    </div>
  );
}
