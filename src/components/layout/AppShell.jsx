import HeaderMain from "./HeaderMain.jsx";
import { Outlet } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext.jsx";

export default function AppShell({ children }) {
  const { isKannada } = useLanguage();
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
            {/* LEFT TEXT */}
            <p className="text-sm font-medium text-text-light/70 dark:text-text-dark/70">
              {isKannada ? "ನಮ್ಮ ಯೋಜನೆ" : "Namma Yojana"}
            </p>

            {/* FOOTER LINKS */}
            <div className="flex gap-6">
              <a
                className="text-sm font-medium hover:text-primary dark:hover:text-primary"
                href="#"
              >
                {isKannada ? "ಗೌಪ್ಯತಾ ನೀತಿ" : "Privacy Policy"}
              </a>

              <a
                className="text-sm font-medium hover:text-primary dark:hover:text-primary"
                href="#"
              >
                {isKannada ? "ಸಂಪರ್ಕಿಸಿ" : "Contact Us"}
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}