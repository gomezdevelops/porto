"use client";

import { useRef } from "react";
import { scrollToTarget } from "@/lib/smoothScroll";
import { emit } from "@/lib/bus";

const NAV_ITEMS = [
  { href: "#build", label: "What I Do" },
  { href: "#projects", label: "Projects" },
  { href: "#playground", label: "Playground" },
  { href: "#terminal", label: "Terminal" },
  { href: "#contact", label: "Contact" },
];

const SCRAMBLE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function ScrambleLink({ href, label }: { href: string; label: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const frame = useRef<ReturnType<typeof setInterval> | null>(null);

  const onEnter = () => {
    const el = ref.current;
    if (!el) return;
    let iteration = 0;
    if (frame.current) clearInterval(frame.current);
    frame.current = setInterval(() => {
      el.textContent = label
        .split("")
        .map((ch, i) => {
          if (ch === " ") return " ";
          if (i < iteration) return label[i];
          return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        })
        .join("");
      iteration += 0.5;
      if (iteration >= label.length && frame.current) {
        clearInterval(frame.current);
        el.textContent = label;
      }
    }, 28);
  };

  return (
    <a
      ref={ref}
      href={href}
      onMouseEnter={onEnter}
      onClick={(e) => {
        e.preventDefault();
        scrollToTarget(href);
      }}
    >
      {label}
    </a>
  );
}

export default function Header() {
  return (
    <header className="site-header">
      <div className="logo">
        <span className="dot" /> ABIN GOMEZ
      </div>
      <nav className="site-nav">
        <ul>
          {NAV_ITEMS.map((item) => (
            <li key={item.href}>
              <ScrambleLink href={item.href} label={item.label} />
            </li>
          ))}
        </ul>
        <button
          className="pill"
          style={{ marginLeft: 16, cursor: "pointer", border: "1px solid var(--line)", background: "rgba(255,255,255,.5)" }}
          onClick={() => emit("open-cmdk")}
        >
          <span style={{ fontFamily: "var(--font-mono)", fontSize: ".72rem" }}>Search</span>
          <span className="cmdk-kbd" style={{ borderColor: "var(--line)", color: "#8b8873" }}>
            &#8984;K
          </span>
        </button>
      </nav>
    </header>
  );
}
