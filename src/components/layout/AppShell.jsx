// src/components/layout/AppShell.jsx
import { useState } from "react";
import HeaderMain from "./HeaderMain.jsx";
import { Outlet } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext.jsx";

export default function AppShell({ children }) {
  const { isKannada } = useLanguage();
  const [showAbout, setShowAbout] = useState(false);
  const [showContact, setShowContact] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      {/* HEADER */}
      <HeaderMain />

      {/* MAIN CONTENT (min-h-screen pushes footer below the first screen) */}
      <main className="flex-1 min-h-screen bg-background-light dark:bg-background-dark transition-colors">
        {children || <Outlet />}
      </main>

      {/* FOOTER */}
      <footer className="w-full flex justify-center border-t border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark text-text-light dark:text-text-dark">
        <div className="w-full max-w-6xl px-4 py-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            {/* LEFT TEXT WITH RIGHT-SIDE HOVER POPUP */}
            <div
              className="relative flex items-center"
              onMouseEnter={() => setShowAbout(true)}
              onMouseLeave={() => setShowAbout(false)}
            >
              <p className="text-sm font-medium text-text-light/70 dark:text-text-dark/70 cursor-pointer hover:text-primary dark:hover:text-primary transition-colors">
                {isKannada ? "ನಮ್ಮ ಯೋಜನೆ" : "Namma Yojana"}
              </p>

              {/* Outer wrapper uses pl-3 (padding, not margin) as an invisible hover bridge */}
              {showAbout && (
                <div className="absolute left-full top-1/2 -translate-y-1/2 z-50 pl-3">
                  <div className="w-64 sm:w-80 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#2d2d2d] px-3.5 py-2.5 text-xs text-gray-700 dark:text-gray-200 shadow-lg">
                    {isKannada
                      ? "ನಿಮ್ಮ ಅರ್ಹತೆಗೆ ತಕ್ಕಂತೆ ಕರ್ನಾಟಕ ಮತ್ತು ಕೇಂದ್ರ ಸರ್ಕಾರದ ಯೋಜನೆಗಳನ್ನು ಸುಲಭವಾಗಿ ಹುಡುಕಿ, ದಾಖಲೆಗಳ ಪಟ್ಟಿ ನೋಡಿ ಮತ್ತು ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮಾರ್ಗದರ್ಶನ ಪಡೆಯಿರಿ."
                      : "Discover Karnataka & central government schemes tailored to your profile, with document checklists and guided help in English & Kannada."}
                  </div>
                </div>
              )}
            </div>

            {/* FOOTER LINKS */}
            <div className="flex items-center gap-6">
              <a
                className="text-sm font-medium hover:text-primary dark:hover:text-primary transition-colors"
                href="#"
              >
                {isKannada ? "ಗೌಪ್ಯತಾ ನೀತಿ" : "Privacy Policy"}
              </a>

              {/* CONTACT US WITH HOVER POPUP FOR NUMBER */}
              <div
                className="relative"
                onMouseEnter={() => setShowContact(true)}
                onMouseLeave={() => setShowContact(false)}
              >
                <a
                  href="tel:08098976745"
                  className="text-sm font-medium hover:text-primary dark:hover:text-primary transition-colors cursor-pointer"
                >
                  {isKannada ? "ಸಂಪರ್ಕಿಸಿ" : "Contact Us"}
                </a>

                {/* Outer wrapper uses pb-2 (padding, not margin) as an invisible hover bridge */}
                {showContact && (
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 z-50 pb-2">
                    <div className="whitespace-nowrap rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#2d2d2d] px-3 py-1.5 text-xs font-semibold text-gray-800 dark:text-gray-100 shadow-md">
                      080-98976745
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}