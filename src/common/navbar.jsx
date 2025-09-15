import React from "react";
import logo from "../assets/logo.png";
import profileImg from "../assets/profile.png";

const Navbar = () => {
  return (
    <nav className=" shadow-sm px-4 sm:px-6 py-3 sm:py-4 fixed top-0 left-0 right-0 bg-white z-10">
      <div className="max-w-7xl mx-auto flex justify-between items-center ">
        {/* Logo Section */}
        <div className="flex items-center space-x-2">
          <img
            src={logo}
            alt="Logo"
            className="w-12 sm:w-14 md:w-16 h-auto object-contain"
          />
        </div>

        {/* User Profile Section */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          <img
            src={profileImg}
            alt="Profile"
            className="w-8 sm:w-9 md:w-10 h-8 sm:h-9 md:h-10 rounded-full object-cover"
          />
          <div className="flex flex-col items-end">
            <span className="text-gray-400 text-xs sm:text-sm">Hello</span>
            <span className="text-gray-800 font-semibold text-sm sm:text-base">
              Thomas Shelby
            </span>
          </div>
          <span className="text-gray-500 text-sm sm:text-base">▼</span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;