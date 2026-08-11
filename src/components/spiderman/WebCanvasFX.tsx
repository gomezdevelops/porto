"use client";

import { useEffect, useRef } from "react";
import { emit } from "@/lib/bus";
import { registerShootWeb } from "@/lib/webFx";

interface RopePoint {
  x: number;
  y: number;
  px: number;
  py: number;
}
interface WebShot {
  originX: number;
  originY: number;
  targetX: number;
  targetY: number;
  points: RopePoint[];
  restLen: number;
  segments: number;
  phase: "extend" | "hold" | "retract";
  progress: number;
  holdT: number;
  dead?: boolean;
}
interface Decal {
  x: number;
  y: number;
  life: number;
  r: number;
  rot: number;
}

const BURST_WORDS = ["FWIP!", "ZWIP!", "SPROING!", "WHAP!", "THWAP!"];

function makeRopePoints(x0: number, y0: number, x1: number, y1: number, segments: number): RopePoint[] {
  const pts: RopePoint[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t;
    pts.push({ x, y, px: x, py: y });
  }
  return pts;
}

function relaxRope(pts: RopePoint[], restLen: number, iterations: number) {
  for (let it = 0; it < iterations; it++) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 0.0001;
      const diff = (dist - restLen) / dist;
      const ox = dx * 0.5 * diff;
      const oy = dy * 0.5 * diff;
      const aFixed = i === 0;
      const bFixed = i === pts.length - 2;
      if (!aFixed) {
        a.x += ox;
        a.y += oy;
      }
      if (!bFixed) {
        b.x -= ox;
        b.y -= oy;
      }
    }
  }
}

