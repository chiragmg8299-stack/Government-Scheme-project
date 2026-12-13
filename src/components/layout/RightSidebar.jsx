// import { useNavigate } from "react-router-dom";
// import { useLanguage } from "../../context/LanguageContext.jsx";

// export default function RightSidebar() {
//   const navigate = useNavigate();
//   const { lang } = useLanguage();
//   const isKannada = lang === "kn";

//   return (
//     <aside className="w-80 hidden lg:flex flex-col gap-4 pr-4 pt-10">

//       {/* Card 1 – Schemes & Services */}
//       <button
//         type="button"
//         onClick={() => navigate("/finder")}
//         className="bg-white dark:bg-gray-900 rounded-3xl shadow-md border border-[#F4E3C3] 
//                    dark:border-gray-700 px-4 py-4 text-left hover:shadow-lg transition cursor-pointer"
//       >
//         <div className="text-xs font-semibold text-[#166534] dark:text-green-300 mb-1">
//           {isKannada ? "ಯೋಜನೆಗಳು / ಸೇವೆಗಳು / ಕಾರ್ಯಕ್ರಮಗಳು" : "Schemes / Services / Programs"}
//         </div>

//         <div className="text-sm font-semibold mb-1 text-gray-900 dark:text-gray-100">
//           {isKannada ? "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ" : "Find Schemes & Services"}
//         </div>

//         <p className="text-[11px] text-gray-600 dark:text-gray-300 leading-relaxed">
//           {isKannada
//             ? "ನಿಮ್ಮ ಗ್ರಾಮ, ವರ್ಗ, ಸೇವೆ ಅಥವಾ ಇತರ ವಿವರಗಳ ಆಧಾರದ ಮೇಲೆ ನಿಮಗೆ ಲಭ್ಯವಿರುವ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ನೋಡಿ."
//             : "Check government schemes available for your village, caste, service or other details."}
//         </p>
//       </button>

//       {/* Card 2 – Trainings Finder */}
//       <button
//         type="button"
//         onClick={() => navigate("/my-panchayat/trainings")}
//         className="bg-white dark:bg-gray-900 rounded-3xl shadow-md border border-[#F4E3C3] 
//                    dark:border-gray-700 px-4 py-4 text-left hover:shadow-lg transition cursor-pointer"
//       >
//         <div className="text-xs font-semibold text-[#166534] dark:text-green-300 mb-1">
//           {isKannada ? "ತರಬೇತಿ / ಸಾಮರ್ಥ್ಯ ಅಭಿವೃದ್ಧಿ" : "Trainings / Capacity Building"}
//         </div>

//         <div className="text-sm font-semibold mb-1 text-gray-900 dark:text-gray-100">
//           {isKannada ? "ಪಂಚಾಯತ್ ತರಬೇತಿ ಹುಡುಕಾಟ" : "Panchayat Trainings Finder"}
//         </div>

//         <p className="text-[11px] text-gray-600 dark:text-gray-300 leading-relaxed">
//           {isKannada
//             ? "ಜಿಲ್ಲೆ ಮತ್ತು ತಾಲ್ಲೂಕಿನ ಪ್ರಕಾರ ಪಂಚಾಯತ್ ತರಬೇತಿಗಳನ್ನು ಒಂದೇ ಸ್ಥಳದಲ್ಲಿ ವೀಕ್ಷಿಸಿ."
//             : "View all Panchayat trainings by district and block."}
//         </p>
//       </button>

//       {/* Card 3 – Smart Gram Planning */}
//       <button
//         type="button"
//         onClick={() => navigate("/my-panchayat/planning")}
//         className="bg-white dark:bg-gray-900 rounded-3xl shadow-md border border-[#F4E3C3] 
//                    dark:border-gray-700 px-4 py-4 text-left hover:shadow-lg transition cursor-pointer"
//       >
//         <div className="text-xs font-semibold text-[#166534] dark:text-green-300 mb-1">
//           {isKannada ? "ಸ್ಮಾರ್ಟ್ ಗ್ರಾಮ ಯೋಜನೆ" : "Smart Gram Planning"}
//         </div>

//         <div className="text-sm font-semibold mb-1 text-gray-900 dark:text-gray-100">
//           {isKannada ? "ಸ್ಮಾರ್ಟ್ ಗ್ರಾಮ ಯೋಜನಾ ಸಾಧನ" : "Smart Gram Planning Tool"}
//         </div>

//         <p className="text-[11px] text-gray-600 dark:text-gray-300 leading-relaxed">
//           {isKannada
//             ? "ಗ್ರಾಮದ ಮೂಲಸೌಕರ್ಯ ಕೊರತೆ ಸೂಚ್ಯಂಕದ ಆಧಾರದ ಮೇಲೆ ಅಭಿವೃದ್ಧಿ ಆದ್ಯತೆಗಳು ಮತ್ತು ಶಿಫಾರಸು ಮಾಡಿದ ಯೋಜನೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ."
//             : "See development priorities and suggested projects based on infra deficit index."}
//         </p>
//       </button>

//     </aside>
//   );
// }

// src/components/layout/RightSidebar.jsx
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext.jsx";

