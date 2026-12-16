// src/screens/ChatScreen.jsx
import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import AnswerCard from "../components/ui/AnswerCard.jsx";
import { useAuth } from "../auth/useAuth.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import SCHEMES from "../data/samaj_kalyan_vibhag_clean_typed.json";

// Right sidebar used in layout
import RightSidebar from "../components/layout/RightSidebar.jsx";

const API_BASE = import.meta.env.VITE_API_BASE ?? "http://127.0.0.1:8000";
const API_URL = `${API_BASE}/ask`;
const STORAGE_KEY_BASE = "ps_chats_v1";

const WELCOME_MESSAGE = {
  from: "bot",
  type: "text",
  text: "ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಯೋಜನಾ ಮಿತ್ರ. ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಮಾತನಾಡಿ ಅಥವಾ ಬರೆದು ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಕೇಳಬಹುದು.",
};

const GREETING_SET = new Set([
  "hi",
  "hii",
  "hello",
  "hlo",
  "helo",
  "hey",
  "namaste",
  "namaskara",
  "ಹಲೋ",
  "ನಮಸ್ಕಾರ",
  "ಹಾಯ್",
]);

function isGreeting(txt) {
  return GREETING_SET.has(
    String(txt || "")
      .trim()
      .toLowerCase()
      .replace(/[!.,?]+$/g, "")
  );
}

function createNewChat() {
  return {
    id: `chat_${Date.now()}`,
    title: "New chat",
    createdAt: Date.now(),
    messages: [WELCOME_MESSAGE],
  };
}

function formatBotHtml(raw) {
  if (!raw) return "";
  const str = String(raw);
  // If backend already returned HTML tags, keep as-is
  if (/<(p|ul|ol|li|div|strong|br|h[1-4])\b/i.test(str)) return str;

  const inlineBold = (line, underline = true) =>
    line.replace(
      /\*\*([^*]+)\*\*/g,
      underline
        ? '<strong class="font-semibold underline decoration-[#135D3B]/50 dark:decoration-emerald-400/60 underline-offset-2">$1</strong>'
        : '<strong class="font-semibold">$1</strong>'
    );

  const lines = str.split("\n");
  const out = [];
  let inList = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      continue;
    }

    if (/^(\*|-|•)\s+/.test(line)) {
      if (!inList) {
        out.push(
          '<ul class="list-disc pl-5 space-y-1.5 my-1.5 marker:text-[#135D3B] dark:marker:text-emerald-400">'
        );
        inList = true;
      }
      out.push(`<li>${inlineBold(line.replace(/^(\*|-|•)\s+/, ""), true)}</li>`);
      continue;
    }

    if (inList) {
      out.push("</ul>");
      inList = false;
    }

    if (/^#{1,4}\s+/.test(line)) {
      out.push(
        `<p class="font-bold text-[#135D3B] dark:text-emerald-400 underline decoration-[#135D3B]/60 dark:decoration-emerald-400/60 underline-offset-4 mt-2.5 mb-1">${inlineBold(
          line.replace(/^#{1,4}\s+/, ""),
          false
        )}</p>`
      );
    } else if (/^([0-9]+|[೦-೯]+)\.\s+/.test(line)) {
      out.push(
        `<p class="font-bold text-[#1B406B] dark:text-sky-300 underline decoration-[#E86A24]/60 dark:decoration-orange-400/70 underline-offset-4 mt-3 mb-1">${inlineBold(
          line,
          false
        )}</p>`
      );
    } else if (/^\*\*[^*]+\*\*:?$/.test(line)) {
      out.push(
        `<p class="font-bold text-[#135D3B] dark:text-emerald-400 underline decoration-[#135D3B]/60 dark:decoration-emerald-400/60 underline-offset-4 mt-2.5 mb-1">${line.replace(
          /\*\*/g,
          ""
        )}</p>`
      );
    } else {
      out.push(`<p class="leading-relaxed mb-1">${inlineBold(line, true)}</p>`);
    }
  }

  if (inList) out.push("</ul>");
  return out.join("");
}

