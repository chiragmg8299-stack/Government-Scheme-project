
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { getStorageKey } from "../../utils/chatStorage";
import { useAuth } from "../../auth/useAuth";

export default function LeftSidebar() {
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const isKannada = lang === "kn";

  const [collapsed, setCollapsed] = useState(false);
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const { user } = useAuth();
  const storageKey = getStorageKey(user?.username);

  // -----------------------------
  // Load chats from localStorage
  // -----------------------------
  const loadChats = () => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) {
        setChats([]);
        setActiveChat(null);
        return;
      }

      const parsed = JSON.parse(raw);

      const savedChats = Array.isArray(parsed.chats) ? parsed.chats : [];
      const savedActive = parsed.activeChatId || (savedChats[0]?.id ?? null);

      setChats(savedChats);
      setActiveChat(savedActive);
    } catch (err) {
      console.error("Error loading chats:", err);
      setChats([]);
      setActiveChat(null);
    }
  };

  useEffect(() => {
    loadChats();
  }, []);

  // -----------------------------
  // Save chat history
  // -----------------------------
  const saveChats = (updatedChats, active) => {
    const payload = {
      chats: updatedChats,
      activeChatId: active ?? activeChat,
    };
    localStorage.setItem(storageKey, JSON.stringify(payload));
    setChats(updatedChats);
    setActiveChat(payload.activeChatId);
  };

  // -----------------------------
  // Create new chat
  // -----------------------------
  const createNewChat = () => {
    const newChat = {
      id: "chat_" + Date.now(),
      title: isKannada ? "ಹೊಸ ಚಾಟ್" : "New Chat",
      createdAt: Date.now(),
      messages: [
        {
          from: "bot",
          type: "text",
          text: "ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಪಂಚಾಯತ್ ಸಹಾಯಕಿ…",
        },
      ],
    };
    const updated = [...chats, newChat];
    saveChats(updated, newChat.id);
    navigate(`/chat?id=${newChat.id}`);

    setActiveChat(newChat.id);
  };

  // -----------------------------
  // Delete chat
  // -----------------------------
  const deleteChat = (id, e) => {
    e.stopPropagation();
    const updated = chats.filter((c) => c.id !== id);
    saveChats(updated);

    if (id === activeChat) {
      if (updated.length > 0) {
        navigate(`/chat/${updated[0].id}`);
        setActiveChat(updated[0].id);
      } else {
        setActiveChat(null);
        navigate("/chat");
      }
    }
  };

  // -----------------------------
  // Open chat
  // -----------------------------
  const openChat = (id) => {
  setActiveChat(id);
  saveChats(chats, id);
  navigate(`/chat?id=${id}`);
};

  return (
    <aside
      className={`hidden fixed top-24 left-6 z-40 lg:block transition-all ${
        collapsed ? "w-20" : "w-72"
      }`}
    >
      <div className="sticky top-28">
        <div className="p-4 bg-white dark:bg-neutral-900 rounded-2xl shadow-soft border border-gray-200 dark:border-neutral-700">
          {/* Header row */}
          <div className="flex items-center justify-between mb-3">
            {!collapsed && (
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-3xl text-primary">
                  forum
                </span>
                <div>
                  <h2 className="font-bold text-text-main dark:text-white">
                    {isKannada ? "ಚಾಟ್ ಇತಿಹಾಸ" : "Chat History"}
                  </h2>
                  <p className="text-sm text-text-subtle dark:text-neutral-400">
                    {isKannada ? "ನಿಮ್ಮ ಇತ್ತೀಚಿನ ಸಂಭಾಷಣೆಗಳು" : "Your recent conversations"}
                  </p>
                </div>
              </div>
            )}

            {/* Collapse toggle */}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-neutral-700"
            >
              <span className="material-symbols-outlined text-neutral-500 dark:text-neutral-400">
                {collapsed ? "history" : "chevron_left"}
              </span>
            </button>
          </div>

          {/* New Chat Button */}
          {!collapsed && (
            <button
              onClick={createNewChat}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg bg-primary text-white hover:bg-primary/90 transition"
            >
              <span className="material-symbols-outlined">add_comment</span>
              {isKannada ? "ಹೊಸ ಚಾಟ್" : "New Chat"}
            </button>
          )}

          {/* Chat list */}
          <div className="mt-4 space-y-1">
            {chats.length === 0 && !collapsed && (
              <p className="text-xs text-center text-neutral-500 dark:text-neutral-400 py-4">
                {isKannada ? "ಯಾವುದೇ ಚಾಟ್ ಸಿಗಲಿಲ್ಲ" : "No chats found"}
              </p>
            )}

            {chats.map((chat) => (
              <div
                key={chat.id}
                onClick={() => openChat(chat.id)}
                className={`group relative flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                  activeChat === chat.id
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-gray-100 dark:hover:bg-neutral-700"
                }`}
              >
                {/* Icon with fill variations */}
                {/* Hide chat icons when collapsed */}
                {!collapsed && (
                  <span
                    className="material-symbols-outlined"
                    style={{
                      fontVariationSettings: `'FILL' ${
                        activeChat === chat.id ? 1 : 0
                      }, 'wght' 400, 'GRAD' 0, 'opsz' 24`,
                    }}
                  >
                    chat_bubble
                  </span>
                )}
                {collapsed && <div className="w-6" />}

                {!collapsed && (
                  <div className="flex flex-col">
                    <p
                      className={`font-medium text-sm ${
                        activeChat === chat.id
                          ? "text-primary"
                          : "text-text-main dark:text-white"
                      }`}
                    >
                      {chat.title}
                    </p>

                    {chat.lastMessage && (
                      <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate max-w-[150px]">
                        {chat.lastMessage}
                      </p>
                    )}
                  </div>
                )}

                {/* Delete icon visible ONLY on hover */}
                {!collapsed && (
                  <button
                    onClick={(e) => deleteChat(chat.id, e)}
                    className="absolute right-2 opacity-0 group-hover:opacity-100 transition p-1 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30"
                  >
                    <span className="material-symbols-outlined text-red-500">
                      delete
                    </span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
