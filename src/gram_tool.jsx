import { useLanguage } from "./context/LanguageContext.jsx";

export default function GramPlanningTool() {
  const { isKannada } = useLanguage();

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-6">
      <div className="bg-white dark:bg-[#2a2a2a]/60 rounded-3xl shadow-subtle border border-black/10 dark:border-white/10 p-8">
        <h1 className="text-3xl font-extrabold text-[#0b5a2b] dark:text-green-400">
          {isKannada
            ? "🧠 ಸ್ಮಾರ್ಟ್ ಗ್ರಾಮ ಯೋಜನೆ ಸಾಧನ"
            : "🧠 Smart Gram Planning Tool"}
        </h1>
      </div>

      <div className="bg-white dark:bg-[#2a2a2a]/60 rounded-3xl shadow-subtle border border-black/10 dark:border-white/10 p-10 text-center space-y-2">
        <p className="text-2xl font-bold text-gray-800 dark:text-white">
          {isKannada ? "ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿದೆ" : "Coming Soon"}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {isKannada
            ? "ಗ್ರಾಮ ಮಟ್ಟದ ಯೋಜನೆ ಮತ್ತು ಮೂಲಸೌಕರ್ಯ ವಿಶ್ಲೇಷಣೆ ಶೀಘ್ರದಲ್ಲೇ ಲಭ್ಯವಾಗಲಿದೆ."
            : "Village-level planning and infrastructure insights will be available soon."}
        </p>
      </div>
    </div>
  );
}