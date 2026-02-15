import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, LogIn, AlertCircle, CheckCircle } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export default function Login() {
  const navigate = useNavigate();
  const { login, emailExists } = useAuth();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});

  // Real-time validation
  const validateForm = () => {
    const errors = {};

    if (!email.trim()) {
      errors.email = "Email is required";
    }

    if (!password.trim()) {
      errors.password = "Password is required";
    } else if (password.length < 6) {
      errors.password = "Password should be at least 6 characters";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleLogin = async (e) => {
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

    const result = login(email.trim(), password);

    if (result.success) {
      setSuccess(`Welcome back, ${result.user.name}! 🎉`);
      // Show success briefly then redirect
      setTimeout(() => {
        navigate("/dashboard/chatbot");
      }, 1500);
    } else {
      // Give clearer feedback: whether email exists or password is wrong
      try {
        if (emailExists && emailExists(email.trim())) {
          setError("Incorrect password. Please try again.");
        } else {
          setError("No account found for this email. Please sign up.");
        }
      } catch (ex) {
        setError(result.message);
      }
    }

    setLoading(false);
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (validationErrors.email) {
      setValidationErrors(prev => ({ ...prev, email: "" }));
    }
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (validationErrors.password) {
      setValidationErrors(prev => ({ ...prev, password: "" }));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-teal-500 to-green-500 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Card container */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden transition-colors">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-teal-500 p-8 text-center">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <span className="text-3xl">🏥</span>
            </div>
            <h1 className="text-white font-bold text-3xl">MedCare AI</h1>
            <p className="text-blue-100 mt-2">AI Health Assistant</p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="p-8 space-y-6">
            {/* Success message */}
            {success && (
              <div className="bg-green-50 dark:bg-green-900 border-2 border-green-300 dark:border-green-700 text-green-700 dark:text-green-100 px-4 py-3 rounded-lg flex items-center space-x-2 animate-pulse">
                <CheckCircle size={20} className="flex-shrink-0" />
                <span className="font-semibold">{success}</span>
              </div>
            )}

            {/* Error message */}
            {error && (
              <div className="bg-red-50 dark:bg-red-900 border-2 border-red-300 dark:border-red-700 text-red-700 dark:text-red-100 px-4 py-3 rounded-lg flex items-start space-x-2">
                <AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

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
                  onChange={handleEmailChange}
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
                  onChange={handlePasswordChange}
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
                Minimum 6 characters required
              </p>
            </div>

            {/* Login button */}
            <button
              type="submit"
              disabled={loading || !email || !password}
              className="w-full bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-3 rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <LogIn size={20} />
              {loading ? "Logging in..." : "Login"}
            </button>

            {/* Forgot password link */}
            <div className="text-center">
              <a href="#" className="text-blue-600 dark:text-blue-400 text-sm hover:underline">
                Forgot password?
              </a>
            </div>
          </form>

          {/* Signup link */}
          <div className="px-8 py-6 bg-gray-50 dark:bg-gray-700 text-center border-t-2 border-gray-200 dark:border-gray-600 transition-colors">
            <p className="text-gray-700 dark:text-gray-300">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="text-blue-600 dark:text-blue-400 font-bold hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
              >
                Sign Up
              </Link>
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
