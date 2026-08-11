"use client";

import { useEffect, useRef } from "react";
import { emitWebLaunchEnergy } from "./WebCanvasFX";

interface RopePoint {
  x: number;
  y: number;
  px: number;
  py: number;
}

export default function SwingSimulator() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    canvas.width = 640;
    canvas.height = 360;
    const ctx = canvas.getContext("2d")!;
    const anchor = { x: canvas.width / 2, y: 26 };
    const segCount = 10;
    const restLen = 19;
    let dragging = false;

    let rope: RopePoint[] = [];
    const resetRope = () => {
      rope = [];
      for (let i = 0; i <= segCount; i++) {
        rope.push({ x: anchor.x, y: anchor.y + i * restLen, px: anchor.x, py: anchor.y + i * restLen });
      }
      for (let i = 1; i <= segCount; i++) {
        const t = i / segCount;
        rope[i].x = anchor.x + Math.sin(0.7) * restLen * segCount * t;
        rope[i].y = anchor.y + Math.cos(0.7) * restLen * segCount * t;
        rope[i].px = rope[i].x;
        rope[i].py = rope[i].y;
      }
    };
    resetRope();

    const tip = () => rope[rope.length - 1];
    const pointerPos = (e: MouseEvent | TouchEvent) => {
      const r = canvas.getBoundingClientRect();
      const clientX = "touches" in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : (e as MouseEvent).clientY;
      return { x: (clientX - r.left) * (canvas.width / r.width), y: (clientY - r.top) * (canvas.height / r.height) };
    };

    const start = (e: MouseEvent | TouchEvent) => {
      const p = tip();
      const m = pointerPos(e);
      if (Math.hypot(m.x - p.x, m.y - p.y) < 30) dragging = true;
    };
    const move = (e: MouseEvent | TouchEvent) => {
      if (!dragging) return;
      const m = pointerPos(e);
      const t = tip();
      t.px = t.x;
      t.py = t.y;
      t.x = m.x;
      t.y = m.y;
      e.preventDefault();
    };
    const end = () => {
      if (dragging) {
        const t = tip();
        const speed = Math.hypot(t.x - t.px, t.y - t.py);
        if (speed > 6) emitWebLaunchEnergy(speed);
      }
      dragging = false;
    };

    canvas.addEventListener("mousedown", start);
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", end);
    canvas.addEventListener("touchstart", start, { passive: true });
    window.addEventListener("touchmove", move, { passive: false });
    window.addEventListener("touchend", end);

    const step = () => {
      const gravity = 0.9;
      rope.forEach((p, i) => {
        if (i === 0) return;
        if (dragging && i === rope.length - 1) return;
        const vx = (p.x - p.px) * 0.99;
        const vy = (p.y - p.py) * 0.99;
        p.px = p.x;
        p.py = p.y;
        p.x += vx;
        p.y += vy + gravity;
      });
      for (let iter = 0; iter < 8; iter++) {
        for (let i = 0; i < rope.length - 1; i++) {
          const a = rope[i];
          const b = rope[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.0001;
          const diff = (dist - restLen) / dist;
          const ox = dx * 0.5 * diff;
          const oy = dy * 0.5 * diff;
          const aFixed = i === 0;
          const bFixed = dragging && i + 1 === rope.length - 1;
          if (!aFixed) {
            a.x += ox;
            a.y += oy;
          }
          if (!bFixed) {
            b.x -= ox;
            b.y -= oy;
          }
        }
        rope[0].x = anchor.x;
        rope[0].y = anchor.y;
      }
    };

    let raf = 0;
    const draw = () => {
      step();
      ctx.fillStyle = "#0b0f24";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "rgba(232,230,218,0.08)";
      for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }

      ctx.strokeStyle = "rgba(232,230,218,0.9)";
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(rope[0].x, rope[0].y);
      for (let i = 1; i < rope.length; i++) ctx.lineTo(rope[i].x, rope[i].y);
      ctx.stroke();
      ctx.strokeStyle = "rgba(224,32,47,0.16)";
      ctx.lineWidth = 3.5;
      ctx.stroke();

      ctx.fillStyle = "#e8e6da";
      ctx.beginPath();
      ctx.arc(anchor.x, anchor.y, 5, 0, Math.PI * 2);
      ctx.fill();

      const p = tip();
      ctx.fillStyle = "#e0202f";
      ctx.shadowColor = "#e0202f";
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#0d1128";
      ctx.beginPath();
      ctx.ellipse(p.x - 5, p.y - 3, 4, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(p.x + 5, p.y - 3, 4, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      canvas.removeEventListener("mousedown", start);
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", end);
      canvas.removeEventListener("touchstart", start);
      window.removeEventListener("touchmove", move);
      window.removeEventListener("touchend", end);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="sm-section" id="swing">
      <div className="sm-section-head">
        <div className="sm-section-tag">01 &middot; physics</div>
        <div className="sm-section-title">Web-swing simulator</div>
        <p className="sm-section-desc">
          A real segmented web, not a rigid rod. Grab the ball and fling it, the strand sags, stretches, and settles
          like actual webbing.
        </p>
      </div>
      <div className="sm-panel">
        <div className="sm-panel-bar">
          <span>
            <span className="dot" />
            swing.physics.js
          </span>
        </div>
        <div className="sm-panel-body">
          <canvas ref={canvasRef} className="sm-swing-canvas" />
        </div>
        <div className="sm-panel-caption">click and drag the ball, then let go</div>
      </div>
    </section>
  );
}
