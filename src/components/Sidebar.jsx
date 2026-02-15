import { MessageCircle, History, User, Menu, X, BarChart } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    {
      name: "Chatbot",
      icon: MessageCircle,
      path: "/dashboard/chatbot",
      color: "text-blue-600"
    },
    {
      name: "Chat History",
      icon: History,
      path: "/dashboard/history",
      color: "text-teal-600"
    },
    {
      name: "Analytics",
      icon: BarChart,
      path: "/dashboard/analytics",
      color: "text-orange-600"
    },
    {
      name: "Profile",
      icon: User,
      path: "/dashboard/profile",
      color: "text-purple-600"
    }
  ];

  const isActive = (path) => location.pathname === path;

  const handleNavigation = (path) => {
    navigate(path);
    setIsOpen(false);
  };

  

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed bottom-6 right-6 z-40 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 transition"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex lg:w-64 bg-gradient-to-b from-slate-900 to-slate-800 dark:from-slate-900 dark:to-slate-800 shadow-lg h-screen flex-col sticky top-0 transition-colors duration-300">
        <div className="p-6 border-b border-slate-700 dark:border-slate-800">
          <h2 className="text-white font-semibold text-base">Menu</h2>
        </div>

        

        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                onClick={() => handleNavigation(item.path)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  active
                    ? "bg-gradient-to-r from-blue-600 to-teal-500 text-white shadow-md dark:from-blue-700 dark:to-teal-600"
                    : "text-gray-300 hover:bg-slate-700 dark:hover:bg-slate-700 hover:text-white transition-colors"
                }`}
              >
                <Icon size={20} className="opacity-90" />
                <span className="font-medium">{item.name}</span>
              </button>
            );
          })}
        </nav>

        {/* Footer info */}
        <div className="p-4 border-t border-slate-700 dark:border-slate-800">
          <p className="text-gray-400 dark:text-slate-500 text-sm text-center">
            MedCare AI v1.0
          </p>
        </div>
      </aside>

      {/* Mobile Sidebar - Overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 z-40 lg:hidden">
          <aside className="absolute left-0 top-16 w-64 bg-gradient-to-b from-slate-900 to-slate-800 dark:from-slate-900 dark:to-slate-800 shadow-lg h-screen flex flex-col transition-colors duration-300">
            <nav className="flex-1 p-4 space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);
                return (
                  <button
                    key={item.path}
                    onClick={() => handleNavigation(item.path)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                      active
                        ? "bg-gradient-to-r from-blue-600 to-teal-500 text-white shadow-md dark:from-blue-700 dark:to-teal-600"
                        : "text-gray-300 hover:bg-slate-700 dark:hover:bg-slate-700 hover:text-white transition-colors"
                    }`}
                  >
                    <Icon size={20} className="opacity-90" />
                    <span className="font-medium">{item.name}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}
    </>
  );
}
