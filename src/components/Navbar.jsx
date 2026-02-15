import { LogOut, Moon, Sun } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useContext } from "react";
import { useAuth } from "../hooks/useAuth";
import { ThemeContext } from "../context/ThemeContext";

export default function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useContext(ThemeContext);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-gradient-to-r from-sky-600 to-slate-700 dark:from-slate-800 dark:to-slate-900 shadow-sm transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-md">
              <span className="text-blue-600 font-bold text-lg">🏥</span>
            </div>
            <h1 className="text-white font-semibold text-lg hidden sm:block">
              MedCare AI
            </h1>
          </div>

          {/* Right side - User info, theme toggle, and logout */}
          <div className="flex items-center space-x-4">
            {user && (
              <>
                <div className="hidden sm:block text-right">
                  <p className="text-white font-medium text-sm">{user.name}</p>
                  <p className="text-blue-100 dark:text-slate-300 text-xs">{user.email}</p>
                </div>
                
                {/* Theme Toggle */}
                <button
                  onClick={toggleTheme}
                  className="flex items-center justify-center w-10 h-10 bg-white bg-opacity-10 hover:bg-opacity-20 text-white rounded-lg transition-all duration-200"
                  title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                >
                  {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
                </button>

                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 bg-white bg-opacity-10 hover:bg-opacity-20 text-white px-3 py-2 rounded-md transition-all duration-200"
                >
                  <LogOut size={18} />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
