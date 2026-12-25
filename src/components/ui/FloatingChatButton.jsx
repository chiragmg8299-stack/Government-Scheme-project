import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext.jsx";

export default function FloatingChatButton() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { lang, isKannada } = useLanguage();
  const kn = isKannada ?? lang === "kn";

  const [bottomOffset, setBottomOffset] = useState(24); // default: 24px (bottom-6)

  useEffect(() => {
    const handleScroll = () => {
      const footer = document.querySelector("footer");
      if (!footer) return;

      const footerRect = footer.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // If the top of the footer is visible in the viewport,
      // push the button up so it sits 16px above the footer top
      if (footerRect.top < windowHeight) {
        const overlap = windowHeight - footerRect.top;
        setBottomOffset(Math.max(24, overlap + 16));
      } else {
        setBottomOffset(24);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    handleScroll(); // check on initial mount / route change

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [pathname]);

  // Hide the floating button when already on the chat page
  if (pathname === "/chat") return null;

  return (
    <div
      className="fixed right-6 z-50 flex items-center gap-3 transition-[bottom] duration-75"
      style={{ bottom: `${bottomOffset}px` }}
    >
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