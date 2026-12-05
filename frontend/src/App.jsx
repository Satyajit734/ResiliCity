
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import ReportHazard from "./pages/ReportHazard";
import Home from "./pages/Home";
import Account from "./pages/Account";
import IncidentHub from "./pages/IncidentHub";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

function App() {
  return (
    <BrowserRouter>
      <div className="bg-tactical-grid min-h-screen w-full text-white">
        <Navbar />
        <Sidebar />

        <Routes>
          <Route path="/" element={<Navigate to="/Home" replace />} />
          <Route path="/Home" element={<Home />} />
          <Route path="/ReportHazard" element={<ReportHazard />} />

          <Route path="/login" element={<Account />} />
          <Route path="/signup" element={<Account />} />

          <Route path="/account" element={<Navigate to="/login" replace />} />
          <Route path="/IncidentHub" element={<IncidentHub />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
