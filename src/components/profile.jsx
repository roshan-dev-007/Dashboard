import React from "react";
import bannerImage from "../assets/profilebanner.png";
import bankIcon from "../assets/profilebank.png";
import businessIcon from "../assets/profilebus.png";
import kycIcon from "../assets/profilekyc.png";
import qrIcon from "../assets/profileqr.png";
import speakerIcon from "../assets/p-speaker.png";
import posIcon from "../assets/p-pos.png";
import paymentIcon from "../assets/p-man.png";
import staffIcon from "../assets/p-satff.png";
import languageIcon from "../assets/p-lang.png";

const ProfilePage = () => {
  return (
    <div className="p-5 font-sans bg-white">
      <div className="relative bg-white rounded-xl overflow-hidden border border-gray-200">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-[#25512b] to-[#61CE70] rounded-xl clip-polygon-angled-left z-10"></div>
        <div className="relative z-10 flex items-center justify-between p-3">
          <div className="text-white max-w-[55%]">
            <h2 className="text-3xl font-bold leading-snug">
              Pay ₹1/month* for the QPay POS Device
            </h2>
            
            <p className="text-lg mt-2 opacity-90">
              One device for accepting all modes of payments
            </p>
            <button className="mt-4 bg-white text-[#42794A] px-5 py-2 rounded-lg font-semibold hover:bg-gray-100 transition">
              Download App Now!
            </button>
          </div>

          <div className="w-[28%]">
            <img
              src={bannerImage}
              alt="POS Device"
              className="w-full h-auto object-cover"
            />
          </div>
        </div>
      </div>

<div className="grid grid-cols-2 gap-4 mt-6">
  {[
    { icon: bankIcon, title: "XXXX 9820", desc: "ICICI Bank | Chennai Egmore Branch" },
    { icon: businessIcon, title: "Business Profile", desc: "View and edit your business details" },
    { icon: kycIcon, title: "KYC Verification", desc: "Unlock exclusive benefits with KYC" },
    { icon: qrIcon, title: "Order QR", desc: "Get paid, manage & order QRs" }
  ].map((item, index) => (
    <div
      key={index}
      className="relative flex items-center bg-green-50 rounded-xl px-2 py-5 cursor-pointer hover:shadow-md transition"
    >
     
      <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-green-700 rounded-full mr-4">
        <img src={item.icon} alt={item.title} className="w-6 h-6" />
      </div>

      
      <div className="flex flex-col">
        <h3 className="text-sm font-semibold text-green-800">{item.title}</h3>
        <p className="text-xs text-gray-600">{item.desc}</p>
      </div>

      <div className="absolute right-4 text-green-800 text-lg">
        &gt;
      </div>
    </div>
  ))}
</div>


      <div className="grid grid-cols-2 gap-6 mt-6">
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
          <h4 className="text-xs font-semibold tracking-wide text-gray-600 mb-4">
            BUSINESS SERVICES
          </h4>
          <div className="flex space-x-8">
            <div className="flex flex-col items-center cursor-pointer">
              <img src={speakerIcon} alt="Smart Speaker" className="w-20 h-20 mb-2" />
              <p className="text-sm text-gray-700">Smart Speaker</p>
            </div>
            <div className="flex flex-col items-center cursor-pointer">
              <img src={posIcon} alt="POS Machine" className="w-20 h-20 mb-2" />
              <p className="text-sm text-gray-700">POS Machine</p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
          <h4 className="text-xs font-semibold tracking-wide text-gray-600 mb-4">
            MANAGE BUSINESS
          </h4>
          <div className="flex space-x-8">
            <div className="flex flex-col items-center cursor-pointer">
              <img src={paymentIcon} alt="Payment Settings" className="w-20 h-20 mb-2" />
              <p className="text-sm text-gray-700">Payment Settings</p>
            </div>
            <div className="flex flex-col items-center cursor-pointer">
              <img src={staffIcon} alt="Manage Staff" className="w-20 h-20 mb-2" />
              <p className="text-sm text-gray-700">Manage Staff</p>
            </div>
            <div className="flex flex-col items-center cursor-pointer">
              <img src={languageIcon} alt="Change Language" className="w-20 h-20 mb-2" />
              <p className="text-sm text-gray-700">Change Language</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
