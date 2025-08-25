import React from "react";
import logo from "../assets/logo.png";
import profileImg from "../assets/profile.png";

const Navbar = () => {
  return (
    <nav className="bg-white shadow-sm px-6 py-4">
      <div className="flex justify-between items-center">
        {/* Logo Section */}
        <div className="flex items-center space-x-2">
          <img
            src={logo}
            alt="Logo"
            className="pl-5 w-16 h-auto object-contain"
          />
        </div>

        {/* User Profile Section */}
        <div className="flex items-center space-x-3">
            <img
            src={profileImg}
            alt="Profile"
            className="w-10 h-10 rounded-full object-cover"
          />
          <div className="flex flex-col items-end">
            <span className="text-gray-400 text-sm">Hello</span>
            <span className="text-gray-800 font-semibold text-base">
              Thomas Shelby
            </span>
          </div>
        
          <span className="text-gray-500">▼</span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
