// src/screens/FinderScreen.jsx
import React, { useMemo, useState } from "react";
import { useLanguage } from "../context/LanguageContext.jsx";
import RightSidebar from "../components/layout/RightSidebar.jsx";

import SCHEMES from "../data/samaj_kalyan_vibhag_clean_typed.json";

const ALL_SCHEMES = Array.isArray(SCHEMES) ? SCHEMES : SCHEMES?.schemes || [];

/* ---------------------------------------------------
   TYPE NORMALIZATION
--------------------------------------------------- */
function normalizeType(item) {
  const raw = (item?.type || "").toLowerCase();

  if (raw.includes("scheme")) return "scheme";
  if (raw.includes("programme") || raw.includes("program")) return "programme";

  const blob = [
    item?.name_en,
    item?.name_hi,
    item?.name_kn,
    item?.description_en,
    item?.description_hi,
    item?.description_kn,
    item?.category,
    item?.category_kn,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const programmeHints = [
    "programme",
    "program",
    "training",
    "campaign",
    "awareness",
    "workshop",
    "skill",
    "ಕಾರ್ಯಕ್ರಮ",
    "ತರಬೇತಿ",
    "ಅಭಿಯಾನ",
    "ಜಾಗೃತಿ",
    "ಕೌಶಲ್ಯ",
  ];

  const schemeHints = [
    "scheme",
    "yojana",
    "mission",
    "plan",
    "assistance",
    "subsidy",
    "pension",
    "insurance",
    "housing",
    "loan",
    "employment",
    "ಯೋಜನೆ",
    "ಅನುದಾನ",
    "ಕಲ್ಯಾಣ",
  ];

  if (programmeHints.some((k) => blob.includes(k))) return "programme";
  if (schemeHints.some((k) => blob.includes(k))) return "scheme";

  return "scheme";
}

function countByType(list) {
  let scheme = 0,
    programme = 0;
  for (const s of list) {
    const t = normalizeType(s);
    if (t === "programme") programme++;
    else scheme++;
  }
  return { scheme, programme };
}

function formatUrl(url) {
  if (!url) return "";
  const trimmed = String(url).trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

/* ---------------------------------------------------
   MAIN SCREEN
--------------------------------------------------- */
export default function FinderScreen() {
  const { lang } = useLanguage();
  const isKannada = lang === "kn";

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [department, setDepartment] = useState("");
  const [serviceType, setServiceType] = useState("");
  const [selectedScheme, setSelectedScheme] = useState(null);

  /* ---------- Grouped Main Categories & Departments ---------- */
  const { categories, departments } = useMemo(() => {
    const catMap = new Map();
    const deps = new Set();

    ALL_SCHEMES.forEach((s) => {
      const rawEn = String(s.category_en || s.category || "").trim();
      if (rawEn) {
        const mainEn = rawEn.split("/")[0].trim();
        const key = mainEn.toLowerCase();
        if (!catMap.has(key)) {
          const rawKn = String(s.category_kn || "").trim();
          const mainKn = rawKn ? rawKn.split("/")[0].trim() : mainEn;
          catMap.set(key, {
            value: key,
            labelEn: mainEn.charAt(0).toUpperCase() + mainEn.slice(1),
            labelKn: mainKn,
          });
        }
      }

      if (s.department) deps.add(String(s.department).trim());
    });

    return {
      categories: [...catMap.values()].sort((a, b) =>
        a.labelEn.localeCompare(b.labelEn)
      ),
      departments: [...deps].sort(),
    };
  }, []);

  const typeCounts = useMemo(() => countByType(ALL_SCHEMES), []);

  /* ---------- FILTERED RESULTS ---------- */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return ALL_SCHEMES.filter((s) => {
      const searchableBlob = [
        s.name_hi,
        s.name_en,
        s.name_kn,
        s.description_hi,
        s.description_en,
        s.description_kn,
        s.eligibility_kn,
        s.benefit_kn,
        s.apply_process_kn,
        s.category,
        s.category_kn,
        s.department_kn,
        s.category_en,
        s.department,
        s.department_en,
        s.eligibility_en,
        s.benefit_en,
        s.apply_process_en,
        Array.isArray(s.documents_required_en)
          ? s.documents_required_en.join(" ")
          : s.documents_required_en,
        Array.isArray(s.documents_required_kn)
          ? s.documents_required_kn.join(" ")
          : s.documents_required_kn,
        s.document_submission_en,
        s.document_submission_kn,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchQuery = !q ? true : searchableBlob.includes(q);

      const catBlob = [s.category_en, s.category, s.name_en, s.department_en]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchCategory = !category
        ? true
        : category === "agriculture"
        ? catBlob.includes("agri") ||
          catBlob.includes("farmer") ||
          catBlob.includes("krishi") ||
          catBlob.includes("horticulture") ||
          catBlob.includes("irrigation")
        : (s.category_en || s.category || "").toLowerCase().includes(category);

      const dept = s.department || "";
      const t = normalizeType(s);

      return (
        matchQuery &&
        matchCategory &&
        (!department || department === dept) &&
        (!serviceType || t === serviceType)
      );
    });
  }, [query, category, department, serviceType]);

  const hasActive =
    query || category || department || serviceType ? true : false;

  const clearAll = () => {
    setQuery("");
    setCategory("");
    setDepartment("");
    setServiceType("");
  };

  const selectedCategoryLabel = useMemo(() => {
    if (!category) return "";
    const found = categories.find((c) => c.value === category);
    return found ? (isKannada ? found.labelKn : found.labelEn) : category;
  }, [category, categories, isKannada]);

  /* ---------------------------------------------------
     MODAL CONTENT — CLEAN STRUCTURED SINGLE VIEW (ALL JSON DETAILS)
  --------------------------------------------------- */
  const renderDetailsModal = (scheme) => {
    if (!scheme) return null;

    const t_hi =
      scheme.name_hi || scheme.scheme_name_hi || scheme.title_hi || "";
    const t_en =
      scheme.name_en || scheme.scheme_name_en || scheme.title_en || "";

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
      ? scheme.apply_process_kn ||
        scheme.apply_process ||
        scheme.apply_process_en
      : scheme.apply_process_en ||
        scheme.apply_process ||
        scheme.apply_process_kn;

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
        className="
          w-full max-w-3xl
          bg-white dark:bg-[#2a2a2a] 
          rounded-3xl shadow-xl 
          p-6 space-y-4 
          max-h-[85vh]
          overflow-y-auto
        "
      >
        {/* HEADER */}
        <div className="flex items-start justify-between border-b border-gray-200 dark:border-gray-700 pb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {title}
            </h2>
            {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}

            <p className="text-xs text-gray-500 mt-2">
              {[
                normalizeType(scheme) === "programme"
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
            className="text-gray-500 hover:text-gray-700 text-xl"
            onClick={() => setSelectedScheme(null)}
          >
            ✕
          </button>
        </div>

        {/* DESCRIPTION */}
        {descText && (
          <div className="rounded-2xl bg-gray-50 dark:bg-[#1f1f1f] border border-gray-200 dark:border-gray-700 p-4 space-y-1">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#135D3B] dark:text-green-400">
              {isKannada ? "ವಿವರಣೆ" : "Description"}
            </h3>
            <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-line">
              {descText}
            </p>
          </div>
        )}

        {/* DETAILED ELIGIBILITY */}
        {eligText && (
          <div className="rounded-2xl bg-[#FDF8EC] dark:bg-[#1f1f1f] border border-[#E6DEC8] dark:border-gray-700 p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#1B406B] dark:text-blue-300">
              {isKannada ? "ಅರ್ಹತಾ ಮಾನದಂಡಗಳು" : "Detailed Eligibility Criteria"}
            </h3>
            <ul className="list-disc pl-5 text-sm text-gray-800 dark:text-gray-200 space-y-1">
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
            <div className="rounded-2xl bg-emerald-50/60 dark:bg-[#1f1f1f] border border-emerald-200/70 dark:border-gray-700 p-4 space-y-1">
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#135D3B] dark:text-green-400">
                {isKannada ? "ಲಾಭ" : "Benefit"}
              </h3>
              <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-line">
                {benefitText}
              </p>
            </div>
          )}

          {applyText && (
            <div className="rounded-2xl bg-blue-50/50 dark:bg-[#1f1f1f] border border-blue-200/70 dark:border-gray-700 p-4 space-y-1">
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#1B406B] dark:text-blue-300">
                {isKannada ? "ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ವಿಧಾನ" : "Apply Process"}
              </h3>
              <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-line">
                {applyText}
              </p>
            </div>
          )}
        </div>

        {/* DOCUMENTS REQUIRED */}
        {docsList.length > 0 && (
          <div className="rounded-2xl bg-white dark:bg-[#1f1f1f] border border-[#E6DEC8] dark:border-gray-700 p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#135D3B] dark:text-green-400">
              {isKannada ? "ಅಗತ್ಯ ದಾಖಲೆಗಳು" : "Documents Required"}
            </h3>
            <ul className="list-disc pl-5 text-sm text-gray-800 dark:text-gray-200 space-y-1.5">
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
          <div className="rounded-2xl bg-orange-50/70 dark:bg-[#1f1f1f] border border-[#E86A24]/30 dark:border-orange-500/30 p-4 space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wide text-[#E86A24] dark:text-orange-400">
              {isKannada
                ? "ದಾಖಲೆಗಳನ್ನು ಎಲ್ಲಿ ಸಲ್ಲಿಸಬೇಕು (ಆನ್‌ಲೈನ್ ಅರ್ಜಿಯ ನಂತರ / ಪರಿಶೀಲನೆ)"
                : "Where to Submit Documents (After Online Application / Verification)"}
            </h3>
            <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-line leading-relaxed">
              {submissionText}
            </p>
          </div>
        )}

        {/* ANY EXTRA JSON FIELDS */}
        {extraFields.length > 0 && (
          <div className="rounded-2xl bg-gray-50 dark:bg-[#1f1f1f] border border-gray-200 dark:border-gray-700 p-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-gray-600 dark:text-gray-300">
              {isKannada ? "ಹೆಚ್ಚುವರಿ ವಿವರಗಳು" : "Additional Details"}
            </h3>
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {extraFields.map(([k, v]) => (
                <div key={k}>
                  <dt className="uppercase text-[10px] text-gray-400">
                    {k.replace(/_/g, " ")}
                  </dt>
                  <dd className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-line">
                    {Array.isArray(v) ? v.join(", ") : String(v)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {/* FOOTER: OFFICIAL WEBSITE BUTTON + SOURCE */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-200 dark:border-gray-700">
          {applyUrl ? (
            <a
              href={applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="
                inline-flex items-center gap-2 px-6 py-2.5 rounded-full
                bg-[#E86A24] hover:bg-[#d15917] text-white text-sm font-bold
                shadow-sm transition
              "
            >
              <span>
                {isKannada
                  ? "ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್‌ಗೆ ಭೇಟಿ ನೀಡಿ"
                  : "Visit Official Website / Apply"}
              </span>
              <span>↗</span>
            </a>
          ) : (
            <span />
          )}

          {sourceText && (
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {isKannada ? "ಮೂಲ: " : "Source: "}
              {sourceText}
            </p>
          )}
        </div>
      </div>
    );
  };

  /* -----------------
     MAIN UI 
--------------------*/
  return (
    <div className="flex w-full py-10">
      {/* MAIN CONTENT */}
      <main className="w-full mx-14 md:px-8 max-w-5xl">
        {/* PAGE TITLE */}
        <div className="mb-8">
          <h1 className="text-4xl font-black text-gray-900 dark:text-white">
            {isKannada
              ? "ಯೋಜನೆ ಮತ್ತು ಕಾರ್ಯಕ್ರಮಗಳ ಹುಡುಕಾಟ"
              : "Schemes & Programmes Finder"}
          </h1>
          <p className="text-primary dark:text-primary/90 text-base mt-4">
            {isKannada
              ? "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು ಮತ್ತು ಕಾರ್ಯಕ್ರಮಗಳನ್ನು ಹುಡುಕಿ."
              : "Search for government schemes and programmes."}
          </p>
        </div>

        {/* FILTER BAR (STICKY) */}
        <div
          className="
            sticky top-16 z-30
            bg-white dark:bg-[#2a2a2a]/60 backdrop-blur
            border border-black/5 dark:border-white/10
            rounded-2xl shadow-sm p-4 mb-8
          "
        >
          <div className="flex flex-wrap items-end gap-3">
            {/* SEARCH */}
            <div className="relative flex-1 min-w-0 sm:min-w-[220px]">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isKannada ? "ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ…" : "Search schemes…"
                }
                className="
                  w-full h-10 px-3 pr-10
                  rounded-2xl border
                  bg-background-light dark:bg-background-dark
                  border-gray-300 dark:border-gray-700
                  text-sm text-gray-900 dark:text-gray-100
                  focus:ring-2 focus:ring-primary/50
               "
              />
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                search
              </span>
            </div>

            <SelectPill
              label={isKannada ? "ಪ್ರಕಾರ" : "Type"}
              value={serviceType}
              onChange={setServiceType}
              options={[
                { label: isKannada ? "ಯೋಜನೆಗಳು" : "Schemes", value: "scheme" },
                {
                  label: isKannada ? "ಕಾರ್ಯಕ್ರಮ" : "Programmes",
                  value: "programme",
                },
              ]}
            />

            <SelectPill
              label={isKannada ? "ವರ್ಗ" : "Category"}
              value={category}
              onChange={setCategory}
              options={categories.map((c) => ({
                value: c.value,
                label: isKannada ? c.labelKn : c.labelEn,
              }))}
            />

            <SelectPill
              label={isKannada ? "ಇಲಾಖೆ" : "Department"}
              value={department}
              onChange={setDepartment}
              options={departments.map((value) => ({
                value,
                label: isKannada
                  ? ALL_SCHEMES.find((s) => s.department === value)
                      ?.department_kn || value
                  : ALL_SCHEMES.find((s) => s.department === value)
                      ?.department_en || value,
              }))}
            />

            {hasActive && (
              <button
                className="
                  ml-auto text-xs px-4 h-10 rounded-2xl 
                  border border-gray-300 dark:border-gray-600
                "
                onClick={clearAll}
              >
                {isKannada ? "ಅಳಿಸಿ" : "Clear"}
              </button>
            )}
          </div>
        </div>

        {/* SUMMARY */}
        <div className="text-xs text-gray-600 dark:text-gray-400 mb-4">
          {isKannada ? "ಒಟ್ಟು" : "Total"}: {ALL_SCHEMES.length} •{" "}
          {isKannada ? "ತೋರಿಸುತ್ತಿರುವುದು" : "Showing"}: {filtered.length} •{" "}
          {isKannada ? "ಯೋಜನೆಗಳು" : "Schemes"}: {typeCounts.scheme} •{" "}
          {isKannada ? "ಕಾರ್ಯಕ್ರಮ" : "Programmes"}: {typeCounts.programme}
        </div>

        {/* ACTIVE FILTER CHIPS */}
        {hasActive && (
          <div className="flex flex-wrap gap-2 mb-4">
            {query && (
              <Chip>
                {isKannada ? "ಹುಡುಕಾಟ" : "Search"}: “{query}”
              </Chip>
            )}
            {serviceType && (
              <Chip>
                {isKannada ? "ಪ್ರಕಾರ" : "Type"}:{" "}
                {serviceType === "scheme"
                  ? isKannada
                    ? "ಯೋಜನೆ"
                    : "Scheme"
                  : isKannada
                  ? "ಕಾರ್ಯಕ್ರಮ"
                  : "Programme"}
              </Chip>
            )}
            {category && (
              <Chip>
                {isKannada ? "ವರ್ಗ" : "Category"}: {selectedCategoryLabel}
              </Chip>
            )}
            {department && (
              <Chip>
                {isKannada ? "ಇಲಾಖೆ" : "Department"}:{" "}
                {isKannada
                  ? ALL_SCHEMES.find((s) => s.department === department)
                      ?.department_kn
                  : ALL_SCHEMES.find((s) => s.department === department)
                      ?.department_en}
              </Chip>
            )}
          </div>
        )}

        {/* RESULTS GRID */}
        {filtered.length === 0 ? (
          <div
            className="
              bg-white dark:bg-[#2a2a2a]/60
              border border-black/5 dark:border-white/10
              rounded-2xl shadow-sm
             py-16 px-4 text-center
            "
          >
            <span className="material-symbols-outlined text-6xl text-gray-400 dark:text-gray-500 mb-4">
              search
            </span>
            <p className="text-gray-600 dark:text-gray-400 text-sm max-w-md mx-auto">
              {isKannada
                ? "ಯಾವುದೇ ಫಲಿತಾಂಶ ಸಿಗಲಿಲ್ಲ. ಫಿಲ್ಟರ್‌ಗಳನ್ನು ಬದಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
                : "No matching results. Try different filters."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((s, i) => {
              const t_hi = s.name_hi || s.scheme_name_hi || s.title_hi || "";
              const t_en = s.name_en || s.scheme_name_en || s.title_en || "";

              const title = isKannada ? s.name_kn || t_en : t_en || t_hi;
              const desc = isKannada
                ? s.description_kn || "—"
                : s.description_en || "—";

              return (
                <button
                  key={i}
                  onClick={() => setSelectedScheme(s)}
                  className="
                    text-left bg-white dark:bg-[#2a2a2a]/60
                    border border-black/5 dark:border-white/10
                    rounded-2xl shadow-sm
                    px-4 py-3 hover:shadow-md
                    transition
                 "
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">📄</span>
                    <div className="flex-1">
                      <p className="font-semibold text-sm text-gray-900 dark:text-white">
                        {title}
                        {isKannada && t_en && (
                          <span className="text-xs text-gray-500">
                            {" "}
                            / {isKannada ? t_en : t_hi}
                          </span>
                        )}
                      </p>

                      <p className="mt-1 text-[11px] text-gray-600 dark:text-gray-400 line-clamp-2">
                        {desc}
                      </p>

                      <p className="mt-1 text-[10px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        Verified by Namma Yojana
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* MODAL */}
        {selectedScheme && (
          <div
            className="
              fixed inset-0 z-50 bg-black/30 
              flex items-center justify-center
              px-4 backdrop-blur-sm mb-20 scrollbar-hide
            "
            onClick={() => setSelectedScheme(null)}
          >
            <div onClick={(e) => e.stopPropagation()}>
              {renderDetailsModal(selectedScheme)}
            </div>
          </div>
        )}
      </main>

      {/* KEEP RIGHT SIDEBAR */}
      <RightSidebar />
    </div>
  );
}

/* ---------------------------------------------------
     SELECT PILL
--------------------------------------------------- */
function SelectPill({ label, value, onChange, options }) {
  const arr = options.map((o) =>
    typeof o === "string" ? { label: o, value: o } : o
  );

  const selectedObj = arr.find((o) => o.value === value);
  const display = selectedObj ? selectedObj.label : label;

  return (
    <div className="relative">
      <div
        className="
          h-10 px-4 pr-8 rounded-2xl border
          bg-white dark:bg-[#222]
          border-gray-300 dark:border-gray-700
          text-sm flex items-center
        "
      >
        <span
          className={
            value ? "text-gray-900 dark:text-gray-100" : "text-gray-500"
          }
        >
          {display}
        </span>
        <span className="material-symbols-outlined absolute right-2 text-[18px] text-gray-400">
          expand_more
        </span>
      </div>

      <select
        className="absolute inset-0 opacity-0 cursor-pointer"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        <option value="">{label}</option>
        {arr.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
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

/* ---------------------------------------------------
   CHIP
--------------------------------------------------- */
function Chip({ children }) {
  return (
    <span
      className="
        px-3 py-1 rounded-full 
        bg-emerald-50 dark:bg-emerald-900/30
        text-emerald-800 dark:text-emerald-300
        border border-emerald-200 dark:border-emerald-700
        text-xs
      "
    >
      {children}
    </span>
  );
}