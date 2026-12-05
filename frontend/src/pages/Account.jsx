
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

function Account() {
  const location = useLocation();

  const [isLogin, setIsLogin] = useState(
    location.pathname.toLowerCase() !== "/signup"
  );

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  // Update form based on the current route
  useEffect(() => {
    setIsLogin(location.pathname.toLowerCase() !== "/signup");
    setError("");
    setShowPassword(false);
  }, [location.pathname]);

  const inputClass =
    "w-full rounded-lg border border-slate-700 bg-[#080e1a] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/30";

  // Switch between Login and Sign Up
  const switchForm = (loginMode) => {
    setIsLogin(loginMode);
    setError("");
    setShowPassword(false);
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const formData = new FormData(e.currentTarget);
    const password = formData.get("password");
    const confirmPassword = formData.get("confirmPassword");

    if (!isLogin && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    alert(
      isLogin
        ? "Login form submitted. Backend connection is required."
        : "Sign Up form submitted. Backend connection is required."
    );
  };

  return (
    <div className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-[#080e1a] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-cyan-400/20 bg-[#0b1120] p-6 shadow-2xl shadow-cyan-950/20 sm:p-8">

        {/* Header */}
        <div className="mb-7 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-cyan-400">
            RESILICITY
          </p>

          <h1 className="text-3xl font-bold text-white">
            {isLogin ? "Welcome Back" : "Create Account"}
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            {isLogin
              ? "Login to access your account"
              : "Create your account"}
          </p>
        </div>

        {/* Login / Sign Up Tabs */}
        <div className="mb-7 grid grid-cols-2 rounded-xl border border-slate-800 bg-[#070c16] p-1">
          <button
            type="button"
            onClick={() => switchForm(true)}
            className={`rounded-lg py-3 text-sm font-bold transition ${
              isLogin
                ? "bg-cyan-400 text-[#08111e]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Login
          </button>

          <button
            type="button"
            onClick={() => switchForm(false)}
            className={`rounded-lg py-3 text-sm font-bold transition ${
              !isLogin
                ? "bg-cyan-400 text-[#08111e]"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Account Form */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Full Name - Sign Up Only */}
          {!isLogin && (
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Full Name
              </label>

              <input
                type="text"
                name="fullName"
                placeholder="Enter your full name"
                autoComplete="name"
                required
                className={inputClass}
              />
            </div>
          )}

          {/* Email Address */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-300">
              Email Address
            </label>

            <input
              type="email"
              name="email"
              placeholder="you@gmail.com"
              autoComplete="email"
              required
              className={inputClass}
            />
          </div>

          {/* Phone Number - Sign Up Only */}
          {!isLogin && (
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Phone Number{" "}
                <span className="text-slate-500">(Optional)</span>
              </label>

              <input
                type="tel"
                name="phone"
                placeholder="Enter your phone number"
                autoComplete="tel"
                className={inputClass}
              />
            </div>
          )}

          {/* Password */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-medium text-slate-300">
                Password
              </label>

              {isLogin && (
                <button
                  type="button"
                  onClick={() =>
                    setError(
                      "Password reset will be available after backend setup."
                    )
                  }
                  className="text-xs font-medium text-cyan-400 hover:text-cyan-300"
                >
                  Forgot password?
                </button>
              )}
            </div>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                autoComplete={
                  isLogin ? "current-password" : "new-password"
                }
                minLength={4}
                required
                className={`${inputClass} pr-20`}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-cyan-400 hover:text-cyan-300"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Confirm Password - Sign Up Only */}
          {!isLogin && (
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-300">
                Confirm Password
              </label>

              <input
                type="password"
                name="confirmPassword"
                placeholder="Re-enter your password"
                autoComplete="new-password"
                minLength={4}
                required
                className={inputClass}
              />
            </div>
          )}

          {/* Error Message */}
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300"
            >
              {error}
            </p>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full rounded-lg bg-cyan-400 py-3.5 font-bold text-[#08111e] transition hover:bg-cyan-300 active:scale-[0.99]"
          >
            {isLogin
              ? "Login to Account →"
              : "Create Account →"}
          </button>
        </form>

        {/* Switch Form */}
        <p className="mt-6 text-center text-sm text-slate-400">
          {isLogin
            ? "Don't have an account?"
            : "Already have an account?"}{" "}

          <button
            type="button"
            onClick={() => switchForm(!isLogin)}
            className="font-bold text-cyan-400 transition hover:text-cyan-300"
          >
            {isLogin ? "Sign Up" : "Login"}
          </button>
        </p>

        {/* Back to Home */}
        <div className="mt-6 border-t border-slate-800 pt-5 text-center">
          <Link
            to="/Home"
            className="text-sm text-slate-500 transition hover:text-cyan-400"
          >
            ← Back to Home
          </Link>
        </div>

      </div>
    </div>
  );
}

export default Account;