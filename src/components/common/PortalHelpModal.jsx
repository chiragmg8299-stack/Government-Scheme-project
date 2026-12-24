// src/components/common/PortalHelpModal.jsx
import { useState } from "react";
import { getPortalGuide } from "../../data/portalGuides.js";

export default function PortalHelpModal({
  url,
  schemeTitle = "",
  isKannada = false,
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("login");

  const guide = getPortalGuide(url);
  const title = isKannada ? guide.name.kn : guide.name.en;
  const loginSteps = isKannada ? guide.loginSteps.kn : guide.loginSteps.en;
  const registerSteps = guide.registerSteps
    ? isKannada
      ? guide.registerSteps.kn
      : guide.registerSteps.en
    : null;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setTab("login");
          setOpen(true);
        }}
        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline cursor-pointer"
      >
        <span className="material-symbols-outlined text-[15px]">help</span>
        {isKannada
          ? "ಲಿಂಕ್‌ನಲ್ಲಿ ಯೋಜನೆ ಸಿಗುತ್ತಿಲ್ಲವೇ? ಲಾಗಿನ್ ಮಾಡುವುದು ಹೇಗೆ?"
          : "Can't find it? How to log in & apply"}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#2d2d2d] border border-gray-200 dark:border-gray-700 shadow-xl p-6 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  {title}
                </h3>
                {schemeTitle && (
                  <p className="text-xs text-gray-500 dark:text-gray-300 mt-0.5">
                    {isKannada
                      ? `ಲಾಗಿನ್ ಆದ ನಂತರ "${schemeTitle}" ಎಂದು ಹುಡುಕಿ.`
                      : `After logging in, search for "${schemeTitle}".`}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="text-gray-500 hover:text-gray-800 dark:text-gray-300 dark:hover:text-white"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {registerSteps && (
              <div className="flex gap-2 mb-4 border-b border-gray-200 dark:border-gray-700 pb-2">
                <button
                  type="button"
                  onClick={() => setTab("login")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    tab === "login"
                      ? "bg-primary text-white"
                      : "bg-gray-100 dark:bg-[#1a1a1a] text-gray-700 dark:text-gray-200"
                  }`}
                >
                  {isKannada ? "ಲಾಗಿನ್ & ಅರ್ಜಿ" : "Login & Apply"}
                </button>
                <button
                  type="button"
                  onClick={() => setTab("register")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    tab === "register"
                      ? "bg-primary text-white"
                      : "bg-gray-100 dark:bg-[#1a1a1a] text-gray-700 dark:text-gray-200"
                  }`}
                >
                  {isKannada ? "ಹೊಸ ನೋಂದಣಿ" : "New User Registration"}
                </button>
              </div>
            )}

            <ol className="list-decimal list-inside space-y-2.5 text-sm text-gray-700 dark:text-gray-200">
              {(tab === "register" && registerSteps
                ? registerSteps
                : loginSteps
              ).map((step, i) => (
                <li key={i} className="leading-relaxed">
                  {step}
                </li>
              ))}
            </ol>

            <div className="mt-5 pt-4 border-t border-gray-200 dark:border-gray-700 flex flex-wrap items-center justify-between gap-3">
              {guide.helpdesk ? (
                <p className="text-xs text-gray-500 dark:text-gray-300">
                  {isKannada ? "ಸಹಾಯವಾಣಿ:" : "Helpdesk:"}{" "}
                  <span className="font-semibold">{guide.helpdesk}</span>
                </p>
              ) : (
                <span />
              )}

              <div className="flex gap-2">
                {url && (
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="h-9 px-4 rounded-lg bg-primary text-white text-xs font-semibold flex items-center hover:bg-primary/90"
                  >
                    {isKannada ? "ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ" : "Open Portal"}
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="h-9 px-4 rounded-lg border border-gray-300 dark:border-gray-600 text-xs font-semibold text-gray-700 dark:text-gray-200"
                >
                  {isKannada ? "ಮುಚ್ಚಿ" : "Close"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
