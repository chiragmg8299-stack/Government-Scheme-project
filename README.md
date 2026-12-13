# **Namma Yojana (ನಮ್ಮ ಯೋಜನೆ) — Karnataka Welfare Scheme & AI Assistant Portal**

A bilingual (**English + Kannada**) web portal and AI assistant (**Yojana Mithra / ಯೋಜನಾ ಮಿತ್ರ**) built to help citizens and rural communities in Karnataka discover government welfare schemes, check eligibility, view required documents and submission offices, and get voice-enabled AI guidance.

---

## **Table of Contents**

1. [Overview](#overview)
2. [Key Features](#key-features)
3. [Project Structure](#project-structure)
4. [How to Run Locally](#how-to-run-locally)
5. [Scheme Dataset & Document Readiness](#scheme-dataset--document-readiness)
6. [API Endpoints](#api-endpoints)
7. [Roadmap / Coming Soon](#roadmap--coming-soon)

---

## **Overview**

**Namma Yojana** brings Karnataka state welfare schemes and programmes into one accessible, bilingual interface powered by a **React + Vite + Tailwind CSS** frontend and a **FastAPI + SQLite** backend:

- **101 Karnataka Schemes & Programmes** stored in `samaj_kalyan_vibhag_clean_typed.json` with English and Kannada fields.
- **Yojana Mithra AI Chatbot** supporting text and voice queries (`SpeechRecognition` + `edge-tts`) in Kannada and English.
- **Personalized Recommendations** based on user profile (district, taluk/block, village code, age, gender, occupation, income bracket, and social category).
- **Document & Submission Guidance** detailing exact documents required and where to submit/verify them (Seva Sindhu, Grama One, Karnataka One, Bangalore One, Nadakacheri, or Taluk offices).

---

## **Key Features**

- **Bilingual Interface (English ↔ ಕನ್ನಡ):** Instant language switching across navigation, dashboards, scheme modals, and AI chat responses.
- **Schemes & Programmes Finder (`FinderScreen.jsx`):**
  - Search across scheme names, descriptions, eligibility, benefits, and required documents.
  - Filter by **Type** (Scheme / Programme), **Main Category** (with broad Agriculture/Farmer grouping), and **Department**.
  - Structured modal displaying Eligibility, Benefits, **Documents Required** checklist, **Where to Submit Documents**, and clickable **Official Website / Apply** links.
- **Yojana Mithra Chatbot (`ChatScreen.jsx`):**
  - Interactive Kannada & English AI responses with underlined headings, bullet points, and clickable scheme source cards.
  - Voice input (`kn-IN` / `en-IN`) and audio playback via `edge-tts` (with browser TTS fallback).
  - Persistent chat history in `localStorage` for logged-in users (guest sessions are not stored).
- **Personalized Dashboard (`DashboardScreen.jsx`):** Profile-matched scheme recommendations and quick access to local governance tools.
- **Light & Night Modes:** Warm Cream / Forest Green / Saffron light theme (`#FDF8EC`, `#135D3B`, `#E86A24`) and Deep Slate night mode (`#0F172A`, `#1E293B`).

---

## **Project Structure**

```text
Government-Scheme-project/
├── backend/
│   ├── services/
│   │   ├── answer.py                         # Response generation & LLM integration
│   │   ├── search.py                         # Scheme search & matching
│   │   └── text_utils.py                     # Text cleaning & formatting helpers
│   ├── utils/
│   │   └── nlp_normalize.py                  # Query normalization
│   ├── app.py                                # FastAPI entry point (auth, schemes, chat, voice TTS)
│   ├── samaj_kalyan_vibhag_clean_typed.json  # Backend scheme dataset (101 entries)
│   ├── requirements.txt                      # Python dependencies
│   └── .env                                  # Local API keys & config (do not commit)
│
├── public/
│   ├── namma-yojana-hero.jpg                 # Home page hero illustration
│   └── vite.svg
│
├── src/
│   ├── auth/
│   │   └── useAuth.jsx                       # Authentication & user profile context
│   ├── components/
│   │   ├── layout/                           # AppShell, HeaderMain, Sidebars
│   │   └── ui/                               # AnswerCard, FloatingChatButton, LanguageToggle, etc.
│   ├── context/
│   │   └── LanguageContext.jsx               # Global English / Kannada state
│   ├── data/
│   │   └── samaj_kalyan_vibhag_clean_typed.json  # Frontend scheme dataset (101 entries)
│   ├── hooks/
│   │   └── useTheme.jsx                      # Light / Deep Slate dark mode toggle
│   ├── screens/
│   │   ├── HomeScreen.jsx                    # Landing page & hero section
│   │   ├── DashboardScreen.jsx               # Personalized scheme recommendations
│   │   ├── FinderScreen.jsx                  # Schemes & Programmes Finder + detail modal
│   │   ├── ChatScreen.jsx                    # Yojana Mithra AI & voice chat
│   │   ├── LoginScreen.jsx / RegisterScreen.jsx / EditProfileScreen.jsx
│   │   ├── MyPanchayatScreen.jsx
│   │   └── TrainingFinderScreen.jsx          # Coming Soon
│   ├── utils/
│   │   └── chatStorage.js
│   ├── gram_tool.jsx                         # Smart Gram Planning Tool (Coming Soon)
│   ├── App.jsx
│   └── index.css
│
├── tts_output/                               # Generated edge-tts MP3 audio files
├── namma_yojana.db                           # Local SQLite database (users & active_tokens)
├── tailwind.config.cjs                       # Tailwind theme (Light & Deep Slate Dark)
├── postcss.config.cjs
├── vite.config.js
├── package.json
└── README.md
```

---

## **How to Run Locally**

### **1. Backend Setup (FastAPI)**

Activate your Python virtual environment and install dependencies:

```bash
cd backend
pip install -r requirements.txt
```

Create `backend/.env` with your API keys (keep this file untracked in Git):

```env
GROQ_API_KEY=your_groq_api_key
OPENAI_API_KEY=your_openai_api_key
```

Run the backend server (port `8000`):

```bash
uvicorn app:app --host 0.0.0.0 --port 8000 --reload
```

### **2. Frontend Setup (React + Vite)**

In a separate terminal at the project root:

```bash
yarn install
yarn dev
```

Open in your browser:

```text
http://localhost:5173
```

---

## **Scheme Dataset & Document Readiness**

`samaj_kalyan_vibhag_clean_typed.json` contains **101 Karnataka schemes and programmes**, including flagship guarantees and departmental welfare schemes:

- **Gruha Lakshmi** — ₹2,000/month DBT to women heads of households
- **Anna Bhagya** — Food security & ration card assistance for BPL/AAY families
- **Gruha Jyothi** — Free domestic electricity up to 200 units
- **Yuva Nidhi** — Monthly unemployment allowance for graduates and diploma holders
- **Shakti** — Zero-fare travel for women in Karnataka RTC ordinary/express buses
- **Agriculture, Education & Welfare** — Ganga Kalyana, Krishi/Raitha schemes, Vidyasiri, Sandhya Suraksha, Widow & Disability Pensions, Housing, and Self-Employment/Corporation subsidies

Each scheme record includes bilingual fields (`_en` and `_kn`) for name, category, department, description, eligibility, benefit, application process, `documents_required_en/kn`, `document_submission_en/kn`, and `apply_link`.

---

## **API Endpoints**

| Endpoint | Method | Description |
|---|---|---|
| `/health` | `GET` | Backend health check and scheme count |
| `/schemes` | `GET` | List/search Karnataka schemes (`?q=`) |
| `/ask` | `POST` | Yojana Mithra AI response with scheme context, sources, and TTS audio URL |
| `/voice/ask` | `POST` | Audio upload endpoint for voice queries |
| `/auth/register` | `POST` | Register a new user with profile metadata |
| `/auth/login` | `POST` | Authenticate user and issue token |
| `/me` | `GET` / `PUT` | Fetch or update user profile |

**User Profile Fields (`namma_yojana.db` → `users`):** `username`, `full_name`, `district`, `block`, `village_code`, `age`, `gender`, `interest_tag`, `disability`, `occupation`, `income_bracket`, `social_category`.

---

## **Roadmap / Coming Soon**

- **Smart Gram Planning Tool (`src/gram_tool.jsx`)** — Village infrastructure deficit analysis (Coming Soon)
- **Panchayat Training Finder (`src/screens/TrainingFinderScreen.jsx`)** — Panchayat capacity-building & training schedule lookup (Coming Soon)