export default function WebCanvasFX() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    let webShots: WebShot[] = [];
    let webDecals: Decal[] = [];

    function spawnBurstText(x: number, y: number) {
      const el = document.createElement("div");
      el.textContent = BURST_WORDS[Math.floor(Math.random() * BURST_WORDS.length)];
      el.style.cssText = `position:fixed;z-index:9999;pointer-events:none;font-family:"Bangers",cursive;font-size:2.2rem;color:#e0202f;-webkit-text-stroke:1.5px #fff2;left:${x}px;top:${y}px;transform:translate(-50%,-50%) rotate(${Math.random() * 30 - 15}deg) scale(.4);opacity:0;transition:transform .22s cubic-bezier(.3,1.7,.5,1), opacity .22s;`;
      document.body.appendChild(el);
      requestAnimationFrame(() => {
        el.style.opacity = "1";
        el.style.transform = el.style.transform.replace("scale(.4)", "scale(1)");
      });
      setTimeout(() => {
        el.style.opacity = "0";
        el.style.transform = el.style.transform.replace("scale(1)", "scale(1.25) translateY(-24px)");
      }, 480);
      setTimeout(() => el.remove(), 850);
    }

    function spawnWebDecal(x: number, y: number) {
      if (webDecals.length > 6) webDecals.shift();
      webDecals.push({ x, y, life: 1, r: 16 + Math.random() * 8, rot: Math.random() * Math.PI });
    }

    function shootWeb(targetX: number, targetY: number) {
      const anchorRect = anchorRef.current!.getBoundingClientRect();
      const originX = anchorRect.left + anchorRect.width / 2;
      const originY = anchorRect.top + anchorRect.height / 2;
      const segments = 9;
      const restLen = Math.hypot(targetX - originX, targetY - originY) / segments;
      webShots.push({
        originX,
        originY,
        targetX,
        targetY,
        points: makeRopePoints(originX, originY, targetX, targetY, segments),
        restLen,
        segments,
        phase: "extend",
        progress: 0,
        holdT: 0,
      });
      spawnBurstText(targetX, targetY);
    }
    registerShootWeb(shootWeb);

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest("a, button, .sm-swing-canvas, .sm-reflex-canvas, .sm-sense-card")) return;
      shootWeb(e.clientX, e.clientY);
    };
    document.addEventListener("click", onClick);

    function updateWebs() {
      webShots.forEach((w) => {
        if (w.phase === "extend") {
          w.progress += 0.16;
          if (w.progress >= 1) {
            w.progress = 1;
            w.phase = "hold";
            w.points = makeRopePoints(w.originX, w.originY, w.targetX, w.targetY, w.segments);
            spawnWebDecal(w.targetX, w.targetY);
          } else {
            const curX = w.originX + (w.targetX - w.originX) * w.progress;
            const curY = w.originY + (w.targetY - w.originY) * w.progress;
            w.points = makeRopePoints(w.originX, w.originY, curX, curY, w.segments);
          }
        } else if (w.phase === "hold") {
          w.holdT++;
          w.points.forEach((p, i) => {
            if (i === 0 || i === w.points.length - 1) return;
            const vx = (p.x - p.px) * 0.985;
            const vy = (p.y - p.py) * 0.985;
            p.px = p.x;
            p.py = p.y;
            p.x += vx;
            p.y += vy + 0.55;
          });
          relaxRope(w.points, w.restLen, 6);
          if (w.holdT > 34) w.phase = "retract";
        } else if (w.phase === "retract") {
          w.progress -= 0.14;
          if (w.progress <= 0) {
            w.dead = true;
            return;
          }
          w.points.forEach((p, i) => {
            const t = i / (w.points.length - 1);
            p.x = w.originX + (p.x - w.originX) * Math.max(w.progress, t * w.progress + 0.02);
            p.y = w.originY + (p.y - w.originY) * Math.max(w.progress, t * w.progress + 0.02);
          });
        }
      });
      webShots = webShots.filter((w) => !w.dead);
    }

    function drawRope(pts: RopePoint[]) {
      if (pts.length < 2) return;
      ctx.strokeStyle = "rgba(232,230,218,0.9)";
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        const midX = (pts[i - 1].x + pts[i].x) / 2;
        const midY = (pts[i - 1].y + pts[i].y) / 2;
        ctx.quadraticCurveTo(pts[i - 1].x, pts[i - 1].y, midX, midY);
      }
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      ctx.stroke();
      ctx.strokeStyle = "rgba(224,32,47,0.18)";
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }

    function drawWebDecal(d: Decal) {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.rot);
      ctx.globalAlpha = d.life * 0.55;
      ctx.strokeStyle = "#e8e6da";
      ctx.lineWidth = 1;
      const spokes = 7;
      for (let i = 0; i < spokes; i++) {
        const a = ((Math.PI * 2) / spokes) * i;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * d.r, Math.sin(a) * d.r);
        ctx.stroke();
      }
      for (let ring = 1; ring <= 3; ring++) {
        ctx.beginPath();
        const rr = (d.r / 3) * ring;
        for (let i = 0; i <= spokes; i++) {
          const a = ((Math.PI * 2) / spokes) * i;
          const jitter = rr * 0.94;
          const px = Math.cos(a) * jitter;
          const py = Math.sin(a) * jitter;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    let raf = 0;
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      updateWebs();
      webDecals.forEach((d) => (d.life -= 0.004));
      webDecals = webDecals.filter((d) => d.life > 0);
      webDecals.forEach(drawWebDecal);
      webShots.forEach((w) => {
        drawRope(w.points);
        const tip = w.points[w.points.length - 1];
        ctx.fillStyle = "#e8e6da";
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      });
      raf = requestAnimationFrame(animate);
    }
    raf = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("resize", resize);
      document.removeEventListener("click", onClick);
      registerShootWeb(null);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="sm-web-canvas" />
      <div ref={anchorRef} id="webAnchor" style={{ position: "fixed", right: 22, bottom: 22, zIndex: 401, width: 46, height: 46, borderRadius: "50%", background: "var(--panel)", border: "2px solid var(--red)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 6px rgba(224,32,47,0.08)" }}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="var(--web)" strokeWidth="1.6">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M19.1 4.9l-2.8 2.8M7.7 16.3l-2.8 2.8" />
        </svg>
      </div>
    </>
  );
}

export function emitWebLaunchEnergy(speed: number) {
  emit("web-launch", speed);
}
