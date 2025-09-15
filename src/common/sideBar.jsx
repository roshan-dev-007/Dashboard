import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronRightIcon, XIcon, HistoryIcon } from "lucide-react";
import { FaHeadset, FaBars } from "react-icons/fa";
import { Drawer } from "antd";
import homeSidebar from "../assets/homesidebar.png";
import profileSidebar from "../assets/profilesidebar.png";
import footerImage from "../assets/sidebarlogo.png";

const Sidebar = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showHistoryDropdown, setShowHistoryDropdown] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navigationItems = [
    { id: "home", label: "Home", image: homeSidebar, path: "/", hasDropdown: false },
    { id: "qr", label: "QR", icon: FaHeadset, path: "/qr", hasDropdown: false },
    { id: "history", label: "History", icon: HistoryIcon, path: "/history", hasDropdown: true },
    { id: "profile", label: "Profile", image: profileSidebar, path: "/profile", hasDropdown: false },
  ];

  const handleHistoryClick = () => {
    navigate("/history");
    setIsMobileMenuOpen(false);
  };

  // Sidebar content component to avoid duplication
  const sidebarContent = () => (
    <div className="h-full flex flex-col ">
      <div className="flex flex-col gap-3 p-4 flex-1 mt-4">
        {navigationItems.map((item) => {
          const isActive =
            location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
          const isHistory = item.id === "history";

          return (
            <div key={item.id} className="relative">
              <div
                className={`
                  w-full flex items-center justify-between gap-3 px-3  py-3 rounded-xl
                  transition-all duration-200 ease-in-out
                  ${isActive
                    ? "bg-white text-[#42794a] shadow-lg"
                    : "bg-transparent text-[#94ca9c] hover:bg-white/10"}
                `}
              >
                <Link
                  to={item.path}
                  onClick={(e) => {
                    if (isHistory) {
                      e.preventDefault();
                      handleHistoryClick();
                    } else {
                      setIsMobileMenuOpen(false);
                    }
                  }}
                  className="flex items-center gap-4 flex-grow "
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.label}
                      className="w-6 h-6 object-contain"
                    />
                  ) : (
                    item.icon && <item.icon className="w-6 h-6 text-gray-400" />
                  )}
                  <span className="font-medium text-gray-400 text-sm tracking-wide">{item.label}</span>
                </Link>

                {item.hasDropdown && (
                  <button
                    onClick={() => setShowHistoryDropdown(!showHistoryDropdown)}
                    className="p-1 hover:bg-white/40 rounded"
                  >
                    <ChevronRightIcon
                      className={`w-4 h-4 transition-transform duration-200 ${
                        showHistoryDropdown ? "rotate-90" : ""
                      }`}
                    />
                  </button>
                )}
              </div>

              {isHistory && showHistoryDropdown && (
                <div className="ml-12 mt-2 space-y-2">
                  <Link
                    to="/history"
                    className={`
                      block text-[#94ca9c] hover:text-white hover:bg-white/10 
                      px-4 py-2 rounded text-sm
                      ${location.pathname === "/history" ? "bg-white/10 text-white" : ""}
                    `}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Settlement History
                  </Link>
                  <Link
                    to="#"
                    className="block text-[#94ca9c] hover:text-white hover:bg-white/10 px-4 py-2 rounded text-sm"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Translation History
                  </Link>
                </div>
              )}
            </div>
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
    </div>
  );

  return (
    <>
      {/* Mobile menu button */}
      <div className="md:hidden fixed top-4 left-4 z-40">
        <button
          className="p-2 mt-12 -ml-4  rounded-md bg-white text-gray-500 hover:bg-gray-700 transition-colors"
          onClick={() => setIsMobileMenuOpen(true)}
        >
          <FaBars className="size-7" />
        </button>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden md:block w-64 fixed top-16 left-0 h-[calc(100vh-4rem)] text-white z-10">
        <div className="w-64 bg-gradient-to-b from-[#3d6f45] to-[#2e6036] rounded-2xl border border-[#4a8a53] shadow-xl h-full m-5">
          {sidebarContent()}
        </div>
      </div>

      {/* Mobile Drawer */}
      <Drawer
        placement="left"
        closable={false}
        onClose={() => setIsMobileMenuOpen(false)}
        open={isMobileMenuOpen}
        width={256}
        bodyStyle={{ padding: 0 }}
        style={{ zIndex: 50 }}
        className="md:hidden"
      >
        <div className="bg-gradient-to-b from-[#3d6f45] to-[#2e6036] h-full rounded-r-2xl border border-[#4a8a53]">
          {/* Close button for mobile */}
          <div className="absolute top-4 right-4">
            <button
              className="p-1 rounded-full text-white hover:bg-white/10 transition-colors"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <XIcon className="w-5 h-5" />
            </button>
          </div>
          
          {sidebarContent()}
        </div>
      </Drawer>
    </>
  );
};

export default Sidebar;