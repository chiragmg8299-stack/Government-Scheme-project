import { useLanguage } from "../../context/LanguageContext.jsx";

export default function LanguageToggle() {
  const { lang, setLang } = useLanguage();

  return (
    <div className="flex items-center gap-1 bg-white/10 rounded-full p-1">
      <button
        type="button"
        lang="kn"
        aria-pressed={lang === "kn"}
        onClick={() => setLang("kn")}
        className={`px-3 py-1 text-[11px] rounded-full ${
          lang === "kn"
            ? "bg-white text-[#166534] font-semibold"
            : "text-white border border-white/40 bg-transparent"
        }`}
      >
        ಕನ್ನಡ
      </button>
      <button
        type="button"
        lang="en"
        aria-pressed={lang === "en"}
        onClick={() => setLang("en")}
        className={`px-3 py-1 text-[11px] rounded-full ${
          lang === "en"
            ? "bg-white text-[#166534] font-semibold"
            : "text-white border border-white/40 bg-transparent"
        }`}
      >
        English
      </button>
    </div>
  );
}
