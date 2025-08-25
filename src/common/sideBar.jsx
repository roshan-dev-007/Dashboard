import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ChevronRightIcon,
  HistoryIcon,
  HomeIcon,
  QrCodeIcon,
  UserIcon,
  XIcon,
  MenuIcon,
  SettingsIcon,
  HelpCircleIcon,
  LogOutIcon,
} from "lucide-react";
import footerImage from "../assets/sidebarlogo.png"; 

const Sidebar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navigationItems = [
    { id: "home", label: "Home", icon: HomeIcon, path: "/", hasDropdown: false },
    { id: "qr", label: "QR", icon: QrCodeIcon, path: "/qr", hasDropdown: false },
    { id: "history", label: "History", icon: HistoryIcon, path: "/history", hasDropdown: true },
    { id: "profile", label: "Profile", icon: UserIcon, path: "/profile", hasDropdown: false },
  ];

  const footerItems = [
    { id: "settings", label: "Settings", icon: SettingsIcon },
    { id: "help", label: "Help & Support", icon: HelpCircleIcon },
    { id: "logout", label: "Logout", icon: LogOutIcon },
  ];

  const handleItemClick = () => {
    if (window.innerWidth < 768) {
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <>
      <div className="md:hidden fixed top-4 left-4 z-50">
        <button
          className="p-2 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          onClick={() => setIsMobileMenuOpen(true)}
        >
          <MenuIcon className="w-5 h-5" />
        </button>
      </div>

      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        ></div>
      )}
      <nav
        className={`
          w-64 bg-gradient-to-b from-[#42794a] to-[#35633c] rounded-2xl 
          border border-[#4a8a53] shadow-xl flex flex-col overflow-hidden
          fixed left-0 top-0 z-50 h-[600px] transition-transform duration-300
          md:relative md:translate-x-0 m-5
          ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
        `}
      >
        {/* Close button for mobile */}
        <div className="md:hidden absolute top-4 right-4">
          <button
            className="p-1 rounded-full text-white hover:bg-white/10 transition-colors"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col gap-2 p-4 flex-1 mt-2">
          {navigationItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.id}
                to={item.path}
                className={`
                  w-full flex items-center justify-between gap-2 px-4 py-3 rounded-xl 
                  transition-all duration-200 ease-in-out
                  ${isActive
                    ? "bg-white text-[#42794a] shadow-lg"
                    : "bg-transparent text-[#94ca9c] hover:bg-white/10"}
                `}
                onClick={handleItemClick}
              >
                <div className="flex items-center gap-3">
                  <IconComponent className="w-5 h-5" />
                  <span className="font-medium text-sm tracking-wide">{item.label}</span>
                </div>
                {item.hasDropdown && <ChevronRightIcon className="w-4 h-4" />}
              </Link>
            );
          })}
        </div>

        <footer className="p-4 bg-white mt-auto flex justify-center">
          <img
            src={footerImage}
            alt="Footer Logo"
            className="w-20 h-auto object-contain"
          />
        </footer>
      </nav>
    </>
  );
};

export default Sidebar;
