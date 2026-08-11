"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export default function SpiderWebToy() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const router = useRouter();

  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    canvas.width = 120;
    canvas.height = 160;

    const anchor = { x: canvas.width / 2, y: 6 };
    const baseRope = 62;
    let rope = baseRope;
    let theta = 0.3;
    let omega = 0;
    let dragging = false;
    let downClient: { x: number; y: number } | null = null;
    let downTime = 0;
    let startle = 0;
    let lastTime = performance.now();
    const mouseClient = { x: -9999, y: -9999 };

    const ballPos = () => ({ x: anchor.x + rope * Math.sin(theta), y: anchor.y + rope * Math.cos(theta) });
    const canvasPoint = (clientX: number, clientY: number) => {
      const r = canvas.getBoundingClientRect();
      return { x: (clientX - r.left) * (canvas.width / r.width), y: (clientY - r.top) * (canvas.height / r.height) };
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseClient.x = e.clientX;
      mouseClient.y = e.clientY;
      if (dragging) {
        const p = canvasPoint(e.clientX, e.clientY);
        const newTheta = Math.atan2(p.x - anchor.x, p.y - anchor.y);
        omega = (newTheta - theta) * 8;
        theta = newTheta;
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      const p = canvasPoint(e.clientX, e.clientY);
      const b = ballPos();
      if (Math.hypot(p.x - b.x, p.y - b.y) < 24) {
        dragging = true;
        downClient = { x: e.clientX, y: e.clientY };
        downTime = performance.now();
      }
    };
    const onMouseUp = (e: MouseEvent) => {
      if (!dragging) return;
      dragging = false;
      if (downClient) {
        const moved = Math.hypot(e.clientX - downClient.x, e.clientY - downClient.y);
        const elapsed = performance.now() - downTime;
        if (moved < 6 && elapsed < 300) {
          router.push("/spiderman");
        }
      }
    };

    window.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);

    function step(dt: number) {
      if (!dragging) {
        const g = 1700;
        const angAccel = -(g / rope) * Math.sin(theta);
        omega += angAccel * dt;
        omega *= 0.995;
        theta += omega * dt;
      }
      const b = ballPos();
      const rect = canvas.getBoundingClientRect();
      const screenX = rect.left + b.x * (rect.width / canvas.width);
      const screenY = rect.top + b.y * (rect.height / canvas.height);
      const dist = Math.hypot(mouseClient.x - screenX, mouseClient.y - screenY);
      const targetStartle = !dragging && dist < 55 ? 1 : 0;
      startle += (targetStartle - startle) * 0.15;
      rope = baseRope - startle * 24;
    }

    let raf = 0;
    function draw() {
      const now = performance.now();
      const dt = Math.min(0.032, (now - lastTime) / 1000);
      lastTime = now;
      step(dt);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const b = ballPos();
      const shake = startle > 0.3 ? (Math.random() - 0.5) * startle * 3 : 0;

      ctx.strokeStyle = "rgba(17,16,8,0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(anchor.x, anchor.y);
      ctx.lineTo(b.x + shake, b.y);
      ctx.stroke();
      ctx.fillStyle = "#111008";
      ctx.beginPath();
      ctx.arc(anchor.x, anchor.y, 2.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#111008";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 4; i++) {
        const side = i < 2 ? -1 : 1;
        const yy = b.y - 3 + (i % 2) * 6;
        ctx.beginPath();
        ctx.moveTo(b.x + shake, yy);
        ctx.lineTo(b.x + shake + side * 10, yy - 4);
        ctx.stroke();
      }
      ctx.fillStyle = "#ff4d3d";
      ctx.beginPath();
      ctx.ellipse(b.x + shake, b.y, 7, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(b.x + shake, b.y - 8, 4.5, 0, Math.PI * 2);
      ctx.fill();

      raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);

    const io = new IntersectionObserver(
      (entries) => entries.forEach((entry) => wrap.classList.toggle("visible", entry.isIntersecting)),
      { threshold: 0.1 },
    );
    const section = wrap.closest("section");
    if (section) io.observe(section);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [router]);

  return (
    <div className="spidey-web2" ref={wrapRef} id="spideyWeb2">
      <span className="doodle-note" style={{ right: "100%", top: 6, marginRight: 6 }}>
        click here!
        <svg viewBox="0 0 60 40" fill="none">
          <path
            d="M2 6 C 20 2, 40 10, 50 30"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M42 25 L50 30 L44 34"
            stroke="currentColor"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <canvas ref={canvasRef} className="spidey-web-canvas" />
      <span className="spidey-web2-tip">drag me to swing, or just click</span>
    </div>
  );
}
