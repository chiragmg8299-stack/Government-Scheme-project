import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import SCHEMES from "../data/samaj_kalyan_vibhag_clean_typed.json";

const allSchemes = Array.isArray(SCHEMES) ? SCHEMES : SCHEMES?.schemes || [];

/* ---------------------- API URL ---------------------- */

const CHAT_API = import.meta.env.VITE_API_BASE ?? "http://127.0.0.1:8000";

/* ---------------------- HELPERS ---------------------- */

function clean(txt) {
  return String(txt || "")
    .toLowerCase()
    .replace(/[()]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function findScheme(card) {
  const raw =
    card.title ||
    card.name_hi ||
    card.name_kn ||
    card.name_en ||
    card.scheme_name_hi ||
    card.scheme_name_en ||
    card.subtitle ||
    "";
  if (!raw) return null;

  const parts = clean(raw)
    .split("/")
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length === 0) parts.push(clean(raw));

  for (const s of allSchemes) {
    const hi = clean(s.name_hi);
    const en = clean(s.name_en);
    const kn = clean(s.name_kn);

    for (const p of parts) {
      if (!p) continue;

      if (hi && (p === hi || hi.startsWith(p) || p.startsWith(hi))) return s;
      if (en && (p === en || en.startsWith(p) || p.startsWith(en))) return s;
      if (kn && (p === kn || kn.startsWith(p) || p.startsWith(kn))) return s;
    }
  }
  return null;
}

/* ---------------------- MODAL ---------------------- */

function FinderStyleModal({ scheme, lang, onClose }) {
  if (!scheme) return null;
  const isKannada = lang === "kn";

  const t_en = scheme.name_en || scheme.scheme_name_en || scheme.title_en || "";
  const title = isKannada ? scheme.name_kn || t_en : t_en || "";
  const sub = isKannada ? t_en : "";

  const desc_kn =
    scheme.long_description_kn ||
    scheme.description_kn ||
    scheme.short_desc_kn ||
    "";
  const desc_en =
    scheme.long_description_en ||
    scheme.description_en ||
    scheme.short_desc_en ||
    "";

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center px-4 mb-20"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white dark:bg-[#2a2a2a] rounded-3xl shadow-xl p-6 space-y-4 max-h-[85vh] overflow-y-auto relative scrollbar-hide"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-xl text-gray-500 dark:text-gray-300 hover:text-gray-700"
        >
          ✕
        </button>

        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {title}
          </h2>

          {sub && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {sub}
            </p>
          )}

          <p className="text-xs text-gray-400 mt-2">
            {[
              scheme.type?.includes("program")
                ? isKannada
                  ? "ಕಾರ್ಯಕ್ರಮ"
                  : "Programme"
                : isKannada
                ? "ಯೋಜನೆ"
                : "Scheme",
              isKannada ? scheme.category_kn : scheme.category_en,
              isKannada ? scheme.department_kn : scheme.department_en,
            ]
              .filter(Boolean)
              .join(" • ")}
          </p>
        </div>

        {isKannada && desc_kn && (
          <div>
            <h3 className="text-xs text-gray-600 dark:text-gray-300 font-semibold">
              ವಿವರಣೆ
            </h3>
            <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-line">
              {desc_kn}
            </p>
          </div>
        )}

        {!isKannada && desc_en && (
          <div>
            <h3 className="text-xs text-gray-600 dark:text-gray-300 font-semibold">
              Description (English)
            </h3>
            <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-line">
              {desc_en}
            </p>
          </div>
        )}

        <div className="border-t border-gray-300 dark:border-gray-700 pt-3">
          <h3 className="text-xs font-semibold text-gray-500 mb-2">
            {isKannada ? "ಎಲ್ಲಾ ಮಾಹಿತಿ" : "All JSON Fields"}
          </h3>

          <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {[
              ["name", isKannada ? scheme.name_kn : scheme.name_en],
              ["description", isKannada ? scheme.description_kn : scheme.description_en],
              ["category", isKannada ? scheme.category_kn : scheme.category_en],
              ["department", isKannada ? scheme.department_kn : scheme.department_en],
              ["eligibility", isKannada ? scheme.eligibility_kn : scheme.eligibility_en],
              ["benefit", isKannada ? scheme.benefit_kn : scheme.benefit_en],
              ["apply_process", isKannada ? scheme.apply_process_kn : scheme.apply_process_en],
              ["source", isKannada ? scheme.source_kn : scheme.source_en],
              ["apply_link", scheme.apply_link],
            ]
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k}>
                  <dt className="uppercase text-[10px] text-gray-400">
                    {isKannada
                      ? ({
                          name: "ಹೆಸರು",
                          description: "ವಿವರಣೆ",
                          category: "ವರ್ಗ",
                          department: "ಇಲಾಖೆ",
                          eligibility: "ಅರ್ಹತೆ",
                          benefit: "ಲಾಭ",
                          apply_process: "ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ವಿಧಾನ",
                          source: "ಮೂಲ",
                          apply_link: "ಅರ್ಜಿ ಲಿಂಕ್",
                        }[k] || k)
                      : k}
                  </dt>
                  <dd className="text-[11px] text-gray-800 dark:text-gray-300 whitespace-pre-line">
                    {String(v)}
                  </dd>
                </div>
              ))}
          </dl>
        </div>
      </div>
    </div>
  );
}

/* ---------------------- MAIN DASHBOARD ---------------------- */

