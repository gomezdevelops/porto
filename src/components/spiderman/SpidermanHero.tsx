"use client";

import { useEffect, useRef, useState } from "react";
import { emit } from "@/lib/bus";
import { shootWebAt } from "@/lib/webFx";

const LINES = [
  { text: "Your Friendly", accent: false },
  { text: "Neighborhood\u00a0", accent: false },
  { text: "Developer", accent: true },
];

function WebTypedLine({ text, accent }: { text: string; accent: boolean }) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const [landed, setLanded] = useState<boolean[]>(() => Array(text.length).fill(false));

  useEffect(() => {
    const spans = containerRef.current?.querySelectorAll<HTMLSpanElement>(".sm-wletter");
    if (!spans) return;
    spans.forEach((span) => span.style.setProperty("--r", `${Math.random() * 50 - 25}deg`));
    let cancelled = false;
    let letterIndex = 0;
    spans.forEach((span, i) => {
      if (text[i] === " ") return;
      setTimeout(() => {
        if (cancelled) return;
        const r = span.getBoundingClientRect();
        shootWebAt(r.left + r.width / 2, r.top + r.height / 2);
        setTimeout(() => {
          if (cancelled) return;
          setLanded((prev) => {
            const next = [...prev];
            next[i] = true;
            return next;
          });
        }, 150);
      }, letterIndex * 65);
      letterIndex++;
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <span className={`sm-wline${accent ? " accent" : ""}`} ref={containerRef}>
      {text.split("").map((ch, i) => (
        <span key={i} className={`sm-wletter${landed[i] ? " landed" : ""}`}>
          {ch === " " ? "\u00a0" : ch}
        </span>
      ))}
    </span>
  );
}

function GoblinLane() {
  const laneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lane = laneRef.current!;
    let cancelled = false;
    let timeoutId: ReturnType<typeof setTimeout>;

    function spawnGoblin() {
      const hero = document.getElementById("smHero");
      if (!hero) return;
      const heroH = hero.getBoundingClientRect().height;
      const el = document.createElement("div");
      el.className = "sm-goblin-cameo";
      el.style.top = `${heroH * 0.18 + Math.random() * heroH * 0.35}px`;
      const duration = 9 + Math.random() * 4;
      el.style.animation = `smGoblinFly ${duration}s linear forwards`;
      el.innerHTML = `
        <svg viewBox="0 0 110 56" width="110" height="56">
          <g fill="var(--dim)" opacity="0.9">
            <path d="M5 30 Q30 8 55 26 Q80 8 105 30 Q80 34 55 30 Q30 34 5 30 Z"/>
          </g>
          <g fill="var(--red)">
            <ellipse cx="55" cy="30" rx="10" ry="8"/>
            <path d="M47 24 L44 14 L51 22 Z"/>
            <path d="M63 24 L66 14 L59 22 Z"/>
          </g>
          <g fill="var(--bg)">
            <path d="M49 28 L54 30 L49 32 Z"/>
            <path d="M61 28 L56 30 L61 32 Z"/>
          </g>
        </svg>`;
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        const bubble = document.createElement("div");
        bubble.textContent = "Not today, Gobby.";
        bubble.style.cssText =
          "position:fixed;z-index:9999;pointer-events:none;font-family:\"IBM Plex Mono\",monospace;font-size:.7rem;color:#e8e6da;background:#0d1128;border:1px solid rgba(232,230,218,0.1);padding:4px 9px;border-radius:100px;transform:translate(-50%,-140%);";
        bubble.style.left = `${(e as MouseEvent).clientX}px`;
        bubble.style.top = `${(e as MouseEvent).clientY}px`;
        document.body.appendChild(bubble);
        setTimeout(() => bubble.remove(), 1200);
        el.remove();
      });
      lane.appendChild(el);
      setTimeout(() => el.remove(), duration * 1000 + 200);
    }
    function schedule() {
      const delay = 16000 + Math.random() * 18000;
      timeoutId = setTimeout(() => {
        if (cancelled) return;
        spawnGoblin();
        schedule();
      }, delay);
    }
    timeoutId = setTimeout(schedule, 6000);
    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, []);

  return <div className="sm-goblin-lane" ref={laneRef} aria-hidden="true" />;
}

