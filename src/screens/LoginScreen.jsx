// src/screens/LoginScreen.jsx
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/useAuth.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

import SidebarContainer from "../components/layout/SidebarContainer.jsx";
import LeftSidebar from "../components/layout/LeftSidebar.jsx";
import RightSidebar from "../components/layout/RightSidebar.jsx";

export default function LoginScreen() {
  const { login, forgotPassword, resetPassword, loadingUser } = useAuth();
  const { lang } = useLanguage();
  const isKannada = lang === "kn";

  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/dashboard";

  // Login state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Forgot password state (0 = login, 1 = request code, 2 = enter code & new password)
  const [resetStep, setResetStep] = useState(0);
  const [identifier, setIdentifier] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPass, setShowNewPass] = useState(false);
  const [devCode, setDevCode] = useState("");

  const resetMessages = () => {
    setError("");
    setSuccessMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    resetMessages();

    if (!username.trim() || !password) {
      setError(
        isKannada
          ? "ದಯವಿಟ್ಟು ಬಳಕೆದಾರ ಹೆಸರು ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ."
          : "Please enter username and password."
      );
      return;
    }

    try {
      setSubmitting(true);
      await login(username, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(
        isKannada
          ? "ಲಾಗಿನ್ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
          : err.message || "Login failed"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestCode = async (e) => {
    e.preventDefault();
    resetMessages();
    setDevCode("");

    if (!identifier.trim()) {
      setError(
        isKannada
          ? "ದಯವಿಟ್ಟು ಬಳಕೆದಾರ ಹೆಸರು ಅಥವಾ ಇಮೇಲ್ ನಮೂದಿಸಿ."
          : "Please enter your username or email."
      );
      return;
    }

    try {
      setSubmitting(true);
      const res = await forgotPassword(identifier);
      if (res.dev_code) setDevCode(res.dev_code);
      setSuccessMsg(
        isKannada
          ? res.email_sent
            ? "ಮರುಹೊಂದಿಸುವ ಕೋಡ್ ನಿಮ್ಮ ಇಮೇಲ್‌ಗೆ ಕಳುಹಿಸಲಾಗಿದೆ."
            : "ಮರುಹೊಂದಿಸುವ ಕೋಡ್ ರಚಿಸಲಾಗಿದೆ (ಡೆವ್ ಮೋಡ್)."
          : res.message || "Reset code sent."
      );
      setResetStep(2);
    } catch (err) {
      setError(
        isKannada
          ? "ಕೋಡ್ ಕಳುಹಿಸಲು ವಿಫಲವಾಗಿದೆ. ಬಳಕೆದಾರ ಹೆಸರು ಅಥವಾ ಇಮೇಲ್ ಪರಿಶೀಲಿಸಿ."
          : err.message || "Failed to send reset code."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    resetMessages();

    if (!resetCode.trim() || !newPassword) {
      setError(
        isKannada
          ? "ದಯವಿಟ್ಟು ಕೋಡ್ ಮತ್ತು ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ."
          : "Please enter the reset code and new password."
      );
      return;
    }

    try {
      setSubmitting(true);
      await resetPassword(identifier, resetCode, newPassword);
      setResetStep(0);
      setResetCode("");
      setNewPassword("");
      setDevCode("");
      setPassword("");
      setSuccessMsg(
        isKannada
          ? "ಪಾಸ್‌ವರ್ಡ್ ಯಶಸ್ವಿಯಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ! ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಮಾಡಿ."
          : "Password updated successfully! Please log in with your new password."
      );
    } catch (err) {
      setError(
        isKannada
          ? "ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಲು ವಿಫಲವಾಗಿದೆ. ಕೋಡ್ ಪರಿಶೀಲಿಸಿ."
          : err.message || "Failed to reset password."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SidebarContainer
      leftContent={<LeftSidebar />}
      rightContent={<RightSidebar />}
    >
      {/* Center Section */}
      <section className="flex justify-center px-4 w-full">
        <div className="w-full max-w-2xl bg-white dark:bg-[#2d2d2d] rounded-2xl shadow-soft border border-gray-200 dark:border-gray-700 p-8 md:p-12 text-center">
          {/* ================= LOGIN VIEW ================= */}
          {resetStep === 0 && (
            <>
              <h2 className="text-3xl font-extrabold text-textMain dark:text-white">
                {isKannada ? "ನಿಮ್ಮ ಖಾತೆಗೆ ಲಾಗಿನ್ ಆಗಿ" : "Log In to Your Account"}
              </h2>

              <p className="mt-2 text-textSubtle dark:text-gray-300 text-sm">
                {isKannada
                  ? "ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ವೀಕ್ಷಿಸಿ"
                  : "Access your personalised dashboard"}
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-6 text-left">
                {/* Username */}
                <div className="space-y-2">
                  <label className="font-medium text-sm text-textMain dark:text-gray-200">
                    {isKannada ? "ಬಳಕೆದಾರ ಹೆಸರು" : "Username"}
                  </label>

                  <input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full h-14 px-4 rounded-xl bg-[#FEF6EF] dark:bg-[#1a1a1a] border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-primary/50 focus:outline-none placeholder:text-gray-400"
                    placeholder={
                      isKannada
                        ? "ನಿಮ್ಮ ಬಳಕೆದಾರ ಹೆಸರನ್ನು ನಮೂದಿಸಿ"
                        : "Enter username"
                    }
                  />
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <label className="font-medium text-sm text-textMain dark:text-gray-200">
                    {isKannada ? "ಪಾಸ್‌ವರ್ಡ್" : "Password"}
                  </label>

                  <div className="flex items-center border border-gray-300 dark:border-gray-700 rounded-xl bg-[#FEF6EF] dark:bg-[#1a1a1a] focus-within:ring-2 focus-within:ring-primary/50">
                    <input
                      type={showPass ? "text" : "password"}
                      className="w-full h-14 px-4 rounded-xl bg-transparent focus:outline-none placeholder:text-gray-400"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        isKannada ? "ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ" : "Enter password"
                      }
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="px-4 text-gray-500 dark:text-gray-300"
                    >
                      <span className="material-symbols-outlined">
                        {showPass ? "visibility" : "visibility_off"}
                      </span>
                    </button>
                  </div>
                </div>

                {successMsg && (
                  <p className="text-sm text-green-600 dark:text-green-400 text-center">
                    {successMsg}
                  </p>
                )}

                {error && (
                  <p className="text-sm text-red-500 text-center">{error}</p>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={submitting || loadingUser}
                  className="flex w-full items-center justify-center h-14 bg-primary text-white rounded-xl font-bold text-lg hover:bg-primary/90 disabled:opacity-60 transition"
                >
                  {submitting || loadingUser
                    ? isKannada
                      ? "ಲಾಗಿನ್ ಆಗುತ್ತಿದೆ..."
                      : "Logging in..."
                    : isKannada
                    ? "ಲಾಗಿನ್ ಮಾಡಿ"
                    : "Log In"}
                </button>
              </form>

              {/* Forgot Password */}
              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setIdentifier(username);
                    setResetStep(1);
                  }}
                  className="text-primary font-medium hover:underline text-sm"
                >
                  {isKannada ? "ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರಾ?" : "Forgot Password?"}
                </button>
              </div>

              {/* Register Link */}
              <div className="mt-4 text-sm text-gray-600 dark:text-gray-300">
                {isKannada ? "ಹೊಸ ಬಳಕೆದಾರರೇ?" : "New here?"}{" "}
                <button
                  type="button"
                  onClick={() => navigate("/register")}
                  className="text-primary font-semibold hover:underline"
                >
                  {isKannada ? "ಖಾತೆ ರಚಿಸಿ" : "Create an account"}
                </button>
              </div>
            </>
          )}

          {/* ================= FORGOT PASSWORD - STEP 1 ================= */}
          {resetStep === 1 && (
            <>
              <h2 className="text-3xl font-extrabold text-textMain dark:text-white">
                {isKannada ? "ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಿ" : "Reset Your Password"}
              </h2>

              <p className="mt-2 text-textSubtle dark:text-gray-300 text-sm">
                {isKannada
                  ? "6-ಅಂಕಿಯ ಕೋಡ್ ಪಡೆಯಲು ನಿಮ್ಮ ಬಳಕೆದಾರ ಹೆಸರು ಅಥವಾ ಇಮೇಲ್ ನಮೂದಿಸಿ"
                  : "Enter your username or email to receive a 6-digit reset code"}
              </p>

              <form onSubmit={handleRequestCode} className="mt-8 space-y-6 text-left">
                <div className="space-y-2">
                  <label className="font-medium text-sm text-textMain dark:text-gray-200">
                    {isKannada ? "ಬಳಕೆದಾರ ಹೆಸರು ಅಥವಾ ಇಮೇಲ್" : "Username or Email"}
                  </label>
                  <input
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full h-14 px-4 rounded-xl bg-[#FEF6EF] dark:bg-[#1a1a1a] border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-primary/50 focus:outline-none placeholder:text-gray-400"
                    placeholder={
                      isKannada
                        ? "ಬಳಕೆದಾರ ಹೆಸರು ಅಥವಾ ಇಮೇಲ್ ನಮೂದಿಸಿ"
                        : "Enter username or email"
                    }
                  />
                </div>

                {error && (
                  <p className="text-sm text-red-500 text-center">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center h-14 bg-primary text-white rounded-xl font-bold text-lg hover:bg-primary/90 disabled:opacity-60 transition"
                >
                  {submitting
                    ? isKannada
                      ? "ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ..."
                      : "Sending..."
                    : isKannada
                    ? "ಕೋಡ್ ಕಳುಹಿಸಿ"
                    : "Send Reset Code"}
                </button>
              </form>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setResetStep(0);
                  }}
                  className="text-primary font-medium hover:underline text-sm"
                >
                  {isKannada ? "ಲಾಗಿನ್‌ಗೆ ಹಿಂತಿರುಗಿ" : "Back to Log In"}
                </button>
              </div>
            </>
          )}

          {/* ================= FORGOT PASSWORD - STEP 2 ================= */}
          {resetStep === 2 && (
            <>
              <h2 className="text-3xl font-extrabold text-textMain dark:text-white">
                {isKannada ? "ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ಹೊಂದಿಸಿ" : "Set New Password"}
              </h2>

              <p className="mt-2 text-textSubtle dark:text-gray-300 text-sm">
                {isKannada
                  ? "ನಿಮ್ಮ 6-ಅಂಕಿಯ ಕೋಡ್ ಮತ್ತು ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ"
                  : "Enter the 6-digit code and choose a new password"}
              </p>



              <form onSubmit={handleResetPassword} className="mt-6 space-y-6 text-left">
                <div className="space-y-2">
                  <label className="font-medium text-sm text-textMain dark:text-gray-200">
                    {isKannada ? "6-ಅಂಕಿಯ ಕೋಡ್" : "6-Digit Reset Code"}
                  </label>
                  <input
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    maxLength={6}
                    className="w-full h-14 px-4 rounded-xl bg-[#FEF6EF] dark:bg-[#1a1a1a] border border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-primary/50 focus:outline-none placeholder:text-gray-400 tracking-widest text-center text-lg font-semibold"
                    placeholder="000000"
                  />
                </div>

                <div className="space-y-2">
                  <label className="font-medium text-sm text-textMain dark:text-gray-200">
                    {isKannada ? "ಹೊಸ ಪಾಸ್‌ವರ್ಡ್" : "New Password"}
                  </label>
                  <div className="flex items-center border border-gray-300 dark:border-gray-700 rounded-xl bg-[#FEF6EF] dark:bg-[#1a1a1a] focus-within:ring-2 focus-within:ring-primary/50">
                    <input
                      type={showNewPass ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full h-14 px-4 rounded-xl bg-transparent focus:outline-none placeholder:text-gray-400"
                      placeholder={
                        isKannada
                          ? "ಹೊಸ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ"
                          : "Enter new password"
                      }
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass(!showNewPass)}
                      className="px-4 text-gray-500 dark:text-gray-300"
                    >
                      <span className="material-symbols-outlined">
                        {showNewPass ? "visibility" : "visibility_off"}
                      </span>
                    </button>
                  </div>
                </div>

                {successMsg && (
                  <p className="text-sm text-green-600 dark:text-green-400 text-center">
                    {successMsg}
                  </p>
                )}

                {error && (
                  <p className="text-sm text-red-500 text-center">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center h-14 bg-primary text-white rounded-xl font-bold text-lg hover:bg-primary/90 disabled:opacity-60 transition"
                >
                  {submitting
                    ? isKannada
                      ? "ನವೀಕರಿಸಲಾಗುತ್ತಿದೆ..."
                      : "Updating..."
                    : isKannada
                    ? "ಪಾಸ್‌ವರ್ಡ್ ಬದಲಾಯಿಸಿ"
                    : "Update Password"}
                </button>
              </form>

              <div className="mt-6 flex items-center justify-center gap-6 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setResetStep(1);
                  }}
                  className="text-gray-600 dark:text-gray-300 hover:underline"
                >
                  {isKannada ? "ಮತ್ತೆ ಕೋಡ್ ಕೇಳಿ" : "Resend code"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setResetStep(0);
                  }}
                  className="text-primary font-medium hover:underline"
                >
                  {isKannada ? "ಲಾಗಿನ್‌ಗೆ ಹಿಂತಿರುಗಿ" : "Back to Log In"}
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </SidebarContainer>
  );
}