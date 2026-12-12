// src/components/ui/AnswerCard.jsx
import React from "react";

function renderInlineBold(text, underlineBold = false) {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong
          key={i}
          className={`font-semibold text-gray-900 dark:text-white ${
            underlineBold
              ? "underline decoration-[#135D3B]/50 dark:decoration-emerald-400/60 underline-offset-2"
              : ""
          }`}
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function FormattedText({ text }) {
  const lines = String(text).split("\n");
  const blocks = [];
  let listItems = [];

  const flushList = (keyPrefix) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul
          key={`ul-${keyPrefix}`}
          className="list-disc pl-5 space-y-1.5 my-1.5 marker:text-[#135D3B] dark:marker:text-emerald-400"
        >
          {listItems.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInlineBold(item, true)}
            </li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();

    if (!line) {
      flushList(idx);
      return;
    }

    // Bullet points (*, -, •)
    if (/^(\*|-|•)\s+/.test(line)) {
      listItems.push(line.replace(/^(\*|-|•)\s+/, ""));
      return;
    }

    flushList(idx);

    // Markdown headings (### ...)
    if (/^#{1,4}\s+/.test(line)) {
      blocks.push(
        <p
          key={`h-${idx}`}
          className="font-bold text-[#135D3B] dark:text-emerald-400 underline decoration-[#135D3B]/60 dark:decoration-emerald-400/60 underline-offset-4 mt-2.5 mb-1"
        >
          {renderInlineBold(line.replace(/^#{1,4}\s+/, ""))}
        </p>
      );
      return;
    }

    // Numbered scheme/section titles (e.g. "1. **ಗಂಗಾ ಕಲ್ಯಾಣ ಯೋಜನೆ:**" or "೧. ...")
    if (/^([0-9]+|[೦-೯]+)\.\s+/.test(line)) {
      blocks.push(
        <p
          key={`num-${idx}`}
          className="font-bold text-[#1B406B] dark:text-sky-300 underline decoration-[#E86A24]/60 dark:decoration-orange-400/70 underline-offset-4 mt-3 mb-1"
        >
          {renderInlineBold(line)}
        </p>
      );
      return;
    }

    // Standalone bold heading line (e.g. "**ಅಗತ್ಯವಿರುವ ದಾಖಲೆಗಳು:**")
    if (/^\*\*[^*]+\*\*:?$/.test(line)) {
      blocks.push(
        <p
          key={`bhead-${idx}`}
          className="font-bold text-[#135D3B] dark:text-emerald-400 underline decoration-[#135D3B]/60 dark:decoration-emerald-400/60 underline-offset-4 mt-2.5 mb-1"
        >
          {line.replace(/\*\*/g, "")}
        </p>
      );
      return;
    }

    blocks.push(
      <p key={`p-${idx}`} className="leading-relaxed">
        {renderInlineBold(line, true)}
      </p>
    );
  });

  flushList("end");

  return <div className="space-y-1.5">{blocks}</div>;
}

export default function AnswerCard({ children }) {
  return (
    <div className="w-full bg-white dark:bg-[#1E293B] border border-green-100 dark:border-slate-700 rounded-2xl p-3.5 text-sm space-y-2 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-semibold text-[#135D3B] dark:text-emerald-400">
        <span>🤖</span>
        <span>Yojana Mithra</span>
      </div>

      <div className="text-gray-800 dark:text-slate-100 text-xs leading-relaxed">
        {typeof children === "string" ? (
          <FormattedText text={children} />
        ) : (
          children
        )}
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-green-50 dark:border-slate-700/80">
        <span className="text-[10px] text-gray-500 dark:text-slate-400">
          ✅ Verified by Namma Yojana
        </span>
      </div>
    </div>
  );
}