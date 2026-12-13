import { useLanguage } from "../context/LanguageContext.jsx";

export default function TrainingFinderScreen() {
  const { isKannada } = useLanguage();

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-6">
      <div className="bg-white dark:bg-[#2a2a2a]/60 rounded-3xl shadow-subtle border border-black/10 dark:border-white/10 p-8">
        <h1 className="text-3xl font-extrabold text-[#0b5a2b] dark:text-green-400">
          {isKannada
            ? "🎓 ಕರ್ನಾಟಕ ಪಂಚಾಯತ್ ತರಬೇತಿ ಹುಡುಕಾಟ"
            : "🎓 Karnataka Panchayat Training Finder"}
        </h1>
      </div>

      <div className="bg-white dark:bg-[#2a2a2a]/60 rounded-3xl shadow-subtle border border-black/10 dark:border-white/10 p-10 text-center space-y-2">
        <p className="text-2xl font-bold text-gray-800 dark:text-white">
          {isKannada ? "ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿದೆ" : "Coming Soon"}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {isKannada
            ? "ನಿಮ್ಮ ಜಿಲ್ಲೆ ಮತ್ತು ತಾಲೂಕಿನ ಸರ್ಕಾರಿ ತರಬೇತಿ ಕಾರ್ಯಕ್ರಮಗಳು ಶೀಘ್ರದಲ್ಲೇ ಲಭ್ಯವಾಗಲಿವೆ."
            : "Government training programs for your district and taluk will be available soon."}
        </p>
      </div>
    </div>
  );
}