"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const SHAPES = [
  { depth: 1.4, top: "14%", left: "8%", extraAnim: "" },
  { depth: 2.2, top: "20%", left: "82%", extraAnim: "spin 14s linear infinite" },
  { depth: 0.8, top: "62%", left: "6%", extraAnim: "" },
  { depth: 1.8, top: "75%", left: "88%", extraAnim: "" },
  { depth: 2.6, top: "42%", left: "48%", extraAnim: "spinRev 20s linear infinite" },
  { depth: 1.1, top: "8%", left: "45%", extraAnim: "" },
  { depth: 1.6, top: "50%", left: "12%", extraAnim: "" },
  { depth: 2.0, top: "86%", left: "35%", extraAnim: "" },
  { depth: 1.3, top: "30%", left: "65%", extraAnim: "" },
];

export default function FloatingShapes() {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const els = wrapRef.current!.querySelectorAll<HTMLElement>(".shape");

    els.forEach((el) => {
      const depth = parseFloat(el.dataset.depth || "1");
      gsap.to(el, {
        y: () => -140 * depth,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 1 },
      });
    });

    const onMove = (e: MouseEvent) => {
      const px = e.clientX / window.innerWidth - 0.5;
      els.forEach((el) => {
        const depth = parseFloat(el.dataset.depth || "1");
        gsap.to(el, { x: px * depth * 22, duration: 1, ease: "power3.out", overwrite: "auto" });
      });
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div className="shapes" ref={wrapRef}>
      <div className="shape" data-depth={SHAPES[0].depth} style={{ top: SHAPES[0].top, left: SHAPES[0].left }}>
        <svg width="70" height="70" viewBox="0 0 70 70">
          <circle cx="35" cy="35" r="32" stroke="var(--ink)" strokeWidth="1.4" fill="none" strokeDasharray="6 6" />
        </svg>
      </div>
      <div
        className="shape"
        data-depth={SHAPES[1].depth}
        style={{ top: SHAPES[1].top, left: SHAPES[1].left, animation: "spin 14s linear infinite" }}
      >
        <svg width="90" height="90" viewBox="0 0 90 90">
          <rect x="10" y="10" width="70" height="70" rx="14" stroke="var(--ink)" strokeWidth="1.4" fill="none" />
        </svg>
      </div>
      <div className="shape" data-depth={SHAPES[2].depth} style={{ top: SHAPES[2].top, left: SHAPES[2].left }}>
        <svg width="46" height="46" viewBox="0 0 46 46">
          <polygon points="23,2 44,40 2,40" stroke="var(--coral)" strokeWidth="1.6" fill="none" />
        </svg>
      </div>
      <div className="shape" data-depth={SHAPES[3].depth} style={{ top: SHAPES[3].top, left: SHAPES[3].left }}>
        <svg width="60" height="60" viewBox="0 0 60 60">
          <circle cx="30" cy="30" r="27" fill="var(--lime)" opacity="0.55" />
        </svg>
      </div>
      <div
        className="shape"
        data-depth={SHAPES[4].depth}
        style={{ top: SHAPES[4].top, left: SHAPES[4].left, animation: "spinRev 20s linear infinite" }}
      >
        <svg width="120" height="120" viewBox="0 0 120 120">
          <rect
            x="20"
            y="20"
            width="80"
            height="80"
            stroke="var(--line)"
            strokeWidth="1"
            fill="none"
            transform="rotate(45 60 60)"
          />
        </svg>
      </div>
      <div className="shape" data-depth={SHAPES[5].depth} style={{ top: SHAPES[5].top, left: SHAPES[5].left }}>
        <svg width="30" height="30" viewBox="0 0 30 30">
          <circle cx="15" cy="15" r="4" fill="var(--violet)" />
        </svg>
      </div>
      <div className="shape" data-depth={SHAPES[6].depth} style={{ top: SHAPES[6].top, left: SHAPES[6].left }}>
        <svg width="80" height="80" viewBox="0 0 80 80">
          <path d="M10 40 Q40 5 70 40 Q40 75 10 40 Z" stroke="var(--ink)" strokeWidth="1.2" fill="none" />
        </svg>
      </div>
      <div className="shape" data-depth={SHAPES[7].depth} style={{ top: SHAPES[7].top, left: SHAPES[7].left }}>
        <svg width="54" height="54" viewBox="0 0 54 54">
          <rect
            x="6"
            y="6"
            width="42"
            height="42"
            stroke="var(--coral)"
            strokeWidth="1.4"
            fill="none"
            transform="rotate(12 27 27)"
          />
        </svg>
      </div>
      <div className="shape" data-depth={SHAPES[8].depth} style={{ top: SHAPES[8].top, left: SHAPES[8].left }}>
        <svg width="20" height="20" viewBox="0 0 20 20">
          <circle cx="10" cy="10" r="9" fill="var(--violet)" />
        </svg>
      </div>
    </div>
  );
}
