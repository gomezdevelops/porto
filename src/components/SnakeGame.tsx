"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { on } from "@/lib/bus";

interface Segment {
  x: number;
  y: number;
}

const GRID = 22;
const COLORS = {
  bg: "#0d0c08",
  grid: "rgba(255,255,255,0.035)",
  snake: "#cdfb4f",
  snakeHead: "#e8ffb0",
  food: "#ff4d3d",
};

export default function SnakeGame() {
  const [open, setOpen] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);

  useEffect(() => on("open-snake", () => setOpen(true)), []);

  useEffect(() => {
    if (!open) return;
    gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.25 });
    gsap.fromTo(panelRef.current, { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: "back.out(1.6)" });

    const canvas = canvasRef.current!;
    canvas.width = 480;
    canvas.height = 480;
    const CELL = canvas.width / GRID;
    const ctx = canvas.getContext("2d")!;

    let audioCtx: AudioContext | null = null;
    const beep = (freq: number, dur: number, type: OscillatorType = "square") => {
      try {
        audioCtx = audioCtx || new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.value = 0.05;
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
        osc.stop(audioCtx.currentTime + dur);
      } catch {
        /* ignore */
      }
    };

    let snake: Segment[] = [];
    let dir = { x: 1, y: 0 };
    let nextDir = { x: 1, y: 0 };
    let food = { x: 0, y: 0 };
    let localScore = 0;
    let localBest = best;
    let alive = true;
    let started = false;
    let paused = false;
    let tickRate = 130;
    let tickTimer = 0;
    let lastTime = 0;
    let shakeFrames = 0;
    let particles: { x: number; y: number; vx: number; vy: number; life: number }[] = [];

    const placeFood = () => {
      let ok = false;
      let fx = 0;
      let fy = 0;
      while (!ok) {
        fx = Math.floor(Math.random() * GRID);
        fy = Math.floor(Math.random() * GRID);
        ok = !snake.some((s) => s.x === fx && s.y === fy);
      }
      food = { x: fx, y: fy };
    };

    const reset = () => {
      snake = [{ x: 10, y: 11 }, { x: 9, y: 11 }, { x: 8, y: 11 }];
      dir = { x: 1, y: 0 };
      nextDir = { x: 1, y: 0 };
      localScore = 0;
      alive = true;
      started = false;
      paused = false;
      tickRate = 130;
      tickTimer = 0;
      particles = [];
      placeFood();
      setScore(0);
    };
    reset();

    const spawnParticles = (x: number, y: number) => {
      for (let i = 0; i < 14; i++) {
        const a = (Math.PI * 2 * i) / 14;
        particles.push({
          x: (x + 0.5) * CELL,
          y: (y + 0.5) * CELL,
          vx: Math.cos(a) * (1.5 + Math.random() * 1.5),
          vy: Math.sin(a) * (1.5 + Math.random() * 1.5),
          life: 1,
        });
      }
    };

    const die = () => {
      alive = false;
      shakeFrames = 14;
      beep(120, 0.4, "sawtooth");
      if (localScore > localBest) {
        localBest = localScore;
        setBest(localBest);
      }
    };

    const step = () => {
      dir = nextDir;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (head.x < 0) head.x = GRID - 1;
      if (head.x >= GRID) head.x = 0;
      if (head.y < 0) head.y = GRID - 1;
      if (head.y >= GRID) head.y = 0;
      if (snake.some((s) => s.x === head.x && s.y === head.y)) {
        die();
        return;
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        localScore++;
        setScore(localScore);
        spawnParticles(food.x, food.y);
        beep(660 + localScore * 8, 0.1);
        tickRate = Math.max(65, 130 - localScore * 4);
        placeFood();
      } else {
        snake.pop();
      }
    };

    const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
      ctx.fill();
    };

    const overlayText = (title: string, sub: string) => {
      ctx.save();
      ctx.fillStyle = "rgba(13,12,8,0.72)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.textAlign = "center";
      ctx.fillStyle = COLORS.snake;
      ctx.font = '700 26px "IBM Plex Mono", monospace';
      ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 6);
      ctx.fillStyle = "#a8a68f";
      ctx.font = '13px "IBM Plex Mono", monospace';
      ctx.fillText(sub, canvas.width / 2, canvas.height / 2 + 22);
      ctx.restore();
    };

    const render = () => {
      ctx.save();
      if (shakeFrames > 0) {
        const s = shakeFrames;
        ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
        shakeFrames--;
      }
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = COLORS.grid;
      ctx.lineWidth = 1;
      for (let i = 0; i <= GRID; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL, 0);
        ctx.lineTo(i * CELL, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * CELL);
        ctx.lineTo(canvas.width, i * CELL);
        ctx.stroke();
      }

      const pulse = 0.5 + Math.sin(Date.now() / 160) * 0.5;
      const fr = CELL * 0.32 + pulse * 2;
      ctx.fillStyle = COLORS.food;
      ctx.shadowColor = COLORS.food;
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc((food.x + 0.5) * CELL, (food.y + 0.5) * CELL, fr, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      for (let i = snake.length - 1; i >= 0; i--) {
        const seg = snake[i];
        const isHead = i === 0;
        ctx.fillStyle = isHead ? COLORS.snakeHead : COLORS.snake;
        ctx.globalAlpha = isHead ? 1 : 0.92 - (i / snake.length) * 0.35;
        roundRect(seg.x * CELL + 1.5, seg.y * CELL + 1.5, CELL - 3, CELL - 3, isHead ? 7 : 5);
      }
      ctx.globalAlpha = 1;

      particles.forEach((p) => {
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.fillStyle = COLORS.food;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      ctx.restore();

      if (!started) overlayText("PRESS SPACE TO START", "Arrow keys or WASD to move");
      else if (paused) overlayText("PAUSED", "press esc to resume");
      else if (!alive) overlayText("GAME OVER", `score ${localScore} \u00b7 press space to retry`);
    };

    let rafId = 0;
    const loop = (time: number) => {
      if (!lastTime) lastTime = time;
      const delta = time - lastTime;
      lastTime = time;
      if (started && alive && !paused) {
        tickTimer += delta;
        while (tickTimer >= tickRate) {
          step();
          tickTimer -= tickRate;
        }
      }
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.035;
      });
      particles = particles.filter((p) => p.life > 0);
      render();
      rafId = requestAnimationFrame(loop);
    };

    const keyHandler = (e: KeyboardEvent) => {
      const k = e.key;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "w", "a", "s", "d", "W", "A", "S", "D", "Escape"].includes(k)) {
        e.preventDefault();
      }
      if (k === "Escape") {
        if (started && alive) paused = !paused;
        return;
      }
      if (k === " ") {
        if (!started || !alive) {
          reset();
          started = true;
          beep(440, 0.08);
        }
        return;
      }
      if (paused) return;
      let d: { x: number; y: number } | null = null;
      if (k === "ArrowUp" || k === "w" || k === "W") d = { x: 0, y: -1 };
      else if (k === "ArrowDown" || k === "s" || k === "S") d = { x: 0, y: 1 };
      else if (k === "ArrowLeft" || k === "a" || k === "A") d = { x: -1, y: 0 };
      else if (k === "ArrowRight" || k === "d" || k === "D") d = { x: 1, y: 0 };
      if (d && !(d.x === -dir.x && d.y === -dir.y)) nextDir = d;
    };

    document.addEventListener("keydown", keyHandler);
    rafId = requestAnimationFrame(loop);

    return () => {
      document.removeEventListener("keydown", keyHandler);
      cancelAnimationFrame(rafId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const close = () => {
    gsap.to(panelRef.current, { scale: 0.92, opacity: 0, duration: 0.2 });
    gsap.to(overlayRef.current, {
      opacity: 0,
      duration: 0.25,
      onComplete: () => setOpen(false),
    });
  };

  if (!open) return null;

  return (
    <div className="snake-overlay open" ref={overlayRef} onClick={(e) => e.target === overlayRef.current && close()}>
      <div className="snake-panel" ref={panelRef}>
        <div className="snake-header">
          <span className="snake-logo">&#9670; SNAKE.EXE</span>
          <div className="snake-scores">
            <span>
              SCORE <b>{score}</b>
            </span>
            <span>
              BEST <b>{best}</b>
            </span>
          </div>
          <button className="snake-close" onClick={close}>
            &#10005;
          </button>
        </div>
        <canvas ref={canvasRef} className="snake-canvas" width={480} height={480} />
        <div className="snake-footer">Arrow keys / WASD to move &middot; Esc to pause &middot; Space to (re)start</div>
      </div>
    </div>
  );
}
