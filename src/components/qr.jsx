import React, { useState } from "react";
import QRCode from "react-qr-code";
import { Download, Share2, Copy, ChevronRight, CheckCircle2, ChevronDown } from "lucide-react";
import qpayLogo from "../assets/logo.png";

function ManagerQr() {
  const [activeSection, setActiveSection] = useState("active");
  const [showDropdown, setShowDropdown] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null); // Fixed destructuring

  const activeQrData = [
    {
      id: "Q201946579",
      title: "All Marketing Sales",
      description: "MS190304115533164B980231",
      terminal: "Terminal 1",
    },
    {
      id: "Q201946579",
      title: "All Marketing Sales",
      description: "MS190304115533164B980231",
      terminal: "Terminal 2",
    },
    {
      id: "Q201946579",
      title: "All Marketing Sales",
      description: "MS190304115533164B980231",
      terminal: "Terminal 3",
    },
  ];

  const requestQrData = [
    {
      id: "Q201946579",
      title: "All Marketing Sales",
      description: "MS190304115533164B980231",
      terminal: "Terminal 3",
      status: "Request Accepted",
    },
    {
      id: "All Marketing Sales",
      title: "45, Bharathi Nagar, VOC Port Authority, Tuticorin, 628004",
      description: "Requested on 26.04.2022",
      status: "Request Accepted",
    },
  ];

  const getDisplayedData = () => {
    return activeSection === "active" ? activeQrData : requestQrData;
  };

  const statusOptions = ["QR Request Accepted", "Awaiting Production", "Awaiting Dispatch", "Awaiting Delivery"];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Manage QR/POS</h1>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left QR Section */}
          <div className="flex-1 max-w-md mx-auto bg-white rounded-2xl shadow-lg p-8">
            <div className="flex flex-col items-center mb-6">
              <img src={qpayLogo} alt="QPay Logo" className="h-10 mb-3" />
              <div className="w-64 h-64 bg-white rounded-xl p-4 border border-gray-200 shadow-sm flex items-center justify-center">
                <QRCode
                  value="9876543210@qpay"
                  size={180}
                  style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                />
              </div>
            </div>

            {/* UPI Details */}
            <div className="text-center mb-3">
              <div className="flex items-center justify-center gap-2 mb-1">
                <span className="text-base font-semibold text-gray-800">
                  UPI ID: 9876543210@qpay
                </span>
                <button className="text-green-600 hover:text-green-700 transition-colors">
                  <Copy size={18} />
                </button>
              </div>
              <p className="text-sm text-gray-500 font-medium">
                Ibrahim Mohammedali
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 mt-6">
              <button className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition font-medium">
                <Download size={18} />
                Download
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition font-medium">
                <Share2 size={18} />
                Share
              </button>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex-1 lg:w-2/5">
            <div className="bg-white rounded-2xl shadow-md p-6 sticky top-6">
              {/* Tabs */}
              <div className="flex mb-5 border border-gray-200 rounded-lg overflow-hidden">
                <button
                  className={`flex-1 py-3 text-sm font-medium transition-colors ${
                    activeSection === "active"
                      ? "bg-green-600 text-white"
                      : "bg-white text-gray-600 hover:text-gray-800"
                  }`}
                  onClick={() => setActiveSection("active")}
                >
                  Active QR Codes
                </button>
                <button
                  className={`flex-1 py-3 text-sm font-medium transition-colors ${
                    activeSection === "requests"
                      ? "bg-green-600 text-white"
                      : "bg-white text-gray-600 hover:text-gray-800"
                  }`}
                  onClick={() => setActiveSection("requests")}
                >
                  QR Code Requests
                </button>
              </div>

              {/* List */}
              <div className="space-y-3 max-h-[calc(100vh-300px)] overflow-y-auto pr-2">
                {getDisplayedData().map((qr, idx) => (
                  <div
                    key={idx}
                    className={`border border-gray-200 rounded-lg p-4 bg-white hover:border-green-500 hover:shadow-md transition ${
                      activeSection === "requests" && showDropdown === idx ? "pb-8" : ""
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 border border-gray-300 rounded bg-white flex items-center justify-center">
                        <QRCode value={qr.id} size={40} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-semibold text-gray-900 text-sm">{qr.id}</h3>
                          <ChevronRight size={16} className="text-gray-400" />
                        </div>
                        <p className="text-xs text-gray-600 mb-1">{qr.title}</p>
                        <p className="text-xs text-gray-500 mb-2">{qr.description}</p>
                        {activeSection === "active" && (
                          <span className="text-xs font-medium text-green-700 bg-green-50 px-2 py-1 rounded">
                            {qr.terminal}
                          </span>
                        )}
                        {activeSection === "requests" && qr.status && (
                          <div className="relative">
                            <button
                              className="flex items-center gap-2 text-green-600 text-xs font-medium bg-green-50 px-2 py-1 rounded hover:bg-green-100 transition"
                              onClick={() => setShowDropdown(showDropdown === idx ? null : idx)}
                            >
                              <CheckCircle2 size={14} />
                              {qr.status}
                              <ChevronDown size={14} className="ml-1" />
                            </button>
                            {showDropdown === idx && (
                              <div className="mt-2 space-y-1">
                                {statusOptions.map((option, optionIdx) => (
                                  <label
                                    key={optionIdx}
                                    className="flex items-center gap-2 px-4 py-1 text-xs text-gray-700 hover:bg-gray-100 rounded cursor-pointer"
                                  >
                                    <input
                                      type="radio"
                                      name={`status-${idx}`}
                                      checked={option === qr.status || selectedStatus === option}
                                      onChange={() => {
                                        setSelectedStatus(option); // Update selected status
                                        setShowDropdown(null); // Close dropdown after selection
                                      }}
                                      className="form-radio h-4 w-4 text-green-600"
                                    />
                                    {option}
                                  </label>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button className="w-full mt-6 py-3 bg-green-600 text-white rounded-xl shadow hover:bg-green-700 transition text-sm font-medium">
                Request more QR Codes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ManagerQr;