export default function RightSidebar() {
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const isKannada = lang === "kn";

  return (
    <div className="hidden xl:block fixed top-24 right-10 space-y-5 w-80 z-40">
      
      {/* FINDER CARD */}
      <div
        onClick={() => navigate("/finder")}
        className="cursor-pointer p-5 bg-white dark:bg-card-dark rounded-2xl shadow-soft border border-stone-200 dark:border-gray-700 hover:shadow-lg transition"
        title={isKannada ? "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು / ಸೇವೆಗಳನ್ನು ಹುಡುಕಿ" : "Find Schemes & Services"}
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-7 flex items-center justify-center rounded-full bg-primary/10 text-primary">
            <span className="material-symbols-outlined">search</span>
          </div>
          <h3 className="font-bold text-text-main dark:text-text-dark">
            {isKannada ? "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು / ಸೇವೆಗಳನ್ನು ಹುಡುಕಿ" : "Find Schemes & Services"}
          </h3>
        </div>

        <p className="text-sm font-semibold text-text-main dark:text-white mb-2">
          {isKannada ? "ಯೋಜನೆಗಳು / ಸೇವೆಗಳು / ಕಾರ್ಯಕ್ರಮಗಳು" : "Schemes / Services / Programs"}
        </p>
        <p className="text-sm text-text-subtle dark:text-gray-300 leading-relaxed">
          {isKannada
            ? "ನಿಮ್ಮ ಗ್ರಾಮ, ವರ್ಗ, ಸೇವೆ ಅಥವಾ ಇತರ ವಿವರಗಳ ಆಧಾರದ ಮೇಲೆ ನಿಮಗೆ ಲಭ್ಯವಿರುವ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ನೋಡಿ."
            : "Check government schemes available for your village, caste, service or other details."}
        </p>
      </div>


      {/* TRAININGS CARD */}
      <div
        onClick={() => navigate("/my-panchayat/trainings")}
        className="cursor-pointer p-5 bg-white dark:bg-card-dark rounded-2xl shadow-soft border border-stone-200 dark:border-gray-700 hover:shadow-lg transition"
        title={isKannada ? "ಪಂಚಾಯತ್ ತರಬೇತಿ ಹುಡುಕಾಟ" : "Panchayat Trainings Finder"}
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-7 flex items-center justify-center rounded-full bg-primary/10 text-primary">
            <span className="material-symbols-outlined">school</span>
          </div>
          <h3 className="font-bold text-text-main dark:text-text-dark">
            {isKannada ? "ಪಂಚಾಯತ್ ತರಬೇತಿ ಹುಡುಕಾಟ" : "Panchayat Trainings Finder"}
          </h3>
        </div>

        <p className="text-sm font-semibold text-text-main dark:text-white mb-2">
          {isKannada ? "ತರಬೇತಿ / ಸಾಮರ್ಥ್ಯ ಅಭಿವೃದ್ಧಿ" : "Training / Capacity Building"}
        </p>
        <p className="text-sm text-text-subtle dark:text-gray-300 leading-relaxed">
          {isKannada
            ? "ಜಿಲ್ಲೆ ಮತ್ತು ತಾಲ್ಲೂಕಿನ ಪ್ರಕಾರ ಪಂಚಾಯತ್ ತರಬೇತಿಗಳನ್ನು ಒಂದೇ ಸ್ಥಳದಲ್ಲಿ ವೀಕ್ಷಿಸಿ."
            : "View all Panchayat trainings by District and Block in one place."}
        </p>
      </div>


      {/* PLANNING CARD */}
      <div
        onClick={() => navigate("/my-panchayat/planning")}
        className="cursor-pointer p-5 bg-white dark:bg-card-dark rounded-2xl shadow-soft border border-stone-200 dark:border-gray-700 hover:shadow-lg transition"
        title={isKannada ? "ಸ್ಮಾರ್ಟ್ ಗ್ರಾಮ ಯೋಜನೆ" : "Smart Gram Planning"}
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-7 flex items-center justify-center rounded-full bg-primary/10 text-primary">
            <span className="material-symbols-outlined">map</span>
          </div>
          <h3 className="font-bold text-text-main dark:text-text-dark">
            {isKannada ? "ಸ್ಮಾರ್ಟ್ ಗ್ರಾಮ ಯೋಜನಾ ಸಾಧನ" : "Smart Gram Planning Tool"}
          </h3>
        </div>

        <p className="text-sm font-semibold text-text-main dark:text-white mb-2">
          {isKannada ? "ಸ್ಮಾರ್ಟ್ ಗ್ರಾಮ ಯೋಜನೆ" : "Smart Gram Planning"}
        </p>
        <p className="text-sm text-text-subtle dark:text-gray-300 leading-relaxed">
          {isKannada
            ? "ಗ್ರಾಮದ ಮೂಲಸೌಕರ್ಯ ಕೊರತೆ ಸೂಚ್ಯಂಕದ ಆಧಾರದ ಮೇಲೆ ಅಭಿವೃದ್ಧಿ ಆದ್ಯತೆಗಳು ಮತ್ತು ಶಿಫಾರಸು ಮಾಡಿದ ಯೋಜನೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ."
            : "See development priorities and suggested projects based on village infra deficit index."}
        </p>
      </div>

    </div>
  );
}
