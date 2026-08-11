"use client";

import { useEffect, useState } from "react";
import { on } from "@/lib/bus";

const SECRET_WORD = "wakeup";

function launchConfetti() {
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "position:fixed;inset:0;z-index:600;pointer-events:none;";
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d")!;
  const colors = ["#cdfb4f", "#ff4d3d", "#7a5cff", "#111008"];
  const pieces = Array.from({ length: 140 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * canvas.height * 0.5,
    r: 4 + Math.random() * 5,
    c: colors[Math.floor(Math.random() * colors.length)],
    vy: 2 + Math.random() * 3,
    vx: -2 + Math.random() * 4,
    rot: Math.random() * 360,
    vr: -6 + Math.random() * 12,
  }));
  let frames = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.c;
      ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.6);
      ctx.restore();
    });
    frames++;
    if (frames < 160) requestAnimationFrame(draw);
    else canvas.remove();
  }
  draw();
}

export default function DevCommentary() {
  const [devMode, setDevMode] = useState(false);
  const [commentsVisible, setCommentsVisible] = useState(true);
  const [matrixActive, setMatrixActive] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("dev-comments-visible", devMode && commentsVisible);
  }, [devMode, commentsVisible]);

  useEffect(() => {
    const offConfetti = on("launch-confetti", launchConfetti);
    const offMatrixOn = on("matrix-on", () => setMatrixActive(true));
    const offMatrixOff = on("matrix-off", () => setMatrixActive(false));

    console.log("%cSTOP.", "color:#ff4d3d;font-size:34px;font-weight:900;font-family:monospace;");
    console.log("%cThis console is intentionally not empty.", "color:#8b8873;font-size:12px;font-family:monospace;");
    console.log(
      "%cTrigger the Matrix rain (Konami code: \u2191\u2191\u2193\u2193\u2190\u2192\u2190\u2192 b a, or type \"matrix\" in the terminal). Then, while it's raining, type a word.",
      "color:#cdfb4f;font-size:12px;font-family:monospace;",
    );
    console.log("%c(hint: what does one say to Neo?)", "color:#5c5a48;font-size:11px;font-family:monospace;");

    let secretBuffer = "";
    const onKey = (e: KeyboardEvent) => {
      if (document.activeElement && ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
      if (!matrixActive) {
        secretBuffer = "";
        return;
      }
      const k = e.key.toLowerCase();
      if (k.length === 1 && /[a-z]/.test(k)) {
        secretBuffer = (secretBuffer + k).slice(-SECRET_WORD.length);
        if (secretBuffer === SECRET_WORD) {
          secretBuffer = "";
          setDevMode((prev) => {
            if (prev) return prev;
            console.log("%cLayer 3 unlocked: developer commentary mode.", "color:#cdfb4f;font-size:14px;font-family:monospace;");
            console.log(
              "%cInline // comments are now live across the site. Press D to toggle them.",
              "color:#8b8873;font-size:12px;font-family:monospace;",
            );
            return true;
          });
        }
      }
      if (k === "d") setCommentsVisible((v) => !v);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      offConfetti();
      offMatrixOn();
      offMatrixOff();
      window.removeEventListener("keydown", onKey);
    };
  }, [matrixActive]);

  if (!devMode) return null;

  return (
    <div className="dev-badge show">
      <span className="dev-badge-dot" /> dev commentary
      <button onClick={() => setCommentsVisible((v) => !v)}>{commentsVisible ? "ON" : "OFF"}</button>
    </div>
  );
}