export default function SpidermanHero() {
  return (
    <section className="sm-hero" id="smHero">
      <style>{`@keyframes smGoblinFly { from{ transform:translateX(0) rotate(-4deg);} 50%{ transform:translateX(calc(50vw)) rotate(3deg);} to{ transform:translateX(calc(100vw + 200px)) rotate(-4deg);} }`}</style>
      <GoblinLane />
      <svg
        className="sm-hero-art"
        viewBox="0 0 200 200"
        fill="none"
        onDoubleClick={() => emit("toggle-wanted-poster")}
      >
        <g stroke="var(--web)" strokeWidth="1" opacity="0.35">
          <circle cx="100" cy="100" r="30" />
          <circle cx="100" cy="100" r="55" />
          <circle cx="100" cy="100" r="80" />
          <line x1="100" y1="20" x2="100" y2="180" />
          <line x1="20" y1="100" x2="180" y2="100" />
          <line x1="35" y1="35" x2="165" y2="165" />
          <line x1="165" y1="35" x2="35" y2="165" />
        </g>
        <g fill="var(--red)">
          <ellipse cx="100" cy="108" rx="26" ry="34" />
          <circle cx="100" cy="66" r="18" />
        </g>
        <g stroke="var(--red)" strokeWidth="4" strokeLinecap="round">
          <path d="M78 100 L30 78" />
          <path d="M76 112 L24 108" />
          <path d="M78 126 L30 140" />
          <path d="M86 138 L48 170" />
          <path d="M122 100 L170 78" />
          <path d="M124 112 L176 108" />
          <path d="M122 126 L170 140" />
          <path d="M114 138 L152 170" />
        </g>
        <g fill="var(--bg)">
          <ellipse cx="92" cy="64" rx="7" ry="4.5" />
          <ellipse cx="108" cy="64" rx="7" ry="4.5" />
        </g>
      </svg>
      <div className="sm-hero-eyebrow">easter egg &middot; unofficial &middot; purely for fun</div>
      <h1>
        {LINES.map((line, i) => (
          <span key={i}>
            <WebTypedLine text={line.text} accent={line.accent} />
            {i < LINES.length - 1 && <br />}
          </span>
        ))}
      </h1>
      <p className="sm-hero-sub">
        Gomez swings through stack traces by day, and occasionally by night too, let&apos;s be honest. No radioactive
        spiders were involved, just a lot of coffee and Stack Overflow tabs.
      </p>
      <div className="sm-hero-hint">
        click anywhere for real webs, <b>double-click the mark above for a surprise</b>
      </div>

      <svg className="sm-skyline" viewBox="0 0 1200 200" preserveAspectRatio="none">
        <g fill="var(--bg2)">
          <rect x="0" y="90" width="60" height="110" />
          <rect x="70" y="60" width="50" height="140" />
          <rect x="130" y="110" width="70" height="90" />
          <rect x="210" y="40" width="45" height="160" />
          <rect x="265" y="80" width="60" height="120" />
          <rect x="335" y="20" width="40" height="180" />
          <rect x="385" y="100" width="80" height="100" />
          <rect x="475" y="55" width="55" height="145" />
          <rect x="540" y="90" width="65" height="110" />
          <rect x="615" y="30" width="45" height="170" />
          <rect x="670" y="70" width="70" height="130" />
          <rect x="750" y="105" width="60" height="95" />
          <rect x="820" y="50" width="50" height="150" />
          <rect x="880" y="85" width="75" height="115" />
          <rect x="965" y="25" width="40" height="175" />
          <rect x="1015" y="95" width="65" height="105" />
          <rect x="1090" y="60" width="55" height="140" />
          <rect x="1155" y="100" width="45" height="100" />
        </g>
      </svg>
    </section>
  );
}
