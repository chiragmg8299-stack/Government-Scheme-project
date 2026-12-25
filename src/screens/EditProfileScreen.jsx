// src/screens/EditProfileScreen.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

import SidebarContainer from "../components/layout/SidebarContainer.jsx";
import LeftSidebar from "../components/layout/LeftSidebar.jsx";
import RightSidebar from "../components/layout/RightSidebar.jsx";
import SearchableSelect from "../components/common/SearchableSelect.jsx";
import {
  getDistrictOptions,
  getTalukOptions,
} from "../data/karnatakaLocations.js";

const TYPO_DOMAIN_SUGGESTIONS = {
  "gmail.co": "gmail.com",
  "gmail.con": "gmail.com",
  "gmial.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gnail.com": "gmail.com",
  "yahoo.co": "yahoo.com",
  "yaho.com": "yahoo.com",
  "hotmial.com": "hotmail.com",
  "outlok.com": "outlook.com",
};

export default function EditProfileScreen() {
  const {
    user,
    updateProfile,
    requestEmailChangeOtp,
    confirmEmailChange,
  } = useAuth();
  const { lang } = useLanguage();
  const isKannada = lang === "kn";

  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    district: "",
    block: "",
    village_code: "",
    age: "",
    gender: "",
    interest_tag: "",
    disability: "",
    occupation: "",
    income_bracket: "",
    social_category: "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Email OTP state
  const [emailOtp, setEmailOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpMsg, setOtpMsg] = useState("");
  const [otpError, setOtpError] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  // Load user data
  useEffect(() => {
    if (!user) return;
    setForm({
      full_name: user.full_name || "",
      email: user.email || "",
      phone: user.phone || "",
      district: user.district || "",
      block: user.block || "",
      village_code: user.village_code || "",
      age: user.age ?? "",
      gender: user.gender || "",
      interest_tag: user.interest_tag || "",
      disability: user.disability || "",
      occupation: user.occupation || "",
      income_bracket: user.income_bracket || "",
      social_category: user.social_category || "",
    });
  }, [user]);

  // Countdown timer for Resend OTP
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  if (!user) {
    return (
      <section className="mt-8 text-sm text-center">
        {isKannada
          ? "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಸಂಪಾದಿಸಲು ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಆಗಿ."
          : "Please login to edit your profile."}
      </section>
    );
  }

  const cleanEmailInput = form.email.trim().toLowerCase();
  const currentUserEmail = (user.email || "").trim().toLowerCase();
  const emailChanged = cleanEmailInput !== currentUserEmail;

  const districtOptions = getDistrictOptions(isKannada);
  const talukOptions = getTalukOptions(form.district, isKannada);

  const resetOtpState = () => {
    setOtpSent(false);
    setEmailOtp("");
    setOtpMsg("");
    setOtpError("");
    setResendCooldown(0);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (name === "email") {
      resetOtpState();
    }
  };

  const handleRevertEmail = () => {
    setForm((f) => ({ ...f, email: user.email || "" }));
    resetOtpState();
  };

  const handleSendEmailOtp = async () => {
    setOtpError("");
    setOtpMsg("");

    if (!cleanEmailInput || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmailInput)) {
      setOtpError(
        isKannada
          ? "ದಯವಿಟ್ಟು ಸರಿಯಾದ ಇಮೇಲ್ ವಿಳಾಸ ನಮೂದಿಸಿ."
          : "Please enter a valid email address."
      );
      return;
    }

    const domain = cleanEmailInput.split("@")[1];
    const suggestedDomain = TYPO_DOMAIN_SUGGESTIONS[domain];
    if (suggestedDomain) {
      setOtpError(
        isKannada
          ? `ನೀವು @${suggestedDomain} ಎಂದು ಬರೆಯಲು ಬಯಸಿದ್ದೀರಾ? ದಯವಿಟ್ಟು ಇಮೇಲ್ ಪರಿಶೀಲಿಸಿ.`
          : `Did you mean @${suggestedDomain}? Please check the email spelling.`
      );
      return;
    }

    try {
      setOtpBusy(true);
      const data = await requestEmailChangeOtp(cleanEmailInput);
      setOtpSent(true);
      setResendCooldown(30);
      setOtpMsg(
        isKannada
          ? `6-ಅಂಕಿಯ OTP ಅನ್ನು ${cleanEmailInput} ಗೆ ಕಳುಹಿಸಲಾಗಿದೆ.`
          : data.message || `Verification code sent to ${cleanEmailInput}.`
      );
    } catch (err) {
      setOtpError(err.message || "Failed to send OTP");
    } finally {
      setOtpBusy(false);
    }
  };

  const handleVerifyEmailOtp = async () => {
    setOtpError("");
    setOtpMsg("");
    if (!/^\d{6}$/.test(emailOtp.trim())) {
      setOtpError(
        isKannada
          ? "ದಯವಿಟ್ಟು 6-ಅಂಕಿಯ OTP ನಮೂದಿಸಿ."
          : "Please enter the 6-digit OTP."
      );
      return;
    }

    try {
      setOtpBusy(true);
      await confirmEmailChange(cleanEmailInput, emailOtp.trim());
      resetOtpState();
      setOtpMsg(
        isKannada
          ? "ಇಮೇಲ್ ಯಶಸ್ವಿಯಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ!"
          : "Email updated successfully!"
      );
    } catch (err) {
      setOtpError(err.message || "Verification failed");
    } finally {
      setOtpBusy(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    const cleanPhone = form.phone.trim();

    if (cleanPhone && !/^\d{10}$/.test(cleanPhone)) {
      setError(
        isKannada
          ? "ದಯವಿಟ್ಟು ಸರಿಯಾದ 10-ಅಂಕಿಯ ಫೋನ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ."
          : "Phone number must be 10 digits."
      );
      return;
    }

    if (emailChanged) {
      setError(
        isKannada
          ? "ದಯವಿಟ್ಟು ಮೊದಲು OTP ಮೂಲಕ ನಿಮ್ಮ ಹೊಸ ಇಮೇಲ್ ಅನ್ನು ದೃಢೀಕರಿಸಿ."
          : "Please verify your new email with an OTP before saving."
      );
      return;
    }

    try {
      setSaving(true);

      const { email: _ignoredEmail, ...rest } = form;
      const payload = {
        ...rest,
        phone: cleanPhone || null,
        age: form.age ? Number(form.age) : null,
      };

      await updateProfile(payload);

      setSuccessMsg(
        isKannada
          ? "ಪ್ರೊಫೈಲ್ ಯಶಸ್ವಿಯಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ."
          : "Profile updated successfully."
      );

      setTimeout(() => navigate("/dashboard"), 750);
    } catch (err) {
      setError(
        isKannada
          ? "ನವೀಕರಿಸುವಾಗ ದೋಷ ಸಂಭವಿಸಿದೆ."
          : err.message || "Update failed"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <SidebarContainer
      leftContent={<LeftSidebar />}
      rightContent={<RightSidebar />}
    >
      <section className="flex justify-center px-4 w-full">
        <div className="w-full max-w-2xl bg-white dark:bg-[#2d2d2d] rounded-2xl shadow-soft border border-gray-200 dark:border-gray-700 p-8 md:p-10">
          {/* Title */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-textMain dark:text-white">
              {isKannada ? "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಸಂಪಾದಿಸಿ" : "Edit Your Profile"}
            </h2>
            <p className="mt-2 text-textSubtle dark:text-gray-300 text-sm">
              {isKannada
                ? "ಶಿಫಾರಸುಗಳು ನಿಖರವಾಗಿರಲು ನಿಮ್ಮ ಮಾಹಿತಿಯನ್ನು ನವೀಕರಿಸಿ."
                : "Update your information to improve recommendations."}
            </p>
          </div>

          {/* FORM */}
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 gap-6"
          >
            {/* Full Name */}
            <label className="flex flex-col">
              <p className="pb-2 text-sm font-medium dark:text-gray-200">
                {isKannada ? "ಪೂರ್ಣ ಹೆಸರು" : "Full Name"}
              </p>
              <input
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder={isKannada ? "ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ" : "Enter full name"}
                className="h-12 px-4 rounded-xl border border-gray-300 
                dark:border-gray-700 bg-[#FEF6EF] dark:bg-[#1a1a1a]
                placeholder:text-gray-400 dark:placeholder:text-gray-300
                focus:ring-2 focus:ring-primary/50"
              />
            </label>

            {/* District */}
            <div className="flex flex-col">
              <p className="pb-2 text-sm font-medium dark:text-gray-200">
                {isKannada ? "ಜಿಲ್ಲೆ" : "District"}
              </p>
              <SearchableSelect
                options={districtOptions}
                value={form.district}
                lang={lang}
                onChange={(selectedDistrict) =>
                  setForm((f) => ({
                    ...f,
                    district: selectedDistrict,
                    block: "",
                  }))
                }
                placeholder={isKannada ? "ಜಿಲ್ಲೆ ಆಯ್ಕೆಮಾಡಿ" : "Select district"}
                searchPlaceholder={isKannada ? "ಜಿಲ್ಲೆ ಹುಡುಕಿ..." : "Search district..."}
                noResultsText={isKannada ? "ಯಾವುದೇ ಜಿಲ್ಲೆ ಸಿಗಲಿಲ್ಲ" : "No district found"}
              />
            </div>

            {/* Email + OTP Verification */}
            <div className="flex flex-col">
              <label className="flex flex-col">
                <p className="pb-2 text-sm font-medium dark:text-gray-200">
                  {isKannada ? "ಇಮೇಲ್ (ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಲು)" : "Email (Password Reset)"}
                </p>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder={isKannada ? "ಉದಾ: user@example.com" : "e.g. user@example.com"}
                  className="h-12 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-[#FEF6EF] dark:bg-[#1a1a1a]"
                />
              </label>

              {emailChanged && (
                <div className="mt-2 space-y-2">
                  {!otpSent ? (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={handleSendEmailOtp}
                        disabled={otpBusy}
                        className="h-9 px-4 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary/90 disabled:opacity-60"
                      >
                        {otpBusy
                          ? isKannada
                            ? "OTP ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ..."
                            : "Sending OTP..."
                          : isKannada
                          ? "ಹೊಸ ಇಮೇಲ್‌ಗೆ OTP ಕಳುಹಿಸಿ"
                          : "Send OTP to verify new email"}
                      </button>
                      <button
                        type="button"
                        onClick={handleRevertEmail}
                        disabled={otpBusy}
                        className="text-xs text-gray-500 dark:text-gray-300 underline hover:text-gray-700 dark:hover:text-white"
                      >
                        {isKannada ? "ರದ್ದುಮಾಡಿ" : "Cancel"}
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={emailOtp}
                          onChange={(e) =>
                            setEmailOtp(e.target.value.replace(/\D/g, ""))
                          }
                          placeholder={isKannada ? "6-ಅಂಕಿಯ OTP" : "Enter 6-digit OTP"}
                          className="h-10 flex-1 min-w-0 px-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-[#FEF6EF] dark:bg-[#1a1a1a] text-sm tracking-widest"
                        />
                        <button
                          type="button"
                          onClick={handleVerifyEmailOtp}
                          disabled={otpBusy || emailOtp.trim().length !== 6}
                          className="h-10 px-3 rounded-lg bg-primary text-white text-xs font-semibold hover:bg-primary/90 disabled:opacity-60 whitespace-nowrap"
                        >
                          {otpBusy
                            ? isKannada
                              ? "ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ..."
                              : "Verifying..."
                            : isKannada
                            ? "ದೃಢೀಕರಿಸಿ"
                            : "Verify OTP"}
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <button
                          type="button"
                          onClick={handleSendEmailOtp}
                          disabled={otpBusy || resendCooldown > 0}
                          className="text-primary hover:underline disabled:opacity-50 disabled:no-underline"
                        >
                          {resendCooldown > 0
                            ? isKannada
                              ? `ಮತ್ತೆ ಕಳುಹಿಸಿ (${resendCooldown}s)`
                              : `Resend OTP (${resendCooldown}s)`
                            : isKannada
                            ? "OTP ಮತ್ತೆ ಕಳುಹಿಸಿ"
                            : "Resend OTP"}
                        </button>
                        <button
                          type="button"
                          onClick={handleRevertEmail}
                          disabled={otpBusy}
                          className="text-gray-500 dark:text-gray-300 underline hover:text-gray-700 dark:hover:text-white"
                        >
                          {isKannada ? "ಇಮೇಲ್ ಬದಲಾಯಿಸಿ" : "Change email"}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {otpMsg && (
                <p className="mt-2 text-xs text-green-600">{otpMsg}</p>
              )}
              {otpError && (
                <p className="mt-2 text-xs text-red-500">{otpError}</p>
              )}
            </div>

            {/* Phone Number */}
            <label className="flex flex-col">
              <p className="pb-2 text-sm font-medium dark:text-gray-200">
                {isKannada ? "ಫೋನ್ ಸಂಖ್ಯೆ (10 ಅಂಕಿಗಳು)" : "Phone Number (10 digits)"}
              </p>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                maxLength={10}
                placeholder={
                  isKannada ? "10-ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ" : "Enter 10-digit mobile number"
                }
                className="h-12 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-[#FEF6EF] dark:bg-[#1a1a1a]"
              />
            </label>

            {/* Block / Taluk */}
            <div className="flex flex-col">
              <p className="pb-2 text-sm font-medium dark:text-gray-200">
                {isKannada ? "ತಾಲೂಕು" : "Taluk / Block"}
              </p>
              <SearchableSelect
                options={talukOptions}
                value={form.block}
                lang={lang}
                disabled={!form.district}
                onChange={(selectedTaluk) =>
                  setForm((f) => ({ ...f, block: selectedTaluk }))
                }
                placeholder={
                  !form.district
                    ? isKannada
                      ? "ಮೊದಲು ಜಿಲ್ಲೆ ಆಯ್ಕೆಮಾಡಿ"
                      : "Select district first"
                    : isKannada
                    ? "ತಾಲೂಕು ಆಯ್ಕೆಮಾಡಿ"
                    : "Select taluk"
                }
                searchPlaceholder={isKannada ? "ತಾಲೂಕು ಹುಡುಕಿ..." : "Search taluk..."}
                noResultsText={isKannada ? "ಯಾವುದೇ ತಾಲೂಕು ಸಿಗಲಿಲ್ಲ" : "No taluk found"}
              />
            </div>

            {/* Village Code */}
            <label className="flex flex-col">
              <p className="pb-2 text-sm font-medium dark:text-gray-200">
                {isKannada ? "ಗ್ರಾಮ ಕೋಡ್" : "Village Code"}
              </p>
              <input
                name="village_code"
                value={form.village_code}
                onChange={handleChange}
                placeholder={isKannada ? "ಗ್ರಾಮ ಕೋಡ್ ನಮೂದಿಸಿ" : "Enter code"}
                className="h-12 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-[#FEF6EF] dark:bg-[#1a1a1a]"
              />
            </label>

            {/* Age */}
            <label className="flex flex-col">
              <p className="pb-2 text-sm font-medium dark:text-gray-200">
                {isKannada ? "ವಯಸ್ಸು" : "Age"}
              </p>
              <input
                type="number"
                name="age"
                value={form.age}
                onChange={handleChange}
                placeholder={isKannada ? "ವಯಸ್ಸು ನಮೂದಿಸಿ" : "Enter age"}
                className="h-12 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-[#FEF6EF] dark:bg-[#1a1a1a]"
              />
            </label>

            {/* Gender */}
            <label className="flex flex-col">
              <p className="pb-2 text-sm font-medium dark:text-gray-200">
                {isKannada ? "ಲಿಂಗ" : "Gender"}
              </p>
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                className="h-12 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-[#FEF6EF] dark:bg-[#1a1a1a]"
              >
                <option value="">{isKannada ? "ಆಯ್ಕೆಮಾಡಿ" : "Select"}</option>
                <option value="Male">{isKannada ? "ಪುರುಷ" : "Male"}</option>
                <option value="Female">{isKannada ? "ಮಹಿಳೆ" : "Female"}</option>
                <option value="Other">{isKannada ? "ಇತರೆ" : "Other"}</option>
              </select>
            </label>

            {/* Disability */}
            <label className="flex flex-col">
              <p className="pb-2 text-sm font-medium dark:text-gray-200">
                {isKannada ? "ಅಂಗವೈಕಲ್ಯ" : "Disability"}
              </p>
              <select
                name="disability"
                value={form.disability}
                onChange={handleChange}
                className="h-12 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-[#FEF6EF] dark:bg-[#1a1a1a]"
              >
                <option value="">
                  {isKannada
                    ? "ಇಲ್ಲ / ತಿಳಿಸಲು ಇಚ್ಛಿಸುವುದಿಲ್ಲ"
                    : "None / Prefer not to say"}
                </option>
                <option value="locomotor">
                  {isKannada ? "ಚಲನೆಗೆ ಸಂಬಂಧಿಸಿದ ಅಂಗವೈಕಲ್ಯ (Locomotor)" : "Locomotor disability"}
                </option>
                <option value="visual">
                  {isKannada ? "ದೃಷ್ಟಿ ದೋಷ (Visual)" : "Visual impairment"}
                </option>
                <option value="hearing">
                  {isKannada ? "ಶ್ರವಣ ದೋಷ (Hearing)" : "Hearing impairment"}
                </option>
                <option value="intellectual">
                  {isKannada ? "ಬೌದ್ಧಿಕ ಅಂಗವೈಕಲ್ಯ" : "Intellectual disability"}
                </option>
                <option value="multiple">
                  {isKannada ? "ಬಹು ಅಂಗವೈಕಲ್ಯ (Multiple)" : "Multiple disabilities"}
                </option>
              </select>
            </label>

            {/* Occupation */}
            <label className="flex flex-col">
              <p className="pb-2 text-sm font-medium dark:text-gray-200">
                {isKannada ? "ಉದ್ಯೋಗ" : "Occupation"}
              </p>
              <select
                name="occupation"
                value={form.occupation}
                onChange={handleChange}
                className="h-12 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-[#FEF6EF] dark:bg-[#1a1a1a]"
              >
                <option value="">
                  {isKannada ? "ಆಯ್ಕೆಮಾಡಿ" : "Select"}
                </option>
                <option value="farmer">
                  {isKannada ? "ರೈತ (Farmer)" : "Farmer"}
                </option>
                <option value="student">
                  {isKannada ? "ವಿದ್ಯಾರ್ಥಿ / ವಿದ್ಯಾರ್ಥಿನಿ" : "Student"}
                </option>
                <option value="anganwadi">
                  {isKannada ? "ಅಂಗನವಾಡಿ ಕಾರ್ಯಕರ್ತೆ" : "Anganwadi worker"}
                </option>
                <option value="asha">
                  {isKannada ? "ಆಶಾ / ಆರೋಗ್ಯ ಕಾರ್ಯಕರ್ತೆ" : "ASHA worker"}
                </option>
                <option value="labour">
                  {isKannada ? "ದಿನಗೂಲಿ ಕಾರ್ಮಿಕ" : "Daily wage labour"}
                </option>
                <option value="homemaker">
                  {isKannada ? "ಗೃಹಿಣಿ (Homemaker)" : "Homemaker"}
                </option>
                <option value="other">
                  {isKannada ? "ಇತರೆ (Other)" : "Other"}
                </option>
              </select>
            </label>

            {/* Income */}
            <label className="flex flex-col">
              <p className="pb-2 text-sm font-medium dark:text-gray-200">
                {isKannada ? "ಆದಾಯ ವರ್ಗ" : "Income Bracket"}
              </p>
              <select
                name="income_bracket"
                value={form.income_bracket}
                onChange={handleChange}
                className="h-12 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-[#FEF6EF] dark:bg-[#1a1a1a]"
              >
                <option value="">
                  {isKannada ? "ಆಯ್ಕೆಮಾಡಿ" : "Select"}
                </option>
                <option value="BPL">
                  {isKannada ? "BPL / ಅಂತ್ಯೋದಯ (BPL)" : "BPL / Antyodaya"}
                </option>
                <option value="APL">
                  {isKannada ? "APL (APL)" : "APL"}
                </option>
                <option value="lower_middle">
                  {isKannada ? "ಕೆಳ ಮಧ್ಯಮ ವರ್ಗ" : "Lower middle"}
                </option>
                <option value="middle">
                  {isKannada ? "ಮಧ್ಯಮ ವರ್ಗ" : "Middle"}
                </option>
              </select>
            </label>

            {/* Social Category */}
            <label className="flex flex-col">
              <p className="pb-2 text-sm font-medium dark:text-gray-200">
                {isKannada ? "ಸಾಮಾಜಿಕ ವರ್ಗ" : "Social Category"}
              </p>
              <select
                name="social_category"
                value={form.social_category}
                onChange={handleChange}
                className="h-12 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-[#FEF6EF] dark:bg-[#1a1a1a]"
              >
                <option value="">{isKannada ? "ಆಯ್ಕೆಮಾಡಿ" : "Select"}</option>
                <option value="SC">
                  {isKannada ? "ಪರಿಶಿಷ್ಟ ಜಾತಿ (SC)" : "SC"}
                </option>
                <option value="ST">
                  {isKannada ? "ಪರಿಶಿಷ್ಟ ಪಂಗಡ (ST)" : "ST"}
                </option>
                <option value="OBC">
                  {isKannada ? "OBC (OBC)" : "OBC"}
                </option>
                <option value="General">
                  {isKannada ? "ಸಾಮಾನ್ಯ (General)" : "General"}
                </option>
              </select>
            </label>

            {/* Interest Tag */}
            <div className="sm:col-span-2">
              <label className="flex flex-col">
                <p className="pb-2 text-sm font-medium dark:text-gray-200">
                  {isKannada ? "ಆಸಕ್ತಿಯ ವಿಷಯ" : "Interest Tag"}
                </p>
                <input
                  name="interest_tag"
                  value={form.interest_tag}
                  onChange={handleChange}
                  placeholder={isKannada ? "ರೈತ, ವಿದ್ಯಾರ್ಥಿ..." : "farmer, student..."}
                  className="h-12 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-[#FEF6EF] dark:bg-[#1a1a1a]"
                />
              </label>
            </div>

            {/* Messages */}
            {error && (
              <p className="sm:col-span-2 text-sm text-red-500">{error}</p>
            )}

            {successMsg && (
              <p className="sm:col-span-2 text-sm text-green-600">
                {successMsg}
              </p>
            )}

            {/* BUTTONS */}
            <div className="sm:col-span-2 flex items-center justify-between mt-4">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="h-12 px-6 rounded-xl border border-gray-400 dark:border-gray-500 text-sm dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                {isKannada ? "ರದ್ದುಮಾಡಿ" : "Cancel"}
              </button>

              <button
                type="submit"
                disabled={saving}
                className="h-12 px-6 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 disabled:opacity-60"
              >
                {saving
                  ? isKannada
                    ? "ಉಳಿಸಲಾಗುತ್ತಿದೆ..."
                    : "Saving..."
                  : isKannada
                  ? "ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ"
                  : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </SidebarContainer>
  );
}