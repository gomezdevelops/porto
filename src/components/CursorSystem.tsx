"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  color: string;
}

const PALETTE = ["#cdfb4f", "#ff4d3d", "#7a5cff", "#111008"];
const MAX_PARTICLES = 70;
const CURSOR_LABELS: Record<string, string> = { view: "VIEW", mail: "MAIL", go: "OPEN", call: "CALL" };

export default function CursorSystem() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const isTouch = window.matchMedia("(hover: none)").matches;
    if (isTouch) return;

    document.body.classList.add("custom-cursor-active");

    const dot = dotRef.current!;
    const ring = ringRef.current!;
    const label = labelRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const dotX = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3" });
    const dotY = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3" });
    const ringX = gsap.quickTo(ring, "x", { duration: 0.5, ease: "power3" });
    const ringY = gsap.quickTo(ring, "y", { duration: 0.5, ease: "power3" });

    let particles: Particle[] = [];
    let lastX: number | null = null;
    let lastY: number | null = null;

    const onMove = (e: MouseEvent) => {
      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);

      const vx = lastX === null ? 0 : e.clientX - lastX;
      const vy = lastY === null ? 0 : e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      if (particles.length < MAX_PARTICLES) {
        particles.push({
          x: e.clientX,
          y: e.clientY,
          vx: vx * 0.28 + (Math.random() - 0.5) * 1.6,
          vy: vy * 0.28 + (Math.random() - 0.5) * 1.6,
          r: 2.5 + Math.random() * 3.5,
          life: 1,
          color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        });
      }

      const target = e.target as HTMLElement;
      const cursorEl = target.closest<HTMLElement>("[data-cursor]");
      if (cursorEl) {
        ring.classList.add("active");
        ring.classList.remove("dark");
        label.textContent = CURSOR_LABELS[cursorEl.dataset.cursor ?? ""] ?? "";
      } else if (target.closest("a,.pill,.build-card")) {
        ring.classList.add("dark");
        ring.classList.remove("active");
        label.textContent = "";
      } else {
        ring.classList.remove("active", "dark");
        label.textContent = "";
      }
    };
    window.addEventListener("mousemove", onMove);

    function physicsStep() {
      const n = particles.length;
      for (let i = 0; i < n; i++) {
        const p = particles[i];
        p.vy += 0.025;
        p.vx *= 0.99;
        p.vy *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.012;
        if (p.x - p.r < 0) {
          p.x = p.r;
          p.vx *= -0.7;
        }
        if (p.x + p.r > canvas.width) {
          p.x = canvas.width - p.r;
          p.vx *= -0.7;
        }
        if (p.y - p.r < 0) {
          p.y = p.r;
          p.vy *= -0.7;
        }
        if (p.y + p.r > canvas.height) {
          p.y = canvas.height - p.r;
          p.vy *= -0.7;
        }
      }
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 0.0001;
          const minDist = a.r + b.r;
          if (dist < minDist) {
            const overlap = (minDist - dist) / 2;
            const nx = dx / dist;
            const ny = dy / dist;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;
            const avx = a.vx;
            const avy = a.vy;
            a.vx = b.vx * 0.5;
            a.vy = b.vy * 0.5;
            b.vx = avx * 0.5;
            b.vy = avy * 0.5;
          }
        }
      }
      particles = particles.filter((p) => p.life > 0);
    }

    let raf = 0;
    function loop() {
      physicsStep();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        ctx.globalAlpha = Math.max(p.life, 0) * 0.85;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return () => {
      document.body.classList.remove("custom-cursor-active");
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="trail-canvas" />
      <div ref={dotRef} className="cursor-dot" />
      <div ref={ringRef} className="cursor-ring">
        <span ref={labelRef} />
      </div>
    </>
  );
}