/* --------------------- Scheme Details Modal --------------------- */
function SchemeDetailsModal({ scheme, onClose, lang }) {
  if (!scheme) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 flex items-center justify-center px-4">
      <div className="relative bg-white dark:bg-[#1E293B] text-gray-900 dark:text-slate-100 border border-gray-200 dark:border-slate-700 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-2xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
        >
          ✕
        </button>

        <h2 className="text-xl font-bold mb-1">
          {lang === "kn"
            ? scheme.name_kn || scheme.name_en
            : scheme.name_en || scheme.name_hi}
        </h2>
        {scheme.name_en && (
          <p className="text-sm text-gray-600 dark:text-slate-400 mb-2">
            {scheme.name_en}
          </p>
        )}

        <p className="text-xs text-gray-500 dark:text-slate-400 mb-4">
          {scheme.category
            ? (lang === "kn" ? scheme.category_kn : scheme.category_en) + " • "
            : ""}
          {lang === "kn"
            ? scheme.department_kn || ""
            : scheme.department_en || ""}
        </p>

        {lang === "kn" && scheme.description_kn && (
          <div className="mb-3">
            <h3 className="font-semibold text-sm mb-1">ವಿವರಣೆ</h3>
            <p className="text-sm whitespace-pre-line">
              {scheme.description_kn}
            </p>
          </div>
        )}
        {lang === "en" && scheme.description_en && (
          <div className="mb-3">
            <h3 className="font-semibold text-sm mb-1">
              Description (English)
            </h3>
            <p className="text-sm whitespace-pre-line">
              {scheme.description_en}
            </p>
          </div>
        )}
        {(lang === "kn" ? scheme.eligibility_kn : scheme.eligibility_en) && (
          <div className="mb-3">
            <h3 className="font-semibold text-sm mb-1">
              {lang === "kn" ? "ಅರ್ಹತೆ" : "Eligibility"}
            </h3>
            <p className="text-sm whitespace-pre-line">
              {lang === "kn" ? scheme.eligibility_kn : scheme.eligibility_en}
            </p>
          </div>
        )}
        {(lang === "kn" ? scheme.benefit_kn : scheme.benefit_en) && (
          <div className="mb-3">
            <h3 className="font-semibold text-sm mb-1">
              {lang === "kn" ? "ಲಾಭ" : "Benefit"}
            </h3>
            <p className="text-sm whitespace-pre-line">
              {lang === "kn" ? scheme.benefit_kn : scheme.benefit_en}
            </p>
          </div>
        )}
        {(lang === "kn"
          ? scheme.apply_process_kn
          : scheme.apply_process_en) && (
          <div>
            <h3 className="font-semibold text-sm mb-1">
              {lang === "kn" ? "ಅರ್ಜಿ ಸಲ್ಲಿಸುವ ವಿಧಾನ" : "How to apply"}
            </h3>
            <p className="text-sm whitespace-pre-line">
              {lang === "kn"
                ? scheme.apply_process_kn
                : scheme.apply_process_en}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ========================= MAIN SCREEN ========================= */
export default function ChatScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlChatId = searchParams.get("id");
  const { user } = useAuth();
  const { lang } = useLanguage();
  const isKannada = lang === "kn";
  const isLoggedIn = Boolean(user?.username);

  const storageKey = isLoggedIn
    ? `${STORAGE_KEY_BASE}_${user.username}`
    : `${STORAGE_KEY_BASE}_guest`;

  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // Chatbot answer language
  const [uiLang, setUiLang] = useState(lang);

  // Voice features
  const [listening, setListening] = useState(false);
  const [speakingKey, setSpeakingKey] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);
  const audioRef = useRef(null);
  const [voices, setVoices] = useState([]);

  // UI state
  const [selectedScheme, setSelectedScheme] = useState(null);

  useEffect(() => setUiLang(lang), [lang]);

  const activeChat =
    chats.find((c) => c.id === activeChatId) || chats[0] || null;
  const messages = activeChat?.messages || [];

  /* --------------------- Load browser voices --------------------- */
  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    const synth = window.speechSynthesis;

    function loadVoices() {
      const vs = synth.getVoices();
      if (vs && vs.length) setVoices(vs);
    }

    loadVoices();
    synth.onvoiceschanged = loadVoices;
    return () => {
      synth.onvoiceschanged = null;
    };
  }, []);

  /* --------------------- Helpers --------------------- */
  function stripHtml(html) {
    const tmp = document.createElement("div");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  }

  function stripApplyReadMore(html) {
    if (!html) return html;
    return html.replace(/Apply\s*\/\s*Read More[^<]*/gi, "");
  }

  function getSchemeByLabel(label) {
    if (!label) return null;
    const norm = label.replace(/[()]/g, "").trim().toLowerCase();

    return (
      SCHEMES.find((s) => {
        const hi = String(s.name_hi || "").toLowerCase();
        const en = String(s.name_en || "").toLowerCase();
        const kn = String(s.name_kn || "").toLowerCase();
        return (
          hi === norm ||
          en === norm ||
          kn === norm ||
          hi.includes(norm) ||
          en.includes(norm) ||
          kn.includes(norm)
        );
      }) || null
    );
  }

  // For source pills (more lenient)
  function findScheme(label) {
    if (!label) return null;
    const l = label.toLowerCase();
    return (
      SCHEMES.find(
        (s) =>
          (s.name_hi || "").toLowerCase().includes(l) ||
          (s.name_en || "").toLowerCase().includes(l) ||
          (s.name_kn || "").toLowerCase().includes(l)
      ) || null
    );
  }

  /* --------------------- Load chats on mount --------------------- */
  useEffect(() => {
    if (!isLoggedIn) {
      try {
        localStorage.removeItem(`${STORAGE_KEY_BASE}_guest`);
      } catch (_) {}
      const first = createNewChat();
      setChats([first]);
      setActiveChatId(first.id);
      return;
    }

    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        const loaded = (Array.isArray(parsed.chats) ? parsed.chats : []).filter(
          (c) =>
            Array.isArray(c.messages) &&
            c.messages.some((m) => m.from === "user")
        );
        if (loaded.length > 0) {
          setChats(loaded);
          const lastChat = loaded[loaded.length - 1];
          const targetId = urlChatId || parsed.activeChatId;
          const validActive = loaded.some((c) => c.id === targetId)
            ? targetId
            : lastChat.id;
          setActiveChatId(validActive);
          return;
        }
      }
    } catch (err) {
      console.error("Failed to load chats:", err);
    }

    const first = createNewChat();
    setChats([first]);
    setActiveChatId(first.id);
  }, [storageKey, isLoggedIn, urlChatId]);

  /* --------------------- Persist chats --------------------- */
  useEffect(() => {
    if (!isLoggedIn || !chats.length) return;

    const realChats = chats.filter(
      (c) =>
        Array.isArray(c.messages) && c.messages.some((m) => m.from === "user")
    );

    try {
      if (realChats.length === 0) {
        localStorage.removeItem(storageKey);
        return;
      }
      const savedActiveId = realChats.some((c) => c.id === activeChatId)
        ? activeChatId
        : realChats[realChats.length - 1].id;

      localStorage.setItem(
        storageKey,
        JSON.stringify({ chats: realChats, activeChatId: savedActiveId })
      );
    } catch (err) {
      console.error("Failed to save chats:", err);
    }
  }, [chats, activeChatId, storageKey, isLoggedIn]);

  /* --------------------- Voice: Speak answer --------------------- */
  function handleSpeak(msgKey, msg) {
    try {
      // 1) If server audio_url present
      if (msg.audio_url) {
        if (speakingKey === msgKey && audioRef.current) {
          audioRef.current.pause();
          audioRef.current.currentTime = 0;
          audioRef.current = null;
          setSpeakingKey(null);
          return;
        }

        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.currentTime = 0;
        }

        const audio = new Audio(
          msg.audio_url.startsWith("http")
            ? msg.audio_url
            : `${API_BASE}${msg.audio_url}`
        );
        audioRef.current = audio;
        setSpeakingKey(msgKey);

        audio.onended = () => {
          setSpeakingKey((curr) => (curr === msgKey ? null : curr));
          audioRef.current = null;
        };

        audio.play().catch((err) => {
          console.error("Failed to play TTS audio:", err);
          setSpeakingKey(null);
        });
        return;
      }

      // 2) Browser TTS fallback
      if (typeof window === "undefined" || !window.speechSynthesis) {
        alert(
          isKannada
            ? "ನಿಮ್ಮ ಬ್ರೌಸರ್ ಧ್ವನಿ ಸೌಲಭ್ಯವನ್ನು ಬೆಂಬಲಿಸುವುದಿಲ್ಲ."
            : "Your browser doesn't support TTS."
        );
        return;
      }

      if (speakingKey === msgKey) {
        window.speechSynthesis.cancel();
        setSpeakingKey(null);
        return;
      }

      const plainText = stripHtml(msg.text || "");
      if (!plainText.trim()) return;

      const utterance = new SpeechSynthesisUtterance(plainText);
      const hasKannada = /[\u0c80-\u0cff]/.test(plainText);
      const synth = window.speechSynthesis;

      let selectedVoice = null;

      if (msg.lang === "en" && !hasKannada) {
        utterance.lang = "en-IN";
        selectedVoice =
          voices.find((v) => v.lang?.toLowerCase().startsWith("en-in")) ||
          voices.find((v) => v.lang?.toLowerCase().startsWith("en")) ||
          null;
      } else {
        utterance.lang = "kn-IN";
        selectedVoice =
          voices.find((v) => v.lang?.toLowerCase().startsWith("kn")) ||
          voices.find((v) => v.lang?.toLowerCase().includes("kn-in")) ||
          null;
      }

      if (selectedVoice) utterance.voice = selectedVoice;

      synth.cancel();
      synth.speak(utterance);
      setSpeakingKey(msgKey);
      utterance.onend = () => setSpeakingKey(null);
    } catch (err) {
      console.error("TTS error:", err);
      setSpeakingKey(null);
    }
  }

  /* --------------------- Copy answer text --------------------- */
  async function handleCopy(msgKey, msg) {
    try {
      const plainText = stripHtml(msg.text || "");
      if (!plainText.trim()) return;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(plainText);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = plainText;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }

      setCopiedKey(msgKey);
      setTimeout(() => {
        setCopiedKey((curr) => (curr === msgKey ? null : curr));
      }, 1500);
    } catch (err) {
      console.error("Copy failed:", err);
      alert(isKannada ? "ನಕಲಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ." : "Copy failed.");
    }
  }

  /* --------------------- Mic / Speech input --------------------- */
  function startListening() {
    try {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

      if (!SpeechRecognition) {
        alert(
          isKannada
            ? "ನಿಮ್ಮ ಬ್ರೌಸರ್ ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಅನ್ನು ಬೆಂಬಲಿಸುವುದಿಲ್ಲ."
            : "Your browser does not support voice input."
        );
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.lang = isKannada ? "kn-IN" : "en-IN";
      recognition.interimResults = false;

      recognition.onstart = () => setListening(true);
      recognition.onend = () => setListening(false);

      recognition.onresult = (event) => {
        const speechText = event.results?.[0]?.[0]?.transcript ?? "";
        if (!speechText) return;
        setInput((prev) =>
          prev ? `${prev.trimEnd()} ${speechText}` : speechText
        );
      };

      recognition.onerror = (err) => {
        console.error("Speech recognition error:", err);
        setListening(false);
        alert(
          (isKannada ? "ಮೈಕ್ ದೋಷ: " : "Mic error: ") + (err?.error ?? "unknown")
        );
      };

      recognition.start();
    } catch (err) {
      console.error("Speech recognition exception:", err);
      setListening(false);
    }
  }

  /* --------------------- Chat management --------------------- */
  function handleNewChat() {
    const nc = createNewChat();
    setChats((prev) => [...prev, nc]);
    setActiveChatId(nc.id);
    setInput("");
    setSpeakingKey(null);
    setCopiedKey(null);
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }

  function handleDeleteChat(chatId, e) {
    e.stopPropagation();
    setChats((prev) => {
      const filtered = prev.filter((c) => c.id !== chatId);
      if (filtered.length === 0) {
        const nc = createNewChat();
        setActiveChatId(nc.id);
        return [nc];
      }
      if (chatId === activeChatId) setActiveChatId(filtered[0].id);
      return filtered;
    });
  }

  function handleSelectChat(chatId) {
    setActiveChatId(chatId);
    setSpeakingKey(null);
    setCopiedKey(null);
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }

  /* --------------------- Send message --------------------- */
  async function sendMessage() {
    const question = input.trim();
    if (!question || loading) return;
    if (!activeChatId || !activeChat) return;

    const prevMessages = messages || [];
    const historyForBackend = prevMessages.slice(-6).map((m) => ({
      role: m.from === "user" ? "user" : "assistant",
      content: stripHtml(m.text || ""),
    }));

    const userMeta = user
      ? {
          district: user.district || null,
          block: user.block || null,
          village_code: user.village_code || null,
          age: user.age || null,
          gender: user.gender || null,
          interest_tag: user.interest_tag || null,
          disability: user.disability || null,
          occupation: user.occupation || null,
          income_bracket: user.income_bracket || null,
          social_category: user.social_category || null,
        }
      : null;

    const userMsg = { from: "user", type: "text", text: question };
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === activeChatId
          ? {
              ...chat,
              title:
                chat.title === "New chat" ||
                (isGreeting(chat.title) && !isGreeting(question))
                  ? question.length > 30
                    ? question.slice(0, 30) + "..."
                    : question
                  : chat.title,
              messages: [...chat.messages, userMsg],
            }
          : chat
      )
    );

    setInput("");
    setLoading(true);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          ui_lang: uiLang,
          mode: "auto",
          history: historyForBackend,
          user_meta: userMeta,
        }),
      });

      if (!res.ok)
        throw new Error(`API error: ${res.status} ${res.statusText}`);

      const data = await res.json();
      const responseHtml = stripApplyReadMore(
        data.message || data.response || ""
      );
      const sources = Array.isArray(data.sources) ? data.sources : [];
      const cards = Array.isArray(data.cards) ? data.cards : [];
      const audioUrl = data.audio_url || null;

      let botMsg;
      if (cards.length > 0) {
        botMsg = {
          from: "bot",
          type: "answer+cards",
          text: responseHtml,
          cards,
          lang: uiLang,
          sources,
          audio_url: audioUrl,
        };
      } else {
        botMsg = {
          from: "bot",
          type: "answer",
          text: responseHtml,
          sources,
          lang: uiLang,
          audio_url: audioUrl,
        };
      }

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === activeChatId
            ? { ...chat, messages: [...chat.messages, botMsg] }
            : chat
        )
      );
    } catch (err) {
      console.error(err);
      const errorMsg = {
        from: "bot",
        type: "text",
        text: isKannada
          ? "ಕ್ಷಮಿಸಿ, ಸರ್ವರ್‌ಗೆ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
          : "Sorry, couldn't connect to the server. Please try again later.",
      };
      setChats((prev) =>
        prev.map((chat) =>
          chat.id === activeChatId
            ? { ...chat, messages: [...chat.messages, errorMsg] }
            : chat
        )
      );
    } finally {
      setLoading(false);
    }
  }

  if (!activeChat) return null;

  // Simple grouping for "Today" / "Yesterday" in sidebar (visual only)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const todayChats = chats.filter((c) => {
    const d = new Date(c.createdAt);
    d.setHours(0, 0, 0, 0);
    return d.getTime() === today.getTime();
  });

  const yesterdayChats = chats.filter((c) => {
    const d = new Date(c.createdAt);
    d.setHours(0, 0, 0, 0);
    return d.getTime() === yesterday.getTime();
  });

  const otherChats = chats.filter(
    (c) => !todayChats.includes(c) && !yesterdayChats.includes(c)
  );

  // Static two-column grid (left + center)
  const gridCols = "grid-cols-1 md:grid-cols-[260px_1fr]";

  /* ======================= UI LAYOUT ======================= */
  return (
    <>
      <div className="flex h-screen w-full flex-col bg-background-light dark:bg-background-dark font-display text-text-light dark:text-text-dark overflow-hidden">
        {/* ================= MAIN CONTENT GRID ================= */}
        <main
          className={`grid flex-1 overflow-hidden ${gridCols} gap-x-4 transition-[grid-template-columns] duration-200`}
        >
          {/* =============== LEFT COLUMN (Chat List) =============== */}
          <aside className="flex flex-col border-r border-black/10 dark:border-white/10 p-2 bg-background-light dark:bg-background-dark overflow-hidden">
            <div className="p-2 flex items-center gap-2 overflow-y-auto">
              <button
                onClick={handleNewChat}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg h-10 bg-primary px-4 text-sm font-bold text-white hover:bg-primary/90"
              >
                <span className="material-symbols-outlined text-xl">add</span>
                <span>New chat</span>
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-2 py-3">
              {todayChats.length > 0 && (
                <div>
                  <h3 className="px-2 text-xs font-semibold uppercase text-text-subtle-light dark:text-text-subtle-dark">
                    Today
                  </h3>
                  <ul className="mt-1 flex flex-col gap-1">
                    {todayChats.map((chat) => (
                      <li key={chat.id}>
                        <button
                          onClick={() => handleSelectChat(chat.id)}
                          className={`group flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                            chat.id === activeChatId
                              ? "bg-primary/10 dark:bg-primary/20 text-primary dark:text-green-300 font-medium"
                              : "text-text-light dark:text-text-dark hover:bg-black/5 dark:hover:bg-white/5"
                          }`}
                        >
                          <span className="material-symbols-outlined text-base text-text-subtle-light">
                            chat_bubble
                          </span>
                          <span className="flex-1 truncate">{chat.title}</span>
                          <span
                            className="material-symbols-outlined text-[16px] text-red-400 opacity-0 group-hover:opacity-100"
                            onClick={(e) => handleDeleteChat(chat.id, e)}
                          >
                            delete
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {yesterdayChats.length > 0 && (
                <div>
                  <h3 className="px-2 text-xs font-semibold uppercase text-text-subtle-light dark:text-text-subtle-dark">
                    Yesterday
                  </h3>
                  <ul className="mt-1 flex flex-col gap-1">
                    {yesterdayChats.map((chat) => (
                      <li key={chat.id}>
                        <button
                          onClick={() => handleSelectChat(chat.id)}
                          className={`group flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                            chat.id === activeChatId
                              ? "bg-primary/10 dark:bg-primary/20 text-primary dark:text-green-300 font-medium"
                              : "text-text-light dark:text-text-dark hover:bg-black/5 dark:hover:bg-white/5"
                          }`}
                        >
                          <span className="material-symbols-outlined text-base text-text-subtle-light">
                            chat_bubble
                          </span>
                          <span className="flex-1 truncate">{chat.title}</span>
                          <span
                            className="material-symbols-outlined text-[16px] text-red-400 opacity-0 group-hover:opacity-100"
                            onClick={(e) => handleDeleteChat(chat.id, e)}
                          >
                            delete
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {otherChats.length > 0 && (
                <div>
                  <h3 className="px-2 text-xs font-semibold uppercase text-text-subtle-light dark:text-text-subtle-dark">
                    Older
                  </h3>
                  <ul className="mt-1 flex flex-col gap-1">
                    {otherChats.map((chat) => (
                      <li key={chat.id}>
                        <button
                          onClick={() => handleSelectChat(chat.id)}
                          className={`group flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                            chat.id === activeChatId
                              ? "bg-primary/10 dark:bg-primary/20 text-primary dark:text-green-300 font-medium"
                              : "text-text-light dark:text-text-dark hover:bg-black/5 dark:hover:bg-white/5"
                          }`}
                        >
                          <span className="material-symbols-outlined text-base text-text-subtle-light">
                            chat_bubble
                          </span>
                          <span className="flex-1 truncate">{chat.title}</span>
                          <span
                            className="material-symbols-outlined text-[16px] text-red-400 opacity-0 group-hover:opacity-100"
                            onClick={(e) => handleDeleteChat(chat.id, e)}
                          >
                            delete
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>

          {/* =============== CENTER COLUMN (Chat Interface) =============== */}
          <div className="flex flex-col bg-white/50 dark:bg-black/20 overflow-hidden">
            {/* Chat Header (conversation title + bot language toggle) */}
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-black/10 dark:border-white/10 px-4">
              <h2 className="font-semibold truncate">
                {activeChat?.title || "Yojana Mithra"}
              </h2>
              <div className="flex items-center gap-2 text-xs">
                <button
                  onClick={() => setUiLang("kn")}
                  className={`rounded-full h-8 px-3 font-bold border text-xs ${
                    uiLang === "kn"
                      ? "bg-primary text-white border-primary"
                      : "bg-black/5 dark:bg-white/5 text-text-subtle-light dark:text-text-subtle-dark border-transparent"
                  }`}
                >
                  ಕನ್ನಡ
                </button>
                <button
                  onClick={() => setUiLang("en")}
                  className={`rounded-full h-8 px-3 font-bold border text-xs ${
                    uiLang === "en"
                      ? "bg-primary text-white border-primary"
                      : "bg-black/5 dark:bg-white/5 text-text-subtle-light dark:text-text-subtle-dark border-transparent"
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            {/* Message Area – only this scrolls now */}
            <div className="flex-1 space-y-6 overflow-y-auto p-4 md:p-6">
              {messages.map((msg, idx) => {
                const msgKey = `${activeChatId}-${idx}`;

                // USER MESSAGE
                if (msg.from === "user") {
                  const initial = (user?.username || "U")
                    .charAt(0)
                    .toUpperCase();
                  return (
                    <div
                      key={msgKey}
                      className="flex items-end justify-end gap-3"
                    >
                      <div className="flex w-full max-w-3xl flex-col items-end gap-1">
                        <p className="text-xs text-text-subtle-light dark:text-text-subtle-dark">
                          {isKannada ? "ನೀವು" : "You"}
                        </p>
                        <p className="rounded-2xl rounded-br-lg bg-primary px-4 py-2.5 text-base text-white">
                          {msg.text}
                        </p>
                      </div>
                      <div className="size-9 shrink-0 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                        {initial}
                      </div>
                    </div>
                  );
                }

                // BOT: ANSWER + CARDS
                if (msg.type === "answer+cards") {
                  return (
                    <div key={msgKey} className="flex items-end gap-3">
                      <div className="size-9 shrink-0 rounded-full bg-primary/20 flex items-center justify-center">
                        <div className="size-6 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold">
                          Y
                        </div>
                      </div>

                      <div className="flex w-full flex-col items-start gap-1">
                        <p className="text-xs text-text-subtle-light dark:text-text-subtle-dark">
                          Yojana Mithra
                        </p>

                        {msg.text && (
                          <div className="rounded-2xl rounded-bl-lg bg-bot-bubble-light dark:bg-bot-bubble-dark px-4 py-2.5 text-base text-text-light dark:text-text-dark">
                            <div
                              dangerouslySetInnerHTML={{
                                __html: formatBotHtml(msg.text),
                              }}
                            />
                          </div>
                        )}

                        <div className="mt-2 w-full max-w-xl">
                          <AnswerCard>
                            <div className="flex items-center justify-end gap-1 border-b border-black/10 dark:border-white/10 px-3 py-1.5">
                              <button
                                onClick={() => handleSpeak(msgKey, msg)}
                                className="flex size-7 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-text-subtle-light dark:text-text-subtle-dark"
                              >
                                {speakingKey === msgKey ? (
                                  <span className="material-symbols-outlined text-base">
                                    stop
                                  </span>
                                ) : (
                                  <span className="material-symbols-outlined text-base">
                                    volume_up
                                  </span>
                                )}
                              </button>
                              <button
                                onClick={() => handleCopy(msgKey, msg)}
                                className="flex size-7 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-text-subtle-light dark:text-text-subtle-dark"
                              >
                                <span className="material-symbols-outlined text-base">
                                  content_copy
                                </span>
                              </button>
                              {copiedKey === msgKey && (
                                <span className="text-[10px] text-gray-500">
                                  {isKannada ? "ನಕಲಿಸಲಾಗಿದೆ" : "Copied"}
                                </span>
                              )}
                            </div>

                            <div className="p-4 space-y-2">
                              {msg.cards?.map((c, i) => {
                                const label = c.title_hi || c.title;
                                const hasData = getSchemeByLabel(label);
                                if (!hasData) return null;

                                return (
                                  <button
                                    key={i}
                                    onClick={() => setSelectedScheme(hasData)}
                                    className="w-full text-left rounded-2xl bg-card-light dark:bg-card-dark border border-black/10 dark:border-white/10 px-3 py-2 hover:bg-black/5 dark:hover:bg-white/5 transition cursor-pointer"
                                  >
                                    <div className="text-sm font-semibold text-text-light dark:text-text-dark">
                                      {c.title}
                                    </div>
                                    {c.subtitle && (
                                      <div className="text-[11px] text-text-subtle-light dark:text-text-subtle-dark mt-0.5">
                                        {c.subtitle}
                                      </div>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </AnswerCard>
                        </div>
                      </div>

                      {msg.sources?.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {msg.sources.map((s, i) => {
                            const label =
                              lang === "kn"
                                ? s.name_kn || s.name_en
                                : s.name_en || s.name_hi;
                            const hasData = findScheme(label);
                            if (!hasData) return null;
                            return (
                              <button
                                key={i}
                                onClick={() => setSelectedScheme(hasData)}
                                className="px-3 py-1 bg-green-50 border border-green-200 text-green-700 text-[10px] rounded-full hover:bg-green-100"
                              >
                                {label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                // BOT: NORMAL ANSWER / TEXT
                if (msg.type === "answer" || msg.type === "text") {
                  return (
                    <div key={msgKey} className="flex items-end gap-3">
                      <div className="size-9 shrink-0 rounded-full bg-primary/20 flex items-center justify-center">
                        <div className="size-6 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold">
                          Y
                        </div>
                      </div>

                      <div className="flex w-full flex-col items-start gap-1">
                        <p className="text-xs text-text-subtle-light dark:text-text-subtle-dark">
                          Yojana Mithra
                        </p>

                        <AnswerCard>
                          <div className="flex items-center justify-end gap-1 border-b border-black/10 dark:border-white/10 px-3 py-1.5">
                            <button
                              onClick={() => handleSpeak(msgKey, msg)}
                              className="flex size-7 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-text-subtle-light dark:text-text-subtle-dark"
                            >
                              {speakingKey === msgKey ? (
                                <span className="material-symbols-outlined text-base">
                                  stop
                                </span>
                              ) : (
                                <span className="material-symbols-outlined text-base">
                                  volume_up
                                </span>
                              )}
                            </button>
                            <button
                              onClick={() => handleCopy(msgKey, msg)}
                              className="flex size-7 items-center justify-center rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-text-subtle-light dark:text-text-subtle-dark"
                            >
                              <span className="material-symbols-outlined text-base">
                                content_copy
                              </span>
                            </button>
                            {copiedKey === msgKey && (
                              <span className="text-[10px] text-gray-500">
                                {isKannada ? "ನಕಲಿಸಲಾಗಿದೆ" : "Copied"}
                              </span>
                            )}
                          </div>

                          <div
                            className="p-4 text-sm leading-relaxed text-text-light dark:text-slate-100"
                            dangerouslySetInnerHTML={{
                              __html: formatBotHtml(msg.text),
                            }}
                          />

                          {msg.sources?.length > 0 && (
                            <div className="border-t border-black/10 dark:border-white/10 px-4 py-3 flex flex-wrap gap-2">
                              {msg.sources.map((s, i) => {
                                const label =
                                  lang === "kn"
                                    ? s.name_kn || s.name_en
                                    : s.name_en || s.name_hi;
                                const hasData = findScheme(label);
                                if (!hasData) return null;
                                return (
                                  <button
                                    key={i}
                                    onClick={() => setSelectedScheme(hasData)}
                                    className="px-3 py-1 bg-green-50 border border-green-200 text-green-700 text-[10px] rounded-full hover:bg-green-100"
                                  >
                                    {label}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </AnswerCard>
                      </div>
                    </div>
                  );
                }

                // Fallback
                return (
                  <div key={msgKey} className="flex items-end gap-3">
                    <div className="size-9 shrink-0 rounded-full bg-primary/20 flex items-center justify-center">
                      <div className="size-6 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold">
                        Y
                      </div>
                    </div>
                    <div className="flex w-full flex-col items-start gap-1">
                      <p className="text-xs text-text-subtle-light dark:text-text-subtle-dark">
                        Yojana Mithra
                      </p>
                      <p className="rounded-2xl rounded-bl-lg bg-bot-bubble-light dark:bg-bot-bubble-dark px-4 py-2.5 text-base text-text-light dark:text-text-dark">
                        {msg.text}
                      </p>
                    </div>
                  </div>
                );
              })}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-slate-300">
                  <div className="size-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                  <span>{isKannada ? "ಯೋಚಿಸುತ್ತಿದೆ..." : "Thinking…"}</span>
                </div>
              )}
            </div>

            {/* Fixed Chat Input Footer (center column bottom) */}
            <div className="shrink-0 border-t border-black/10 dark:border-white/10 px-4 py-3 bg-background-light dark:bg-background-dark">
              <div className="relative flex items-center">
                <button
                  onClick={startListening}
                  className="absolute left-2 flex size-8 items-center justify-center rounded-full hover:bg-black/10 dark:hover:bg-white/10"
                >
                  {listening ? (
                    <span className="material-symbols-outlined text-text-subtle-light dark:text-text-subtle-dark">
                      stop
                    </span>
                  ) : (
                    <span className="material-symbols-outlined text-text-subtle-light dark:text-text-subtle-dark">
                      mic
                    </span>
                  )}
                </button>

                <textarea
                  rows={1}
                  className="w-full resize-none rounded-xl border-0 bg-black/5 dark:bg-white/5 py-2.5 pl-12 pr-12 text-base focus:ring-2 focus:ring-primary"
                  placeholder={
                    isKannada
                      ? "ನಿಮ್ಮ ಪ್ರಶ್ನೆಯನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ..."
                      : "Ask your question..."
                  }
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                />

                <button
                  onClick={sendMessage}
                  disabled={loading || !input.trim()}
                  className="absolute right-2 flex size-8 items-center justify-center rounded-full bg-primary text-white hover:bg-primary/90 disabled:opacity-50"
                >
                  <span className="material-symbols-outlined">send</span>
                </button>
              </div>
              {listening && (
                <div className="mt-1 text-[11px] text-green-700 dark:text-emerald-400">
                  🎙️{" "}
                  {isKannada
                    ? "ನಿಮ್ಮ ಮಾತನ್ನು ಕೇಳುತ್ತಿದ್ದೇನೆ..."
                    : "I'm listening..."}
                </div>
              )}
            </div>
          </div>

          {/* =============== RIGHT COLUMN (Global RightSidebar) =============== */}
          <aside className="flex flex-col border-l border-black/10 dark:border-white/10 bg-background-light dark:bg-background-dark overflow-y-auto px-3 py-4">
            <div className="max-w-xs mx-auto w-full">
              {null}
            </div>
          </aside>
        </main>
      </div>

      {/* Scheme Modal */}
      {selectedScheme && (
        <SchemeDetailsModal
          scheme={selectedScheme}
          lang={lang}
          onClose={() => setSelectedScheme(null)}
        />
      )}
    </>
  );
}