// src/screens/EditProfileScreen.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

import SidebarContainer from "../components/layout/SidebarContainer.jsx";
import LeftSidebar from "../components/layout/LeftSidebar.jsx";
import RightSidebar from "../components/layout/RightSidebar.jsx";

export default function EditProfileScreen() {
  const { user, updateProfile } = useAuth();
  const { lang } = useLanguage();
  const isKannada = lang === "kn";

  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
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

  // Load user data
  useEffect(() => {
    if (!user) return;
    setForm({
      full_name: user.full_name || "",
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

  if (!user) {
    return (
      <section className="mt-8 text-sm text-center">
        {isKannada
          ? "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಸಂಪಾದಿಸಲು ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಆಗಿ."
          : "Please login to edit your profile."}
      </section>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    try {
      setSaving(true);

      const payload = {
        ...form,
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
            <label className="flex flex-col">
              <p className="pb-2 text-sm font-medium dark:text-gray-200">
                {isKannada ? "ಜಿಲ್ಲೆ" : "District"}
              </p>
              <input
                name="district"
                value={form.district}
                onChange={handleChange}
                placeholder={isKannada ? "ಜಿಲ್ಲೆಯ ಹೆಸರನ್ನು ನಮೂದಿಸಿ" : "Enter district"}
                className="h-12 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-[#FEF6EF] dark:bg-[#1a1a1a]"
              />
            </label>

            {/* Block */}
            <label className="flex flex-col">
              <p className="pb-2 text-sm font-medium dark:text-gray-200">
                {isKannada ? "ತಾಲೂಕು" : "Block"}
              </p>
              <input
                name="block"
                value={form.block}
                onChange={handleChange}
                placeholder={isKannada ? "ತಾಲೂಕಿನ ಹೆಸರನ್ನು ನಮೂದಿಸಿ" : "Enter block"}
                className="h-12 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-[#FEF6EF] dark:bg-[#1a1a1a]"
              />
            </label>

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
                  {isKannada ? "ಇಲ್ಲ / ತಿಳಿಸಲು ಇಚ್ಛಿಸುವುದಿಲ್ಲ"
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
                {/* <option value="shg_member">
                  {isKannada ? "ಸ್ವಸಹಾಯ ಗುಂಪಿನ ಸದಸ್ಯರು" : "SHG member"}
                </option> */}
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
