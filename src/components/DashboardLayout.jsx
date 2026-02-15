import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";

export default function DashboardLayout({ children }) {
  const { isDarkMode } = useContext(ThemeContext);

  return (
    <div className={`flex flex-col h-screen transition-colors duration-300 ${isDarkMode ? "bg-slate-900 text-slate-100" : "bg-gray-50 text-gray-900"}`}>
      {/* Navbar */}
      <Navbar />

      {/* Main content area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar />

        {/* Page content */}
        <main className={`flex-1 overflow-auto transition-colors duration-300 ${isDarkMode ? "dark bg-gray-900" : "bg-gray-50"}`}>
          <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
