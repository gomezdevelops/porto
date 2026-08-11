"use client";

import { useEffect, useRef, useState } from "react";
import { scrollToTarget } from "@/lib/smoothScroll";
import { emit, on } from "@/lib/bus";

interface CmdItem {
  tag: "go" | "do" | "link";
  label: string;
  hint: string;
  action: () => void;
}

function fuzzyMatch(q: string, text: string): boolean {
  const query = q.toLowerCase();
  const t = text.toLowerCase();
  if (!query) return true;
  let qi = 0;
  for (let i = 0; i < t.length && qi < query.length; i++) {
    if (t[i] === query[qi]) qi++;
  }
  return qi === query.length;
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const items: CmdItem[] = [
    { tag: "go", label: "Top", hint: "jump to hero", action: () => scrollToTarget("#top", 0, 1.2) },
    { tag: "go", label: "What I Do", hint: "jump to section", action: () => scrollToTarget("#build", -20, 1.2) },
    { tag: "go", label: "Projects", hint: "jump to section", action: () => scrollToTarget("#projects", -20, 1.2) },
    { tag: "go", label: "Playground", hint: "shader, pathfinder, commit heatmap", action: () => scrollToTarget("#playground", -20, 1.2) },
    { tag: "go", label: "Terminal", hint: "jump to section", action: () => scrollToTarget("#terminal", -20, 1.2) },
    { tag: "go", label: "Contact", hint: "jump to section", action: () => scrollToTarget("#contact", -20, 1.2) },
    { tag: "do", label: "Play Snake", hint: "opens the game", action: () => emit("open-snake") },
    { tag: "do", label: "Toggle Matrix Rain", hint: "konami easter egg", action: () => emit("toggle-matrix") },
    {
      tag: "do",
      label: "Copy Email",
      hint: "gomezdevelops@gmail.com",
      action: () => {
        navigator.clipboard?.writeText("gomezdevelops@gmail.com").catch(() => {});
      },
    },
    { tag: "do", label: "Print / Save as PDF", hint: "opens a clean resume layout", action: () => window.print() },
    { tag: "link", label: "Open GitHub", hint: "github.com/gomezdevelops", action: () => window.open("https://github.com/gomezdevelops", "_blank") },
    { tag: "link", label: "Open LinkedIn", hint: "linkedin.com/in/abingomez", action: () => window.open("https://www.linkedin.com/in/abingomez/", "_blank") },
    {
      tag: "link",
      label: "Email Abin",
      hint: "mailto",
      action: () => window.location.assign("mailto:gomezdevelops@gmail.com"),
    },
  ];

  const filtered = items.filter((it) => fuzzyMatch(query, it.label) || fuzzyMatch(query, it.hint));

  const openPalette = () => {
    setOpen(true);
    setQuery("");
    setActive(0);
    setTimeout(() => inputRef.current?.focus(), 60);
  };
  const closePalette = () => setOpen(false);

  useEffect(() => {
    const offOpen = on("open-cmdk", openPalette);
    const offClose = on("close-cmdk", closePalette);
    const offToggle = on("toggle-cmdk", () => (open ? closePalette() : openPalette()));
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) closePalette();
        else openPalette();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      offOpen();
      offClose();
      offToggle();
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const runItem = (item: CmdItem) => {
    closePalette();
    item.action();
  };

  return (
    <div className={`cmdk-overlay${open ? " open" : ""}`} onClick={(e) => e.target === e.currentTarget && closePalette()}>
      <div className="cmdk-panel">
        <div className="cmdk-input-row">
          <svg viewBox="0 0 24 24" fill="none" stroke="#8b8873" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.3-4.3" />
          </svg>
          <input
            ref={inputRef}
            className="cmdk-input"
            type="text"
            placeholder="Jump to a section, project, or action..."
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") closePalette();
              else if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(filtered.length - 1, a + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(0, a - 1));
              } else if (e.key === "Enter" && filtered[active]) {
                runItem(filtered[active]);
              }
            }}
          />
          <span className="cmdk-kbd">esc</span>
        </div>
        <div className="cmdk-list">
          {filtered.length === 0 ? (
            <div className="cmdk-empty">no matches - try a different search</div>
          ) : (
            filtered.map((item, i) => (
              <div
                key={item.label}
                className={`cmdk-item${i === active ? " active" : ""}`}
                onMouseMove={() => setActive(i)}
                onClick={() => runItem(item)}
              >
                <span className="cmdk-item-main">
                  {item.label}
                  <span className="cmdk-item-tag">{item.hint}</span>
                </span>
                <span className="cmdk-item-tag">{item.tag}</span>
              </div>
            ))
          )}
        </div>
        <div className="cmdk-footer">
          <span>
            <span className="cmdk-kbd">&#8593;</span>
            <span className="cmdk-kbd">&#8595;</span> navigate
          </span>
          <span>
            <span className="cmdk-kbd">&#9166;</span> select
          </span>
          <span>
            <span className="cmdk-kbd">esc</span> close
          </span>
        </div>
      </div>
    </div>
  );
}
