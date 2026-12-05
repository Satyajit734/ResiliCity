
import React from "react";
import logo from "../assets/resili.png";
import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="sticky top-0 z-[60] w-full border-b border-cyan-400/20 bg-[#0b1120]/95 backdrop-blur-xl">
      <div className="w-full px-2 sm:px-20">
        <div className="flex h-20 items-center justify-between">
          {/* Logo */}
          <Link to="/Home" className="flex items-center gap-2">
            <img
              src={logo}
              alt="ResiliCity Logo"
              className="h-12 w-12 object-contain"
            />

            <h2 className="text-2xl font-extrabold tracking-wide text-white">
              ResiliCity
            </h2>
          </Link>

       
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-lg border border-cyan-400/50 px-5 py-2 text-sm font-semibold text-cyan-300 transition hover:bg-cyan-400/20"
            >
              Login
            </Link>

            <Link
              to="/signup"
              className="rounded-lg border border-cyan-400/50 px-5 py-2 text-sm font-semibold text-cyan-300 transition hover:bg-cyan-400/20"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;