// src/screens/DashboardScreen.jsx
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import PortalHelpModal from "../components/common/PortalHelpModal.jsx";
import SCHEMES from "../data/samaj_kalyan_vibhag_clean_typed.json";

const allSchemes = Array.isArray(SCHEMES) ? SCHEMES : SCHEMES?.schemes || [];

/* ---------------------- HELPERS ---------------------- */

function formatUrl(url) {
  if (!url) return "";
  const trimmed = String(url).trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

/* Occupation keyword mappings (matching RegisterScreen / EditProfileScreen values) */
const OCCUPATION_TERMS = {
  student: [
    "student",
    "scholarship",
    "vidyasiri",
    "yuva nidhi",
    "education",
    "hostel",
    "ssp",
    "graduate",
    "diploma",
    "ವಿದ್ಯಾರ್ಥಿ",
    "ವಿದ್ಯಾರ್ಥಿವೇತನ",
    "ಶಿಕ್ಷಣ",
  ],
  farmer: [
    "farmer",
    "agri",
    "krishi",
    "irrigation",
    "crop",
    "paddy",
    "kisan",
    "raitha",
    "horticulture",
    "soil",
    "livestock",
    "ರೈತ",
    "ಕೃಷಿ",
  ],
  homemaker: [
    "woman",
    "women",
    "gruha lakshmi",
    "shakti",
    "maternity",
    "shg",
    "girl child",
    "sukanya",
    "ಮಹಿಳೆ",
    "ಮಹಿಳಾ",
  ],
  anganwadi: [
    "woman",
    "women",
    "child",
    "anganwadi",
    "maternity",
    "gruha lakshmi",
    "shakti",
    "ಮಹಿಳೆ",
    "ಮಕ್ಕಳ",
  ],
  asha: [
    "health",
    "woman",
    "women",
    "arogya",
    "ayushman",
    "maternity",
    "gruha lakshmi",
    "ಆರೋಗ್ಯ",
    "ಮಹಿಳೆ",
  ],
  shg_member: [
    "shg",
    "self-help",
    "woman",
    "women",
    "entrepreneurship",
    "gruha lakshmi",
    "ಸ್ವಸಹಾಯ",
    "ಮಹಿಳೆ",
  ],
  labour: [
    "labour",
    "mgnrega",
    "employment",
    "wage",
    "housing",
    "sanitation",
    "rural",
    "ಕಾರ್ಮಿಕ",
    "ಉದ್ಯೋಗ",
  ],
  other: [
    "entrepreneurship",
    "skill",
    "digital",
    "employment",
    "gruha jyothi",
    "anna bhagya",
    "arogya",
  ],
};

/* Shared strict eligibility filter (Gender, Caste, Age) */
function passesDemographicFilters(scheme, { gender, socialCat, age }) {
  const titleAndElig = [
    scheme.name_en,
    scheme.category_en,
    scheme.department_en,
    scheme.description_en,
    scheme.eligibility_en,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  // 1. Exclude women-only schemes if user is Male
  if (gender === "male") {
    const isWomenOnly =
      titleAndElig.includes("women and girl") ||
      titleAndElig.includes("for women") ||
      titleAndElig.includes("female") ||
      titleAndElig.includes("maternity") ||
      titleAndElig.includes("pregnant") ||
      titleAndElig.includes("widow") ||
      titleAndElig.includes("girl child") ||
      (scheme.department_en || "").toLowerCase().includes("women and child");
    if (isWomenOnly) return false;
  }

  // 2. Exclude SC-only / ST-only schemes if user selected OBC or General
  if (socialCat === "obc" || socialCat === "general") {
    const isScOnly =
      titleAndElig.includes("scheduled caste") ||
      (/\bsc\b/.test(titleAndElig) && !/\bobc\b/.test(titleAndElig));
    const isStOnly =
      titleAndElig.includes("scheduled tribe") ||
      (/\bst\b/.test(titleAndElig) && !/\bobc\b/.test(titleAndElig));
    if (isScOnly || isStOnly) return false;
  }

  // 3. Exclude senior citizen (60+) schemes if user's age is under 60
  if (age > 0 && age < 60) {
    const isSeniorOnly =
      titleAndElig.includes("senior citizen") ||
      titleAndElig.includes("aged 60") ||
      titleAndElig.includes("60 years") ||
      titleAndElig.includes("old age");
    if (isSeniorOnly) return false;
  }

  return true;
}

/* ---------------------- MODAL ---------------------- */

function FinderStyleModal({ scheme, lang, onClose }) {
  if (!scheme) return null;
  const isKannada = lang === "kn";

  const t_hi = scheme.name_hi || scheme.scheme_name_hi || scheme.title_hi || "";
  const t_en = scheme.name_en || scheme.scheme_name_en || scheme.title_en || "";
  const title = isKannada
    ? scheme.name_kn || t_en || "ಹೆಸರಿಲ್ಲದ ಯೋಜನೆ"
    : t_en || t_hi || "Unnamed Scheme";
  const sub = isKannada ? t_en : "";

  const descText = isKannada
    ? scheme.long_description_kn ||
      scheme.description_kn ||
      scheme.short_desc_kn ||
      ""
    : scheme.long_description_en ||
      scheme.description_en ||
      scheme.short_desc_en ||
      "";

  const eligText = isKannada
    ? scheme.eligibility_kn || scheme.eligibility || scheme.eligibility_en
    : scheme.eligibility_en || scheme.eligibility || scheme.eligibility_kn;

  const benefitText = isKannada
    ? scheme.benefit_kn || scheme.benefit || scheme.benefit_en
    : scheme.benefit_en || scheme.benefit || scheme.benefit_kn;

  const applyText = isKannada
    ? scheme.apply_process_kn || scheme.apply_process || scheme.apply_process_en
    : scheme.apply_process_en || scheme.apply_process || scheme.apply_process_kn;

  const docsRaw = isKannada
    ? scheme.documents_required_kn || scheme.documents_required_en || []
    : scheme.documents_required_en || scheme.documents_required_kn || [];
  const docsList = Array.isArray(docsRaw)
    ? docsRaw
    : String(docsRaw)
        .split("\n")
        .map((d) => d.trim())
        .filter(Boolean);

  const submissionText = isKannada
    ? scheme.document_submission_kn || scheme.document_submission_en || ""
    : scheme.document_submission_en || scheme.document_submission_kn || "";

  const sourceText = isKannada
    ? scheme.source_kn || scheme.source || scheme.source_en
    : scheme.source_en || scheme.source || scheme.source_kn;

  const applyUrl = formatUrl(scheme.apply_link);

  const alreadyShownBases = new Set([
    "id",
    "type",
    "name",
    "scheme_name",
    "title",
    "description",
    "long_description",
    "short_desc",
    "category",
    "department",
    "eligibility",
    "benefit",
    "apply_process",
    "documents_required",
    "document_submission",
    "source",
    "apply_link",
  ]);

  const extraFieldMap = new Map();
  Object.entries(scheme).forEach(([rawKey, val]) => {
    if (!val || (Array.isArray(val) && val.length === 0)) return;
    if (rawKey.endsWith("_hi")) return;

    const base = rawKey.replace(/_(en|kn)$/, "");
    if (alreadyShownBases.has(base)) return;

    const isKnKey = rawKey.endsWith("_kn");
    const isEnKey = rawKey.endsWith("_en");
    const existing = extraFieldMap.get(base);

    if (!existing) {
      extraFieldMap.set(base, val);
    } else if ((isKannada && isKnKey) || (!isKannada && isEnKey)) {
      extraFieldMap.set(base, val);
    }
  });

  const extraFields = [...extraFieldMap.entries()];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-white dark:bg-[#1E293B] border border-gray-200 dark:border-slate-700 rounded-3xl shadow-xl p-6 space-y-4 max-h-[85vh] overflow-y-auto relative scrollbar-hide"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex items-start justify-between border-b border-gray-200 dark:border-slate-700 pb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {title}
            </h2>
            {sub && (
              <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                {sub}
              </p>
            )}
            <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">
              {[
                scheme.type?.toLowerCase().includes("program")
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

          <button
            onClick={onClose}
            className="text-xl text-gray-500 dark:text-slate-300 hover:text-gray-700"
          >
            ✕
          </button>
        </div>

        {/* DESCRIPTION */}
        {descText && (
          <div className="rounded-2xl bg-gray-50 dark:bg-slate-800/70 border border-gray-200 dark:border-slate-700 p-4 space-y-1">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#135D3B] dark:text-emerald-400">
              {isKannada ? "ವಿವರಣೆ" : "Description"}
            </h3>
            <p className="text-sm text-gray-800 dark:text-slate-100 whitespace-pre-line">
              {descText}
            </p>
          </div>
        )}

        {/* DETAILED ELIGIBILITY */}
        {eligText && (
          <div className="rounded-2xl bg-[#FDF8EC] dark:bg-slate-800/70 border border-[#E6DEC8] dark:border-slate-700 p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#1B406B] dark:text-sky-300">
              {isKannada ? "ಅರ್ಹತಾ ಮಾನದಂಡಗಳು" : "Detailed Eligibility Criteria"}
            </h3>
            <ul className="list-disc pl-5 text-sm text-gray-800 dark:text-slate-100 space-y-1">
              <li>{eligText}</li>
              <li>
                {isKannada
                  ? "ಅರ್ಜಿದಾರರು ಕರ್ನಾಟಕ ರಾಜ್ಯದ ನಿವಾಸಿಯಾಗಿರಬೇಕು."
                  : "Applicant must be a resident of Karnataka."}
              </li>
              {(isKannada ? scheme.category_kn : scheme.category_en) && (
                <li>
                  {isKannada ? "ಸಂಬಂಧಿತ ವರ್ಗ: " : "Applicable Category: "}
                  {isKannada ? scheme.category_kn : scheme.category_en}
                </li>
              )}
              {(isKannada ? scheme.department_kn : scheme.department_en) && (
                <li>
                  {isKannada ? "ಪರಿಶೀಲಿಸುವ ಇಲಾಖೆ: " : "Implementing Department: "}
                  {isKannada ? scheme.department_kn : scheme.department_en}
                </li>
              )}
            </ul>
          </div>
        )}

        {/* BENEFIT & APPLY PROCESS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {benefitText && (
            <div className="rounded-2xl bg-emerald-50/60 dark:bg-slate-800/70 border border-emerald-200/70 dark:border-slate-700 p-4 space-y-1">
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#135D3B] dark:text-emerald-400">
                {isKannada ? "ಲಾಭ" : "Benefit"}
              </h3>
              <p className="text-sm text-gray-800 dark:text-slate-100 whitespace-pre-line">
                {benefitText}
              </p>
            </div>
          )}

          {applyText && (
            <div className="rounded-2xl bg-blue-50/50 dark:bg-slate-800/70 border border-blue-200/70 dark:border-slate-700 p-4 space-y-1">
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#1B406B] dark:text-sky-300">
                {isKannada ? "ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ವಿಧಾನ" : "Apply Process"}
              </h3>
              <p className="text-sm text-gray-800 dark:text-slate-100 whitespace-pre-line">
                {applyText}
              </p>
            </div>
          )}
        </div>

        {/* DOCUMENTS REQUIRED */}
        {docsList.length > 0 && (
          <div className="rounded-2xl bg-white dark:bg-slate-800/70 border border-[#E6DEC8] dark:border-slate-700 p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#135D3B] dark:text-emerald-400">
              {isKannada ? "ಅಗತ್ಯ ದಾಖಲೆಗಳು" : "Documents Required"}
            </h3>
            <ul className="list-disc pl-5 text-sm text-gray-800 dark:text-slate-100 space-y-1.5">
              {docsList.map((doc, idx) => (
                <li key={idx} className="leading-relaxed">
                  {doc}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* WHERE TO SUBMIT DOCUMENTS */}
        {submissionText && (
          <div className="rounded-2xl bg-orange-50/70 dark:bg-slate-800/70 border border-[#E86A24]/30 dark:border-orange-500/30 p-4 space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#E86A24] dark:text-orange-400">
              {isKannada
                ? "ದಾಖಲೆಗಳನ್ನು ಎಲ್ಲಿ ಸಲ್ಲಿಸಬೇಕು (ಆನ್‌ಲೈನ್ ಅರ್ಜಿಯ ನಂತರ / ಪರಿಶೀಲನೆ)"
                : "Where to Submit Documents (After Online Application / Verification)"}
            </h3>
            <p className="text-sm text-gray-800 dark:text-slate-100 whitespace-pre-line leading-relaxed">
              {submissionText}
            </p>
          </div>
        )}

        {/* ANY EXTRA JSON FIELDS */}
        {extraFields.length > 0 && (
          <div className="rounded-2xl bg-gray-50 dark:bg-slate-800/70 border border-gray-200 dark:border-slate-700 p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-gray-600 dark:text-slate-300">
              {isKannada ? "ಹೆಚ್ಚುವರಿ ವಿವರಗಳು" : "Additional Details"}
            </h3>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {extraFields.map(([k, v]) => (
                <div key={k}>
                  <dt className="uppercase text-[10px] text-gray-400">
                    {k.replace(/_/g, " ")}
                  </dt>
                  <dd className="text-sm text-gray-800 dark:text-slate-100 whitespace-pre-line">
                    {Array.isArray(v) ? v.join(", ") : String(v)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {/* FOOTER: OFFICIAL WEBSITE BUTTON + HELP MODAL + SOURCE */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-200 dark:border-slate-700">
          {applyUrl ? (
            <div className="flex flex-col items-start gap-1.5">
              <a
                href={applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#E86A24] hover:bg-[#d15917] text-white text-sm font-bold shadow-sm transition"
              >
                <span>
                  {isKannada
                    ? "ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್‌ಗೆ ಭೇಟಿ ನೀಡಿ"
                    : "Visit Official Website / Apply"}
                </span>
                <span>↗</span>
              </a>

              <PortalHelpModal
                url={applyUrl}
                schemeTitle={title}
                isKannada={isKannada}
              />
            </div>
          ) : (
            <span />
          )}

          {sourceText && (
            <p className="text-xs text-gray-500 dark:text-slate-400">
              {isKannada ? "ಮೂಲ: " : "Source: "}
              {sourceText}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------------- SCHEME CARD GRID ---------------------- */

function SchemeGrid({ items, isKannada, onSelect }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((full, i) => {
        const title = isKannada
          ? full.name_kn || full.name_en
          : full.name_en || "";

        const short =
          (isKannada ? full.description_kn : full.description_en) ||
          full.short_desc_en ||
          "";

        return (
          <button
            key={full.name_en || i}
            onClick={() => onSelect(full)}
            className="bg-white dark:bg-[#1E293B] rounded-2xl shadow-subtle border border-black/10 dark:border-slate-700 p-4 text-left hover:shadow-lg transition"
          >
            <p className="font-bold text-gray-900 dark:text-white">{title}</p>

            <p className="text-sm text-gray-600 dark:text-slate-300 mt-1">
              {short.slice(0, 80)}...
            </p>
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------- MAIN DASHBOARD ---------------------- */

export default function DashboardScreen() {
  const { user, loadingUser } = useAuth();
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const isKannada = lang === "kn";

  const [selectedScheme, setSelectedScheme] = useState(null);

  const rawInterestTag = String(user?.interest_tag || "").trim();

  /* ---------------------- 1. Profile-Based Recommendations (Occupation, Gender, Caste, Card, Age) ---------------------- */
  const schemes = useMemo(() => {
    if (!user) return [];

    const occ = String(user.occupation || "").toLowerCase().trim();
    const socialCat = String(user.social_category || "").toLowerCase().trim();
    const income = String(user.income_bracket || "").toLowerCase().trim(); // BPL / APL card
    const gender = String(user.gender || "").toLowerCase().trim();
    const disability = String(user.disability || "").toLowerCase().trim();
    const age = Number(user.age) || 0;

    const occTerms = OCCUPATION_TERMS[occ] || (occ ? [occ] : []);

    return [...allSchemes]
      .filter((s) => passesDemographicFilters(s, { gender, socialCat, age }))
      .map((s) => {
        const coreText = [
          s.name_en,
          s.name_kn,
          s.category_en,
          s.category_kn,
          s.department_en,
          s.department_kn,
          s.description_en,
          s.description_kn,
          s.eligibility_en,
          s.eligibility_kn,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        let score = 0;

        // 1. PRIMARY PRIORITY: Occupation (+10 points)
        if (occTerms.length > 0 && occTerms.some((term) => coreText.includes(term))) {
          score += 10;
        }

        // 2. DISABILITY MATCH (+5 points)
        if (
          disability &&
          disability !== "none" &&
          (coreText.includes("disability") ||
            coreText.includes("disabled") ||
            coreText.includes("ಅಂಗವಿಕಲ"))
        ) {
          score += 5;
        }

        // 3. DEMOGRAPHIC RANKING: Caste, Card (BPL/APL), Gender (+2 points each)
        if (socialCat && socialCat !== "general" && coreText.includes(socialCat)) {
          score += 2;
        }
        if (income && coreText.includes(income)) {
          score += 2;
        }
        if (
          gender === "female" &&
          (coreText.includes("woman") ||
            coreText.includes("women") ||
            coreText.includes("ಮಹಿಳೆ"))
        ) {
          score += 2;
        }

        return { s, score };
      })
      .filter((item) => (occTerms.length > 0 ? item.score >= 10 : item.score > 0))
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((item) => item.s);
  }, [user]);

  /* ---------------------- 2. Tagname-Based Recommendations (Separate Section) ---------------------- */
  const tagSchemes = useMemo(() => {
    if (!user || !rawInterestTag) return [];

    const socialCat = String(user.social_category || "").toLowerCase().trim();
    const income = String(user.income_bracket || "").toLowerCase().trim();
    const gender = String(user.gender || "").toLowerCase().trim();
    const age = Number(user.age) || 0;

    // Expand tag keywords (uses OCCUPATION_TERMS if tag matches a known keyword like "farmer" or "student")
    const rawWords = rawInterestTag
      .toLowerCase()
      .split(/[\s,]+/)
      .filter((w) => w.length > 1);

    const expandedTerms = new Set(rawWords);
    for (const w of rawWords) {
      if (OCCUPATION_TERMS[w]) {
        OCCUPATION_TERMS[w].forEach((syn) => expandedTerms.add(syn));
      }
    }
    const tagTerms = [...expandedTerms];
    if (tagTerms.length === 0) return [];

    const alreadyShownNames = new Set(schemes.map((s) => s.name_en));

    return [...allSchemes]
      .filter((s) => !alreadyShownNames.has(s.name_en))
      .filter((s) => passesDemographicFilters(s, { gender, socialCat, age }))
      .map((s) => {
        const coreText = [
          s.name_en,
          s.name_kn,
          s.category_en,
          s.category_kn,
          s.department_en,
          s.department_kn,
          s.description_en,
          s.description_kn,
          s.eligibility_en,
          s.eligibility_kn,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        let score = 0;
        if (tagTerms.some((term) => coreText.includes(term))) {
          score += 10;
        }
        if (socialCat && socialCat !== "general" && coreText.includes(socialCat)) {
          score += 2;
        }
        if (income && coreText.includes(income)) {
          score += 2;
        }

        return { s, score };
      })
      .filter((item) => item.score >= 10)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((item) => item.s);
  }, [user, rawInterestTag, schemes]);

  if (loadingUser) {
    return (
      <div className="p-8 text-center text-gray-600 dark:text-slate-300">
        {isKannada ? "ಲೋಡ್ ಆಗುತ್ತಿದೆ..." : "Loading dashboard..."}
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-6 text-center">
        {isKannada ? "ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಆಗಿ." : "Please login."}
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 lg:mx-20">
      <div className="flex flex-col gap-y-12">
        {/* GREETING */}
        <h1 className="text-4xl font-extrabold tracking-tight">
          {isKannada ? "ನಮಸ್ಕಾರ," : "Namaste,"} {user.full_name || user.username}
        </h1>

        {/* ---------------------- 1. RECOMMENDED SCHEMES (BY OCCUPATION, GENDER, CASTE, CARD, AGE) ---------------------- */}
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
            <SchemeGrid
              items={schemes}
              isKannada={isKannada}
              onSelect={setSelectedScheme}
            />
          )}
        </section>

        {/* ---------------------- 2. TAGNAME SCHEMES (DYNAMIC HEADLINE) ---------------------- */}
        {rawInterestTag && tagSchemes.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold mb-4">
              {isKannada
                ? `ನಿಮ್ಮ "${rawInterestTag}" ಆಸಕ್ತಿಗೆ ಸಂಬಂಧಿಸಿದ ಯೋಜನೆಗಳು`
                : `Schemes Based on Your "${rawInterestTag}" Interest`}
            </h2>

            <SchemeGrid
              items={tagSchemes}
              isKannada={isKannada}
              onSelect={setSelectedScheme}
            />
          </section>
        )}

        {/* ---------------------- TRAININGS ---------------------- */}
        <section>
          <h2 className="text-2xl font-bold mb-4">
            {isKannada
              ? "ನಿಮ್ಮ ಪ್ರದೇಶದ ತರಬೇತಿಗಳು"
              : "Upcoming Trainings in Your Area"}
          </h2>

          <div className="p-6 bg-white dark:bg-[#1E293B] rounded-2xl shadow-subtle border border-black/10 dark:border-slate-700 text-gray-500 dark:text-slate-400 font-medium">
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

          <div className="p-6 bg-white dark:bg-[#1E293B] rounded-2xl shadow-subtle border border-black/10 dark:border-slate-700 text-gray-500 dark:text-slate-400 font-medium">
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
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <button
              onClick={() => navigate("/chat")}
              className="flex flex-col items-center bg-white dark:bg-[#1E293B] border border-black/10 dark:border-slate-700 p-6 rounded-2xl shadow-subtle hover:shadow-md"
            >
              <span className="material-symbols-outlined text-4xl text-primary">
                forum
              </span>
              <p className="font-bold mt-2">{isKannada ? "ಕೇಳಿ" : "Ask (Chat)"}</p>
            </button>

            <button
              onClick={() => navigate("/finder")}
              className="flex flex-col items-center bg-white dark:bg-[#1E293B] border border-black/10 dark:border-slate-700 p-6 rounded-2xl shadow-subtle hover:shadow-md"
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
              className="flex flex-col items-center bg-white dark:bg-[#1E293B] border border-black/10 dark:border-slate-700 p-6 rounded-2xl shadow-subtle hover:shadow-md"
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