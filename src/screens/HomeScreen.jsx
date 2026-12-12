import { useNavigate } from "react-router-dom";
import {
  EyeIcon,
  GlobeAltIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";
import { useLanguage } from "../context/LanguageContext.jsx";
import img from '../assets/panchayati-raj.png';

export default function HomeScreen() {
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const isKannada = lang === "kn";

  return (
    <div className="font-display text-text-light dark:text-text-dark flex flex-col items-center transition-colors duration-300">
      <div className="w-full max-w-6xl px-4 py-10 md:py-20 flex flex-col gap-20">

        {/* ---------------------------------------------------
           HERO SECTION
        --------------------------------------------------- */}
        <div className="flex flex-col gap-10 md:flex-row md:items-center">

          {/* LEFT SIDE TEXT */}
          <div className="flex w-full flex-col gap-6 md:w-1/2 animate-fadeIn">
            <div className="flex flex-col gap-2 text-left">

              <h1 className="text-4xl md:text-5xl font-black leading-tight tracking-tight">
                {isKannada ? (
                  <>
                    ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಪಂಚಾಯತ್ ಸಹಾಯಕಿ. <br />
                    {/* <span className="text-primary dark:text-primary/80">
                      Namaste! I am your Panchayat Sahayika.
                    </span> */}
                  </>
                ) : (
                  <>
                    Namaste! I am your Panchayat Sahayika. <br />
                    {/* <span className="text-primary dark:text-primary/80">
                      Your trusted village information guide.
                    </span> */}
                  </>
                )}
              </h1>

              <h2 className="mt-5 text-base font-normal leading-normal text-gray-700 dark:text-gray-300">
                {isKannada
                  ? "ಗ್ರಾಮದ ಯೋಜನೆಗಳು, ಸೇವೆಗಳು ಮತ್ತು ಸೌಲಭ್ಯಗಳ ಮಾಹಿತಿಯನ್ನು ಸುಲಭವಾಗಿ ತಿಳಿಯಲು — ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಮೂಲಗಳಿಂದ ನೇರವಾಗಿ ಮಾಹಿತಿ ನೀಡುವ ನಿಮ್ಮ ವಿಶ್ವಾಸಾರ್ಹ ಡಿಜಿಟಲ್ ಸಹಾಯಕಿ."
                  : "Your simple and trustworthy digital companion to understand village schemes, services, and facilities—direct from official government sources."}
              </h2>

            </div>

            {/* CTA BUTTONS */}
            <div className="flex flex-wrap gap-3 mt-6">
              <button
                onClick={() => navigate("/chat")}
                className="
                  flex h-12 px-5 items-center justify-center rounded-lg 
                  bg-primary text-white text-base font-bold 
                  shadow-[0_4px_12px_rgba(0,0,0,0.1)]
                  hover:shadow-[0_6px_16px_var(--primary)]
                  hover:-translate-y-[2px] active:translate-y-[1px]
                  active:brightness-90
                  transition-all duration-300
                "
              >
                {isKannada ? "ಪ್ರಾರಂಭಿಸಿ" : "Get Started"}
              </button>

              <button
                onClick={() => navigate("/register")}
                className="
                  flex h-12 px-5 items-center justify-center rounded-lg
                  bg-transparent text-primary ring-1 ring-primary-light font-bold
                  hover:bg-primary hover:text-white
                  hover:shadow-[0_6px_16px_var(--primary)]
                  hover:-translate-y-[2px] active:translate-y-[1px]
                  transition-all duration-300
                "
              >
                {isKannada ? "ನೋಂದಣಿ ಮಾಡಿ" : "Register Now"}
              </button>
            </div>
          </div>

          {/* RIGHT SIDE IMAGE */}
    <div className="w-full md:w-1/2">
      <div
        className="
          aspect-square ml-20 w-2/3 rounded-2xl bg-cover bg-center bg-no-repeat shadow-soft
          transform transition-all duration-300
        "
        style={{
          backgroundImage: `url(${img})`,
        }}
      />
    </div>
        </div>

        {/* ---------------------------------------------------
           OUR SERVICES
        --------------------------------------------------- */}
        <div>
          <h2 className="text-2xl font-bold tracking-tight pb-3 pt-10">
            {isKannada ? "ಮುಖ್ಯ ಸೇವೆಗಳು" : "Our Services"}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services(isKannada).map((s, i) => (
              <div
                key={i}
                onClick={() => navigate(s.route)}
                className="
                  cursor-pointer flex flex-col gap-4 rounded-2xl border 
                  border-border-light dark:border-border-dark 
                  bg-card-light dark:bg-card-dark p-6 shadow-soft
                  hover:shadow-[0_6px_16px_var(--primary)] hover:-translate-y-1 hover:border-primary/40
                  active:scale-[0.99] transition-all duration-300 backdrop-blur-sm
                "
              >
                <div className="text-primary text-4xl">{s.icon}</div>

                <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-bold text-primary dark:text-primary/80">
                    {s.label}
                  </h3>
                  <p className="text-sm font-bold">{s.title}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ---------------------------------------------------
           OUR MISSION
        --------------------------------------------------- */}
        <div className="pt-16 pb-10">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            {isKannada ? "ನಮ್ಮ ಬದ್ಧತೆ" : "Our Mission"}
          </h1>

          <p className="max-w-3xl text-base leading-relaxed text-gray-700 dark:text-gray-300">
            {isKannada
              ? "ತಂತ್ರಜ್ಞಾನದ ಮೂಲಕ ಗ್ರಾಮದ ಪ್ರತಿಯೊಬ್ಬರಿಗೂ ಸರಿಯಾದ ಮತ್ತು ಸರಳ ಮಾಹಿತಿ ತಲುಪಿಸುವುದು ನಮ್ಮ ಗುರಿ."
              : "Our mission is to bridge the information gap between citizens and their panchayat using technology."}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            {mission(isKannada).map((m, index) => (
              <div
                key={index}
                className="
                  flex flex-col gap-4 rounded-2xl border border-border-light dark:border-border-dark
                  bg-card-light dark:bg-card-dark p-6 shadow-soft
                  hover:shadow-[0_6px_16px_var(--primary)] hover:-translate-y-1 transition-all duration-300
                "
              >
                <span className="material-symbols-outlined text-primary dark:text-green-300 text-3xl">
                  {m.icon}
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-lg font-bold">{m.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    {m.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

/* ---------------- DATA (Dynamic based on language) ---------------- */

const services = (isKannada) => [
  {
    icon: "💬",
    label: isKannada ? "ಪ್ರಶ್ನೆ ಕೇಳಿ (ಚಾಟ್)" : "Ask a Question",
    title: isKannada ? "ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಬರೆಯಿರಿ" : "Type your query",
    desc: isKannada
      ? "ಸರಿಯಾದ ಯೋಜನೆ ಅಥವಾ ಸೇವೆಯನ್ನು ಹುಡುಕಲು ನಾವು ನಿಮಗೆ ಸಹಾಯ ಮಾಡುತ್ತೇವೆ."
      : "We help you reach the right scheme or service.",
    route: "/chat",
  },
  {
    icon: "🔍",
    label: isKannada ? "ಯೋಜನೆಗಳು / ಸೇವೆಗಳು / ಕಾರ್ಯಕ್ರಮಗಳು" : "Schemes & Services",
    title: isKannada ? "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ" : "Browse government schemes",
    desc: isKannada
      ? "ವರ್ಗ, ಸ್ಥಳ ಮತ್ತು ಅರ್ಹತೆಯ ಆಧಾರದ ಮೇಲೆ ಹುಡುಕಿ."
      : "Filter by category, location, and eligibility.",
    route: "/finder",
  },
  {
    icon: "🏠",
    label: isKannada ? "ನನ್ನ ಪಂಚಾಯತ್" : "My Panchayat",
    title: isKannada ? "ಗ್ರಾಮ ಪಂಚಾಯತ್ ಪ್ರೊಫೈಲ್" : "Village Panchayat Profile",
    desc: isKannada
      ? "ನಿಮ್ಮ ಗ್ರಾಮದ ಸಂಪರ್ಕಗಳು ಮತ್ತು ವಿವರಗಳು."
      : "Quick access to your village details.",
    route: "/my-panchayat",
  },
];

const mission = (isKannada) => [
  {
    icon: "visibility",
    title: isKannada ? "ಪಾರದರ್ಶಕತೆ" : "Transparency",
    body: isKannada
      ? "ಎಲ್ಲ ಮಾಹಿತಿಯೂ ಸ್ಪಷ್ಟವಾಗಿ ಮತ್ತು ಸರಳವಾಗಿ."
      : "Making information clear and simple.",
  },
  {
    icon: "language",
    title: isKannada ? "ಸುಲಭ ಲಭ್ಯತೆ" : "Accessibility",
    body: isKannada
      ? "ಪ್ರತಿಯೊಬ್ಬರಿಗೂ ಬಳಸಲು ಸುಲಭವಾದ ಸಾಧನಗಳು."
      : "Tools that everyone can use.",
  },
  {
    icon: "groups",
    title: isKannada ? "ಸಬಲೀಕರಣ" : "Empowerment",
    body: isKannada
      ? "ಆಡಳಿತದಲ್ಲಿ ಭಾಗವಹಿಸಲು ನಾಗರಿಕರನ್ನು ಪ್ರೋತ್ಸಾಹಿಸುವುದು."
      : "Helping citizens participate in governance.",
  },
];
