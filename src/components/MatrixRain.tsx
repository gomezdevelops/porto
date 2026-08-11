"use client";

import { useEffect, useRef, useState } from "react";
import { emit, on } from "@/lib/bus";

export default function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    const start = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const cols = Math.floor(canvas.width / 16);
      const drops = new Array(cols).fill(1);
      const chars = "\u30a2\u30a4\u30a6\u30a8\u30aa\u30ab\u30ad\u30af\u30b1\u30b301ABIN GOMEZ";
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = setInterval(() => {
        ctx.fillStyle = "rgba(13,12,8,0.08)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "#9be600";
        ctx.font = "15px monospace";
        drops.forEach((y, i) => {
          const ch = chars[Math.floor(Math.random() * chars.length)];
          ctx.fillText(ch, i * 16, y * 16);
          if (y * 16 > canvas.height && Math.random() > 0.975) drops[i] = 0;
          drops[i]++;
        });
      }, 45);
    };
    const stop = () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    const offToggle = on("toggle-matrix", () => {
      setActive((prev) => {
        const next = !prev;
        emit(next ? "matrix-on" : "matrix-off");
        if (next) start();
        else stop();
        return next;
      });
    });

    let konamiIndex = 0;
    const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    const onKey = (e: KeyboardEvent) => {
      if (document.activeElement && ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
      if (e.key === konami[konamiIndex]) {
        konamiIndex++;
        if (konamiIndex === konami.length) {
          emit("toggle-matrix");
          konamiIndex = 0;
        }
      } else {
        konamiIndex = e.key === konami[0] ? 1 : 0;
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      offToggle();
      window.removeEventListener("keydown", onKey);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return <canvas ref={canvasRef} className={`matrix-canvas${active ? " on" : ""}`} />;
}
