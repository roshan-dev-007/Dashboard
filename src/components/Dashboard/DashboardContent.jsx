import React from 'react';
import Homebill from '../../assets/homebill.png';
import qrImage from '../../assets/qr.png';

const Dashboard = () => {
  return (
    <div className="p-5 font-sans bg-white">
      <div className="relative bg-white rounded-lg overflow-hidden border border-gray-200">
        <div
          className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#25512b] to-[#61CE70] clip-polygon-angled-left z-10"
        ></div>
        <div className="relative z-20 p-5 text-start flex items-center justify-between">
          <div className="text-white">
            <h2 className="text-4xl font-bold">Pay ₹1/month* for the QPay POS Device</h2>
            <p className="text-lg">One device for accepting all modes of payments</p>
            <button className="mt-2 bg-white text-[#42794A] px-4 py-2  rounded-lg">
              Download App Now!
            </button>
          </div>
          <div className="w-1/4">
            <img src={Homebill} alt="Promo" className="w-full h-auto object-cover" />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-4 mt-5">
        <div className="bg-gray-50 p-4 rounded-lg text-center">
          <h3 className="text-2xl text-[#25512b] font-bold">1.5K</h3>
          <p className="text-gray-400">Account Holders</p>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg text-center">
          <h3 className="text-2xl text-[#25512b] font-bold">2.1K</h3>
          <p className="text-gray-400">Transactions</p>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg text-center">
          <h3 className="text-2xl text-[#25512b] font-bold">2.3K</h3>
          <p className="text-gray-400">Settlement</p>
        </div>
        <div className="bg-gray-50 p-4 rounded-lg text-center">
          <h3 className="text-2xl text-[#25512b] font-bold">45K</h3>
          <p className="text-gray-400">QR Orders</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-5 mt-5">

 


</div>
<div className="grid grid-cols-2 gap-5 mt-5">
  {/* Profile Section */}
  <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 flex flex-col">
    <h4 className="text-xs font-medium tracking-wide text-gray-500 mb-3">PROFILE</h4>
    <div className="flex items-center">
      <div className="relative w-24 h-24 mr-6">
        <svg className="w-full h-full" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="#E5E7EB"
            strokeWidth="8"
          />
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="#61CE70"
            strokeWidth="8"
            strokeDasharray="251.2"
            strokeDashoffset={251.2 * 0.7} // For 30%
            strokeLinecap="round"
            transform="rotate(-90 50 50)"
          />
          <text
            x="50"
            y="50"
            textAnchor="middle"
            dy=".3em"
            className="text-green-600 font-semibold text-lg"
          >
            30%
          </text>
        </svg>
      </div>
      <div className='ml-10'>
        <p className="text-gray-800 font-semibold">Complete your profile</p>
        <ul className="list-disc list-inside text-sm text-gray-500 mt-1 space-y-1">
          <li>Personal KYC</li>
          <li>Company KYC</li>
          <li>Onboarding details</li>
        </ul>
      </div>
    </div>
    <div className="mt-4 border-t border-gray-300 pt-4">
      <button className="w-full bg-green-700 text-white py-2 rounded-lg font-medium hover:bg-green-800">
        Next
      </button>
    </div>
  </div>

  {/* QR Section */}
  <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 flex flex-col">
    <h4 className="text-xs font-medium tracking-wide text-gray-500 mb-3">QR</h4>
    <div className="flex items-center">
      <img src={qrImage} alt="QR Code" className="w-24 h-24 mr-6" />
      <div className='ml-10'>
        <p className="text-gray-800 font-semibold">Order QR</p>
        <ul className="list-disc list-inside text-sm text-gray-500 mt-1 space-y-1">
          <li>Receive Payment</li>
          <li>Order new QRs</li>
          <li>Download QR</li>
        </ul>
      </div>
    </div>
    <div className="mt-4 border-t border-gray-300 pt-4">
      <button className="w-full bg-green-700 text-white py-2 rounded-lg font-medium hover:bg-green-800">
        View more
      </button>
    </div>
  </div>
</div>

     <div className="grid grid-cols-2 gap-5 mt-5">
  {/* Settlement Box */}
  <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
    <div className="flex justify-between items-center">
      <h4 className="text-xs font-medium tracking-wide text-gray-500">SETTLEMENT</h4>
      <span className="text-lg font-semibold">₹1,23,816.19</span>
    </div>
    <ul className="mt-3 space-y-3">
      {Array(3).fill().map((_, i) => (
        <li key={i} className="flex justify-between items-center">
          <div>
            <p className="font-medium text-gray-800">Ibrahim</p>
            <p className="text-xs text-gray-400">23 Oct, 09:15 AM</p>
          </div>
          <span className="font-semibold text-gray-800">+₹90</span>
        </li>
      ))}
    </ul>
    <button className="mt-4 w-full bg-green-700 text-white py-2 rounded-lg font-medium hover:bg-green-800">
      Settle Now
    </button>
  </div>

  {/* Total Transactions Box */}
  <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5">
    <div className="flex justify-between items-center">
      <h4 className="text-xs font-medium tracking-wide text-gray-500">TOTAL TRANSACTIONS</h4>
      <span className="text-lg font-semibold">₹1,23,816.19</span>
    </div>
    <ul className="mt-3 space-y-3">
      {Array(3).fill().map((_, i) => (
        <li key={i} className="flex justify-between items-center">
          <div>
            <p className="font-medium text-gray-800">Ibrahim</p>
            <p className="text-xs text-gray-400">23 Oct, 09:15 AM</p>
          </div>
          <span className="font-semibold text-gray-800">+₹90</span>
        </li>
      ))}
    </ul>
    <button className="mt-4 w-full bg-green-700 text-white py-2 rounded-lg font-medium hover:bg-green-800">
      View All
    </button>
  </div>
</div>

    </div>
  );
};

export default Dashboard;