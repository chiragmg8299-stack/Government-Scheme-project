// // src/screens/RegisterScreen.jsx
// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { useAuth } from "../auth/useAuth.jsx";
// import { useLanguage } from "../context/LanguageContext.jsx";

// import SidebarContainer from "../layout/SidebarContainer.jsx";

// export default function RegisterScreen() {
//   const { register } = useAuth();
//   const { lang } = useLanguage();
//   const isKannada = lang === "kn";

//   const navigate = useNavigate();

//   const [form, setForm] = useState({
//     username: "",
//     password: "",
//     full_name: "",
//     district: "",
//     block: "",
//     village_code: "",
//     age: "",
//     gender: "",
//     interest_tag: "",
//     disability: "",
//     occupation: "",
//     income_bracket: "",
//     social_category: "",
//   });

//   const [submitting, setSubmitting] = useState(false);
//   const [error, setError] = useState("");
//   const [successMsg, setSuccessMsg] = useState("");

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setForm((f) => ({ ...f, [name]: value }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setError("");
//     setSuccessMsg("");

//     if (!form.username || !form.password) {
//       setError(
//         isKannada
//           ? "ಬಳಕೆದಾರ ಹೆಸರು ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಅಗತ್ಯವಿದೆ."
//           : "Username and password are required."
//       );
//       return;
//     }

//     try {
//       setSubmitting(true);
//       const payload = {
//         ...form,
//         age: form.age ? Number(form.age) : null,
//       };
//       await register(payload);
//       setSuccessMsg(
//         isKannada
//           ? "ನೋಂದಣಿ ಯಶಸ್ವಿಯಾಗಿದೆ. ಈಗ ನೀವು ಲಾಗಿನ್ ಮಾಡಬಹುದು."
//           : "Registration successful. You can now login."
//       );
//       setTimeout(() => navigate("/login"), 800);
//     } catch (err) {
//       console.error(err);
//       setError(
//         isKannada
//           ? "ನೋಂದಣಿ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
//           : err.message || "Registration failed, please try again."
//       );
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   return (
//     <SidebarContainer>
//       <section className="w-full flex justify-center px-4 py-8">

//         {/* Main card */}
//         <div className="w-full max-w-3xl bg-white dark:bg-gray-900 
//                         rounded-3xl shadow-md border border-gray-200 
//                         dark:border-gray-700 px-8 py-10 space-y-6">

//           {/* Title */}
//           <h1 className="text-2xl font-semibold text-[#166534] dark:text-green-300">
//             {isKannada ? "ನಿಮ್ಮ ಖಾತೆ ರಚಿಸಿ" : "Create Your Account"}
//           </h1>

//           <p className="text-[13px] text-gray-600 dark:text-gray-400">
//             {isKannada
//               ? "ನಿಮಗೆ ಸೂಕ್ತವಾದ ಯೋಜನೆಗಳು ಮತ್ತು ತರಬೇತಿಗಳನ್ನು ಶಿಫಾರಸು ಮಾಡಲು ಕೆಲವು ಮೂಲಭೂತ ಮಾಹಿತಿಯನ್ನು ಭರ್ತಿ ಮಾಡಿ."
//               : "Fill in basic details so we can recommend schemes & trainings for you."}
//           </p>

//           {/* FORM */}
//           <form
//             onSubmit={handleSubmit}
//             className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm"
//           >

//             {/* Username */}
//             <div className="space-y-1">
//               <label className="text-[12px] font-medium text-gray-700 dark:text-gray-300">
//                 {isKannada ? "ಬಳಕೆದಾರ ಹೆಸರು *" : "Username *"}
//               </label>
//               <input
//                 name="username"
//                 value={form.username}
//                 onChange={handleChange}
//                 className="w-full px-4 py-2 rounded-xl border border-gray-300 
//                            dark:border-gray-700 dark:bg-gray-800 text-sm 
//                            outline-none focus:border-[#166534]"
//               />
//             </div>

//             {/* District */}
//             <div className="space-y-1">
//               <label className="text-[12px] font-medium text-gray-700 dark:text-gray-300">
//                 {isKannada ? "ಜಿಲ್ಲೆ" : "District"}
//               </label>
//               <input
//                 name="district"
//                 value={form.district}
//                 onChange={handleChange}
//                 className="w-full px-4 py-2 rounded-xl border border-gray-300 
//                            dark:border-gray-700 dark:bg-gray-800 text-sm 
//                            outline-none focus:border-[#166534]"
//               />
//             </div>

//             {/* Password */}
//             <div className="space-y-1">
//               <label className="text-[12px] font-medium text-gray-700 dark:text-gray-300">
//                 {isKannada ? "ಪಾಸ್‌ವರ್ಡ್ *" : "Password *"}
//               </label>
//               <input
//                 type="password"
//                 name="password"
//                 value={form.password}
//                 onChange={handleChange}
//                 className="w-full px-4 py-2 rounded-xl border border-gray-300
//                            dark:border-gray-700 dark:bg-gray-800 text-sm
//                            outline-none focus:border-[#166534]"
//               />
//             </div>

//             {/* Block */}
//             <div className="space-y-1">
//               <label className="text-[12px] font-medium text-gray-700 dark:text-gray-300">
//                 {isKannada ? "ತಾಲೂಕು" : "Block"}
//               </label>
//               <input
//                 name="block"
//                 value={form.block}
//                 onChange={handleChange}
//                 className="w-full px-4 py-2 rounded-xl border border-gray-300 
//                            dark:border-gray-700 dark:bg-gray-800 text-sm 
//                            outline-none focus:border-[#166534]"
//               />
//             </div>

//             {/* Full Name */}
//             <div className="space-y-1">
//               <label className="text-[12px] font-medium text-gray-700 dark:text-gray-300">
//                 {isKannada ? "ಪೂರ್ಣ ಹೆಸರು" : "Full Name"}
//               </label>
//               <input
//                 name="full_name"
//                 value={form.full_name}
//                 onChange={handleChange}
//                 className="w-full px-4 py-2 rounded-xl border border-gray-300 
//                            dark:border-gray-700 dark:bg-gray-800 text-sm 
//                            outline-none focus:border-[#166534]"
//               />
//             </div>

//             {/* Village Code */}
//             <div className="space-y-1">
//               <label className="text-[12px] font-medium text-gray-700 dark:text-gray-300">
//                 {isKannada ? "ಗ್ರಾಮ ಕೋಡ್" : "Village Code"}
//               </label>
//               <input
//                 name="village_code"
//                 value={form.village_code}
//                 onChange={handleChange}
//                 className="w-full px-4 py-2 rounded-xl border border-gray-300 
//                            dark:border-gray-700 dark:bg-gray-800 text-sm 
//                            outline-none focus:border-[#166534]"
//               />
//             </div>

//             {/* Age */}
//             <div className="space-y-1">
//               <label className="text-[12px] font-medium text-gray-700 dark:text-gray-300">
//                 {isKannada ? "ವಯಸ್ಸು" : "Age"}
//               </label>
//               <input
//                 type="number"
//                 name="age"
//                 value={form.age}
//                 onChange={handleChange}
//                 className="w-full px-4 py-2 rounded-xl border border-gray-300 
//                            dark:border-gray-700 dark:bg-gray-800 text-sm 
//                            outline-none focus:border-[#166534]"
//               />
//             </div>

//             {/* Gender */}
//             <div className="space-y-1">
//               <label className="text-[12px] font-medium text-gray-700 dark:text-gray-300">
//                 {isKannada ? "ಲಿಂಗ" : "Gender"}
//               </label>
//               <select
//                 name="gender"
//                 value={form.gender}
//                 onChange={handleChange}
//                 className="w-full px-4 py-2 rounded-xl border border-gray-300 
//                            dark:border-gray-700 dark:bg-gray-800 text-sm 
//                            outline-none focus:border-[#166534]"
//               >
//                 <option value="">{isKannada ? "ಆಯ್ಕೆಮಾಡಿ" : "Select"}</option>
//                 <option value="Female">{isKannada ? "ಮಹಿಳೆ" : "Female"}</option>
//                 <option value="Male">{isKannada ? "ಪುರುಷ" : "Male"}</option>
//                 <option value="Other">{isKannada ? "ಇತರೆ" : "Other"}</option>
//               </select>
//             </div>

//             {/* Disability */}
//             <div className="space-y-1">
//               <label className="text-[12px] font-medium text-gray-700 dark:text-gray-300">
//                 {isKannada ? "ಅಂಗವೈಕಲ್ಯ" : "Disability"}
//               </label>
//               <select
//                 name="disability"
//                 value={form.disability}
//                 onChange={handleChange}
//                 className="w-full px-4 py-2 rounded-xl border border-gray-300 
//                            dark:border-gray-700 dark:bg-gray-800 text-sm 
//                            outline-none focus:border-[#166534]"
//               >
//                 <option value="">{isKannada ? "ಇಲ್ಲ / ತಿಳಿಸಲು ಇಚ್ಛಿಸುವುದಿಲ್ಲ" : "None"}</option>
//                 <option value="locomotor">{isKannada ? "ಚಲನೆಗೆ ಸಂಬಂಧಿಸಿದ ಅಂಗವೈಕಲ್ಯ" : "Locomotor"}</option>
//                 <option value="visual">{isKannada ? "ದೃಷ್ಟಿ ದೋಷ" : "Visual"}</option>
//                 <option value="hearing">{isKannada ? "ಶ್ರವಣ ದೋಷ" : "Hearing"}</option>
//                 <option value="intellectual">{isKannada ? "ಬೌದ್ಧಿಕ ಅಂಗವೈಕಲ್ಯ" : "Intellectual"}</option>
//                 <option value="multiple">{isKannada ? "ಬಹು ಅಂಗವೈಕಲ್ಯ" : "Multiple"}</option>
//               </select>
//             </div>

//             {/* Occupation */}
//             <div className="space-y-1">
//               <label className="text-[12px] font-medium text-gray-700 dark:text-gray-300">
//                 {isKannada ? "ಉದ್ಯೋಗ" : "Occupation"}
//               </label>
//               <select
//                 name="occupation"
//                 value={form.occupation}
//                 onChange={handleChange}
//                 className="w-full px-4 py-2 rounded-xl border border-gray-300 
//                            dark:border-gray-700 dark:bg-gray-800 text-sm 
//                            outline-none focus:border-[#166534]"
//               >
//                 <option value="">{isKannada ? "ಆಯ್ಕೆಮಾಡಿ" : "Select"}</option>
//                 <option value="farmer">{isKannada ? "ರೈತ" : "Farmer"}</option>
//                 <option value="student">{isKannada ? "ವಿದ್ಯಾರ್ಥಿ" : "Student"}</option>
//                 <option value="anganwadi">{isKannada ? "ಅಂಗನವಾಡಿ ಕಾರ್ಯಕರ್ತೆ" : "Anganwadi"}</option>
//                 <option value="asha">{isKannada ? "ಆಶಾ / ಆರೋಗ್ಯ ಕಾರ್ಯಕರ್ತೆ" : "ASHA worker"}</option>
//                 <option value="shg_member">{isKannada ? "ಸ್ವಸಹಾಯ ಗುಂಪಿನ ಸದಸ್ಯರು" : "SHG Member"}</option>
//                 <option value="labour">{isKannada ? "ಕಾರ್ಮಿಕ" : "Labour"}</option>
//                 <option value="homemaker">{isKannada ? "ಗೃಹಿಣಿ" : "Homemaker"}</option>
//                 <option value="other">{isKannada ? "ಇತರೆ" : "Other"}</option>
//               </select>
//             </div>

//             {/* Income Bracket */}
//             <div className="space-y-1">
//               <label className="text-[12px] font-medium text-gray-700 dark:text-gray-300">
//                 {isKannada ? "ಆದಾಯ ವರ್ಗ" : "Income Bracket"}
//               </label>
//               <select
//                 name="income_bracket"
//                 value={form.income_bracket}
//                 onChange={handleChange}
//                 className="w-full px-4 py-2 rounded-xl border border-gray-300 
//                            dark:border-gray-700 dark:bg-gray-800 text-sm 
//                            outline-none focus:border-[#166534]"
//               >
//                 <option value="">{isKannada ? "ಆಯ್ಕೆಮಾಡಿ" : "Select"}</option>
//                 <option value="BPL">{isKannada ? "BPL / ಅಂತ್ಯೋದಯ" : "BPL"}</option>
//                 <option value="APL">{isKannada ? "APL" : "APL"}</option>
//                 <option value="lower_middle">{isKannada ? "ಕೆಳ ಮಧ್ಯಮ ವರ್ಗ" : "Lower Middle"}</option>
//                 <option value="middle">{isKannada ? "ಮಧ್ಯಮ ವರ್ಗ" : "Middle"}</option>
//               </select>
//             </div>

//             {/* Social Category */}
//             <div className="space-y-1">
//               <label className="text-[12px] font-medium text-gray-700 dark:text-gray-300">
//                 {isKannada ? "ಸಾಮಾಜಿಕ ವರ್ಗ" : "Social Category"}
//               </label>
//               <select
//                 name="social_category"
//                 value={form.social_category}
//                 onChange={handleChange}
//                 className="w-full px-4 py-2 rounded-xl border border-gray-300 
//                            dark:border-gray-700 dark:bg-gray-800 text-sm 
//                            outline-none focus:border-[#166534]"
//               >
//                 <option value="">{isKannada ? "ಆಯ್ಕೆಮಾಡಿ" : "Select"}</option>
//                 <option value="SC">{isKannada ? "ಪರಿಶಿಷ್ಟ ಜಾತಿ (SC)" : "SC"}</option>
//                 <option value="ST">{isKannada ? "ಪರಿಶಿಷ್ಟ ಪಂಗಡ (ST)" : "ST"}</option>
//                 <option value="OBC">{isKannada ? "OBC" : "OBC"}</option>
//                 <option value="General">{isKannada ? "ಸಾಮಾನ್ಯ" : "General"}</option>
//               </select>
//             </div>

//             {/* Interest */}
//             <div className="sm:col-span-2 space-y-1">
//               <label className="text-[12px] font-medium text-gray-700 dark:text-gray-300">
//                 {isKannada ? "ಆಸಕ್ತಿಯ ವಿಷಯ" : "Interest Tag"}
//               </label>
//               <input
//                 name="interest_tag"
//                 value={form.interest_tag}
//                 onChange={handleChange}
//                 placeholder={isKannada ? "ರೈತ, ವಿದ್ಯಾರ್ಥಿ..." : "farmer, student..."}
//                 className="w-full px-4 py-2 rounded-xl border border-gray-300 
//                            dark:border-gray-700 dark:bg-gray-800 text-sm 
//                            outline-none focus:border-[#166534]"
//               />
//             </div>

//             {/* Messages */}
//             <div className="sm:col-span-2">
//               {error && (
//                 <p className="text-[12px] text-red-500">{error}</p>
//               )}
//               {successMsg && (
//                 <p className="text-[12px] text-green-600">{successMsg}</p>
//               )}
//             </div>

//             {/* Submit */}
//             <div className="sm:col-span-2">
//               <button
//                 type="submit"
//                 disabled={submitting}
//                 className="w-full bg-[#166534] dark:bg-green-700 text-white 
//                            py-2 rounded-xl font-semibold text-sm 
//                            disabled:opacity-60"
//               >
//                 {submitting
//                   ? isKannada
//                     ? "ಖಾತೆ ರಚಿಸಲಾಗುತ್ತಿದೆ..."
//                     : "Creating account..."
//                   : isKannada
//                     ? "ನೋಂದಣಿ ಮಾಡಿ"
//                     : "Register"}
//               </button>

//               <p className="text-[12px] text-gray-600 dark:text-gray-300 mt-2">
//                 {isKannada ? "ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ?" : "Already have an account?"}{" "}
//                 <button
//                   type="button"
//                   onClick={() => navigate("/login")}
//                   className="text-[#166534] dark:text-green-300 underline"
//                 >
//                   {isKannada ? "ಲಾಗಿನ್ ಮಾಡಿ" : "Login"}
//                 </button>
//               </p>
//             </div>
//           </form>
//         </div>
//       </section>
//     </SidebarContainer>
//   );
// }

// src/screens/RegisterScreen.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

import SidebarContainer from "../components/layout/SidebarContainer.jsx";
import LeftSidebar from "../components/layout/LeftSidebar.jsx";
import RightSidebar from "../components/layout/RightSidebar.jsx";

export default function RegisterScreen() {
  const { register } = useAuth();
  const { lang } = useLanguage();
  const isKannada = lang === "kn";

  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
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

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!form.username || !form.password) {
      setError(
        isKannada
          ? "ಬಳಕೆದಾರ ಹೆಸರು ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಅಗತ್ಯವಿದೆ."
          : "Username and password are required."
      );
      return;
    }

    try {
      setSubmitting(true);
      const payload = { ...form, age: form.age ? Number(form.age) : null };
      await register(payload);

      setSuccessMsg(
        isKannada
          ? "ನೋಂದಣಿ ಯಶಸ್ವಿಯಾಗಿದೆ! ಈಗ ನೀವು ಲಾಗಿನ್ ಮಾಡಬಹುದು."
          : "Registration successful! You can now login."
      );

      setTimeout(() => navigate("/login"), 900);
    } catch (err) {
      setError(
        isKannada
          ? "ನೋಂದಣಿ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
          : err.message || "Registration failed. Try again."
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
      <section className="flex justify-center px-4 w-full">
        <div className="w-full max-w-2xl bg-white dark:bg-[#2d2d2d] rounded-2xl shadow-soft border border-gray-200 dark:border-gray-700 p-8 md:p-10">
          {/* Title */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-extrabold text-textMain dark:text-white">
              {isKannada ? "ನಿಮ್ಮ ಖಾತೆ ರಚಿಸಿ" : "Create Your Account"}
            </h2>

            <p className="mt-2 text-textSubtle dark:text-gray-300 text-sm">
              {isKannada
                ? "ಪ್ರಾರಂಭಿಸಲು ಕೆಳಗಿನ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿ."
                : "Fill in the details below to get started."}
            </p>
          </div>

          {/* FORM */}
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2"
          >
            {/* USERNAME */}
            <label className="flex flex-col">
              <p className="pb-2 text-sm font-medium dark:text-gray-200">
                {isKannada ? "ಬಳಕೆದಾರ ಹೆಸರು *" : "Username *"}
              </p>
              <input
                name="username"
                value={form.username}
                onChange={handleChange}
                placeholder={
                  isKannada ? "ನಿಮ್ಮ ಬಳಕೆದಾರ ಹೆಸರನ್ನು ನಮೂದಿಸಿ" : "Enter username"
                }
                className="h-12 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-[#FEF6EF] dark:bg-[#1a1a1a] placeholder:text-gray-400 dark:placeholder:text-gray-300 focus:ring-2 focus:ring-primary/50"
              />
            </label>

            {/* DISTRICT */}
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

            {/* PASSWORD */}
            <label className="flex flex-col">
              <p className="pb-2 text-sm font-medium dark:text-gray-200">
                {isKannada ? "ಪಾಸ್‌ವರ್ಡ್ *" : "Password *"}
              </p>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder={
                  isKannada ? "ಸುರಕ್ಷಿತ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ" : "Enter password"
                }
                className="h-12 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-[#FEF6EF] dark:bg-[#1a1a1a]"
              />
            </label>

            {/* BLOCK */}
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

            {/* FULL NAME */}
            <label className="flex flex-col">
              <p className="pb-2 text-sm font-medium dark:text-gray-200">
                {isKannada ? "ಪೂರ್ಣ ಹೆಸರು" : "Full Name"}
              </p>
              <input
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder={isKannada ? "ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ" : "Enter full name"}
                className="h-12 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-[#FEF6EF] dark:bg-[#1a1a1a]"
              />
            </label>

            {/* VILLAGE CODE */}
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

            {/* AGE */}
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

            {/* GENDER */}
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

            {/* DISABILITY */}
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

            {/* OCCUPATION */}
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
                <option value="shg_member">
                  {isKannada ? "ಸ್ವಸಹಾಯ ಗುಂಪಿನ ಸದಸ್ಯರು" : "SHG member"}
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

            {/* INCOME BRACKET */}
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

            {/* SOCIAL CATEGORY */}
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

            {/* INTEREST TAG */}
            <div className="sm:col-span-2">
              <label className="flex flex-col">
                <p className="pb-2 text-sm font-medium dark:text-gray-200">
                  {isKannada ? "ಆಸಕ್ತಿಯ ವಿಷಯ" : "Interest Tag"}
                </p>
                <input
                  name="interest_tag"
                  value={form.interest_tag}
                  onChange={handleChange}
                  placeholder={
                    isKannada ? "ರೈತ, ವಿದ್ಯಾರ್ಥಿ..." : "farmer, student..."
                  }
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

            {/* SUBMIT BUTTON */}
            <div className="sm:col-span-2 mt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-12 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 disabled:opacity-60 transition"
              >
                {submitting
                  ? isKannada
                    ? "ರಚಿಸಲಾಗುತ್ತಿದೆ..."
                    : "Creating..."
                  : isKannada
                  ? "ನೋಂದಣಿ ಮಾಡಿ"
                  : "Register"}
              </button>

              {/* LOGIN LINK */}
              <p className="text-center mt-6 text-sm text-gray-700 dark:text-gray-300">
                {isKannada ? "ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ?" : "Already have an account?"}{" "}
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="text-primary font-semibold hover:underline"
                >
                  {isKannada ? "ಲಾಗಿನ್ ಮಾಡಿ" : "Login"}
                </button>
              </p>
            </div>
          </form>
        </div>
      </section>
    </SidebarContainer>
  );
}
