import { useNavigate, useLocation } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext.jsx";

export default function FloatingChatButton() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { lang, isKannada } = useLanguage();
  const kn = isKannada ?? lang === "kn";

  // Hide the floating button when already on the chat page
  if (pathname === "/chat") return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3">
      {/* Speech bubble prompt */}
      <button
        onClick={() => navigate("/chat")}
        className="
          hidden sm:block rounded-full bg-white dark:bg-[#2a2a2a]
          border border-black/10 dark:border-white/10
          px-4 py-2 text-xs font-semibold text-gray-800 dark:text-gray-100
          shadow-lg hover:shadow-xl transition-all
        "
      >
        {kn ? "ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?" : "How can I help you?"}
      </button>

      {/* Round floating ball */}
      <button
        onClick={() => navigate("/chat")}
        aria-label="Open Chatbot"
        className="
          size-14 rounded-full bg-primary text-white
          flex items-center justify-center shadow-xl
          hover:scale-110 active:scale-95 transition-all duration-200
          animate-bounce
        "
        style={{ animationDuration: "2.5s" }}
      >
        <span className="material-symbols-outlined text-2xl">forum</span>
      </button>
    </div>
  );
}