export default function DashboardScreen() {
  const { user, token } = useAuth();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const isKannada = lang === "kn";

  const [schemes, setSchemes] = useState([]);
  const [selectedScheme, setSelectedScheme] = useState(null);

  /* ---------------------- Fetch Recommended Schemes ---------------------- */
  useEffect(() => {
    if (!token || !user) return;

    const getLocalRecommended = () => {
      const keywords = [
        user.occupation,
        user.income_bracket,
        user.social_category,
        user.gender,
        user.interest_tag,
      ]
        .filter(Boolean)
        .map((v) => String(v).toLowerCase());

      return [...allSchemes]
        .map((s) => {
          const text = JSON.stringify(s).toLowerCase();
          const score = keywords.reduce(
            (sum, kw) => sum + (text.includes(kw) ? 1 : 0),
            0
          );
          return { s, score };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 8)
        .map((item) => item.s);
    };

    fetch(`${CHAT_API}/user/recommended-schemes`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((d) => {
        const arr = Array.isArray(d) ? d : d.items || [];
        setSchemes(arr.length > 0 ? arr : getLocalRecommended());
      })
      .catch(() => setSchemes(getLocalRecommended()));
  }, [token, user]);

  if (!user)
    return (
      <div className="p-6 text-center">
        {isKannada ? "ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಆಗಿ." : "Please login."}
      </div>
    );

  return (
    <div className="p-8 ml-20 mr-20">
      <div className="flex flex-col gap-y-12">
        {/* GREETING */}
        <h1 className="text-4xl font-extrabold tracking-tight">
          {isKannada ? "ನಮಸ್ಕಾರ," : "Namaste,"} {user.full_name || user.username}
        </h1>

        {/* ---------------------- RECOMMENDED SCHEMES ---------------------- */}
        <section>
          <h2 className="text-2xl font-bold mb-4">
            {isKannada ? "ಶಿಫಾರಸು ಮಾಡಿದ ಯೋಜನೆಗಳು" : "Recommended Schemes"}
          </h2>

          {schemes.length === 0 ? (
            <p className="text-gray-500 text-sm">
              {isKannada
                ? "ಈಗ ಯಾವುದೇ ಯೋಜನೆ ಲಭ್ಯವಿಲ್ಲ."
                : "No recommendations found."}
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {schemes.map((s, i) => {
                const full = findScheme(s) || s;

                const title = isKannada
                  ? full.name_kn || full.name_en
                  : full.name_en || "";

                const short =
                  (isKannada ? full.description_kn : full.description_en) ||
                  full.short_desc_en ||
                  full.short_desc_hi ||
                  "";

                return (
                  <button
                    key={i}
                    onClick={() => setSelectedScheme(full)}
                    className="bg-white dark:bg-[#2a2a2a]/60 rounded-2xl shadow-subtle border border-black/10 dark:border-white/10 p-4 text-left hover:shadow-lg transition"
                  >
                    <p className="font-bold text-gray-900 dark:text-white">
                      {title}
                    </p>

                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                      {short.slice(0, 80)}...
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* ---------------------- TRAININGS ---------------------- */}
        <section>
          <h2 className="text-2xl font-bold mb-4">
            {isKannada
              ? "ನಿಮ್ಮ ಪ್ರದೇಶದ ತರಬೇತಿಗಳು"
              : "Upcoming Trainings in Your Area"}
          </h2>

          <div className="p-6 bg-white dark:bg-[#2a2a2a]/60 rounded-2xl shadow-subtle border border-black/10 dark:border-white/10 text-gray-500 dark:text-gray-400 font-medium">
            {isKannada ? "ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿದೆ" : "Coming Soon"}
          </div>
        </section>

        {/* ---------------------- VILLAGE INFRA ---------------------- */}
        <section>
          <h2 className="text-2xl font-bold mb-4">
            {isKannada
              ? "ಗ್ರಾಮದ ಮೂಲಸೌಕರ್ಯ"
              : "Village Infrastructure Status"}
          </h2>

          <div className="p-6 bg-white dark:bg-[#2a2a2a]/60 rounded-2xl shadow-subtle border border-black/10 dark:border-white/10 text-gray-500 dark:text-gray-400 font-medium">
            {isKannada ? "ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿದೆ" : "Coming Soon"}
          </div>
        </section>

        {/* ---------------------- MODAL ---------------------- */}
        {selectedScheme && (
          <FinderStyleModal
            scheme={selectedScheme}
            lang={lang}
            onClose={() => setSelectedScheme(null)}
          />
        )}

        {/* ---------------------- QUICK TOOLS ---------------------- */}
        <section>
          <div className="grid grid-cols-3 gap-4">
            <button
              onClick={() => navigate("/chat")}
              className="flex flex-col items-center bg-white dark:bg-[#2a2a2a]/60 p-6 rounded-2xl shadow-subtle hover:shadow-md"
            >
              <span className="material-symbols-outlined text-4xl text-primary">
                forum
              </span>
              <p className="font-bold mt-2">{isKannada ? "ಕೇಳಿ" : "Ask (Chat)"}</p>
            </button>

            <button
              onClick={() => navigate("/finder")}
              className="flex flex-col items-center bg-white dark:bg-[#2a2a2a]/60 p-6 rounded-2xl shadow-subtle hover:shadow-md"
            >
              <span className="material-symbols-outlined text-4xl text-primary">
                search
              </span>
              <p className="font-bold mt-2">
                {isKannada ? "ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ" : "Find Schemes"}
              </p>
            </button>

            <button
              onClick={() => navigate("/my-panchayat")}
              className="flex flex-col items-center bg-white dark:bg-[#2a2a2a]/60 p-6 rounded-2xl shadow-subtle hover:shadow-md"
            >
              <span className="material-symbols-outlined text-4xl text-primary">
                holiday_village
              </span>
              <p className="font-bold mt-2">
                {isKannada ? "ನನ್ನ ಪಂಚಾಯತ್" : "My Panchayat"}
              </p>
            </button>
          </div>
        </section>
      </div>
      <style>
        {`
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
          .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
        `}
      </style>
    </div>
  );
}