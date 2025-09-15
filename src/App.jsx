import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "./common/sideBar";
import Navbar from "./common/navbar";
import Dashboard from "./components/Dashboard/DashboardContent";
import QRPage from "./components/qr";
import HistoryPage from "./components/History/history";
import ProfilePage from "./components/profile";
import "./App.css";

function App() {
  return (
    <Router>
      <div className="App flex h-screen bg-gray-100">
        <div className="fixed top-0 left-0 right-0 h-16  bg-white shadow-md z-20">
          <Navbar />
        </div>

        <div className="w-64 fixed top-20 left-0 h-[calc(100vh-4rem)] text-white z-10">
          <Sidebar />
        </div>

        <div className="flex-1 ml-0 md:ml-64 mt-16  overflow-y-auto">
          <div className="p-6">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/qr" element={<QRPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Routes>
          </div>
        </div>
      </div>
    </Router>
  );
}

export default App;
