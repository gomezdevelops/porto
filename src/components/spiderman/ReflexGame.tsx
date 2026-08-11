"use client";

import { useEffect, useRef, useState } from "react";
import { on, emit } from "@/lib/bus";

interface Bug {
  x: number;
  y: number;
  vy: number;
  r: number;
  wobble: number;
  bomb: boolean;
  golden?: boolean;
}
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export default function ReflexGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [buttonLabel, setButtonLabel] = useState("Start");
  const runningRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    canvas.width = 640;
    canvas.height = 300;
    const ctx = canvas.getContext("2d")!;

    let bugs: Bug[] = [];
    let particles: Particle[] = [];
    let localScore = 0;
    let localLives = 3;
    let spawnTimer = 0;
    let gameFrames = 0;
    let raf = 0;

    const difficultyMult = () => 1 + Math.min(1.3, gameFrames / 2400);
    const spawnGap = () => Math.max(60, 165 - gameFrames * 0.018);

    const spawnBug = () => {
      const isBomb = Math.random() < 0.22;
      const spawnX = 30 + Math.random() * (canvas.width - 60);
      const mult = difficultyMult();
      if (isBomb) {
        emit("sense-flash");
        setTimeout(() => {
          if (!runningRef.current) return;
          bugs.push({ x: spawnX, y: -20, vy: (0.4 + Math.random() * 0.5) * mult, r: 14 + Math.random() * 6, wobble: Math.random() * Math.PI * 2, bomb: true });
        }, 300);
      } else {
        bugs.push({ x: spawnX, y: -20, vy: (0.5 + Math.random() * 0.55) * mult, r: 14 + Math.random() * 6, wobble: Math.random() * Math.PI * 2, bomb: false });
      }
    };
    const spawnGoldenBug = () => {
      bugs.push({
        x: 30 + Math.random() * (canvas.width - 60),
        y: -20,
        vy: 1.0 * difficultyMult(),
        r: 15,
        wobble: Math.random() * Math.PI * 2,
        bomb: false,
        golden: true,
      });
    };
    const offLaunch = on<number>("web-launch", (speed) => {
      if (runningRef.current && speed > 16) spawnGoldenBug();
    });

    const popParticles = (x: number, y: number, color: string) => {
      for (let i = 0; i < 10; i++) {
        const a = (Math.PI * 2 * i) / 10;
        particles.push({ x, y, vx: Math.cos(a) * 2.4, vy: Math.sin(a) * 2.4, life: 1, color });
      }
    };

    const onClick = (e: MouseEvent) => {
      if (!runningRef.current) return;
      const r = canvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (canvas.width / r.width);
      const my = (e.clientY - r.top) * (canvas.height / r.height);
      for (let i = bugs.length - 1; i >= 0; i--) {
        const b = bugs[i];
        if (Math.hypot(mx - b.x, my - b.y) < b.r + 6) {
          if (b.bomb) {
            popParticles(b.x, b.y, "#ff9a3c");
            bugs.splice(i, 1);
            localLives -= 2;
            setLives(Math.max(localLives, 0));
            if (localLives <= 0) {
              gameOver();
              return;
            }
          } else {
            popParticles(b.x, b.y, b.golden ? "#ffd23f" : "#e0202f");
            bugs.splice(i, 1);
            localScore += b.golden ? 5 : 1;
            setScore(localScore);
          }
          return;
        }
      }
    };
    canvas.addEventListener("click", onClick);

    const drawBug = (b: Bug) => {
      ctx.save();
      ctx.translate(b.x, b.y);
      if (b.bomb) {
        ctx.fillStyle = "#241326";
        ctx.beginPath();
        ctx.ellipse(0, 2, b.r, b.r * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ff9a3c";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -b.r * 0.85);
        ctx.lineTo(4, -b.r * 1.3);
        ctx.stroke();
        ctx.fillStyle = "#ff9a3c";
        ctx.beginPath();
        ctx.arc(4, -b.r * 1.35, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,154,60,0.6)";
        for (let i = 0; i < 2; i++) {
          const yy = -b.r * 0.2 + i * b.r * 0.5;
          ctx.beginPath();
          ctx.moveTo(-b.r * 0.7, yy);
          ctx.lineTo(b.r * 0.7, yy);
          ctx.stroke();
        }
      } else {
        if (b.golden) {
          ctx.shadowColor = "#ffd23f";
          ctx.shadowBlur = 14;
        }
        ctx.fillStyle = b.golden ? "#3a2f0d" : "#1a1f3d";
        ctx.beginPath();
        ctx.ellipse(0, 0, b.r, b.r * 0.75, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = b.golden ? "#ffd23f" : "#e0202f";
        ctx.lineWidth = 1.6;
        for (let i = 0; i < 3; i++) {
          const yy = -b.r * 0.3 + i * b.r * 0.35;
          ctx.beginPath();
          ctx.moveTo(-b.r, yy);
          ctx.lineTo(-b.r * 1.5, yy - 4);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(b.r, yy);
          ctx.lineTo(b.r * 1.5, yy - 4);
          ctx.stroke();
        }
        ctx.fillStyle = b.golden ? "#ffd23f" : "#e0202f";
        ctx.beginPath();
        ctx.arc(-b.r * 0.35, -b.r * 0.2, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(b.r * 0.35, -b.r * 0.2, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      ctx.restore();
    };

    const loop = () => {
      if (!runningRef.current) return;
      ctx.fillStyle = "#0b0f24";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "rgba(224,32,47,0.4)";
      ctx.beginPath();
      ctx.moveTo(0, canvas.height - 14);
      ctx.lineTo(canvas.width, canvas.height - 14);
      ctx.stroke();

      spawnTimer++;
      gameFrames++;
      if (spawnTimer > spawnGap()) {
        spawnBug();
        spawnTimer = 0;
      }

      for (let i = bugs.length - 1; i >= 0; i--) {
        const b = bugs[i];
        b.y += b.vy;
        b.wobble += 0.08;
        b.x += Math.sin(b.wobble) * 0.6;
        drawBug(b);
        if (b.y > canvas.height - 14) {
          bugs.splice(i, 1);
          if (!b.bomb) {
            localLives--;
            setLives(localLives);
            if (localLives <= 0) {
              gameOver();
              return;
            }
          }
        }
      }

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.04;
      });
      particles = particles.filter((p) => p.life > 0);
      particles.forEach((p) => {
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      raf = requestAnimationFrame(loop);
    };

    function gameOver() {
      runningRef.current = false;
      ctx.fillStyle = "rgba(5,6,15,0.82)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.textAlign = "center";
      ctx.fillStyle = "#e0202f";
      ctx.font = '28px "Bangers", cursive';
      ctx.fillText("SQUASHED", canvas.width / 2, canvas.height / 2 - 6);
      ctx.fillStyle = "#c7c4b6";
      ctx.font = '13px "IBM Plex Mono", monospace';
      ctx.fillText(`final score: ${localScore}`, canvas.width / 2, canvas.height / 2 + 18);
      setButtonLabel("Retry");
    }

    ctx.fillStyle = "#0b0f24";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = "center";
    ctx.fillStyle = "#7a7f9c";
    ctx.font = '13px "IBM Plex Mono", monospace';
    ctx.fillText("press start to begin", canvas.width / 2, canvas.height / 2);

    (canvasRef.current as unknown as { __startGame?: () => void }).__startGame = () => {
      bugs = [];
      particles = [];
      localScore = 0;
      localLives = 3;
      spawnTimer = 0;
      gameFrames = 0;
      setScore(0);
      setLives(3);
      runningRef.current = true;
      setButtonLabel("Restart");
      raf = requestAnimationFrame(loop);
    };

    return () => {
      runningRef.current = false;
      canvas.removeEventListener("click", onClick);
      offLaunch();
      cancelAnimationFrame(raf);
    };
  }, []);

  const startGame = () => {
    const fn = (canvasRef.current as unknown as { __startGame?: () => void } | null)?.__startGame;
    fn?.();
  };

  return (
    <section className="sm-section" id="reflex">
      <div className="sm-section-head">
        <div className="sm-section-tag">03 &middot; reflex test</div>
        <div className="sm-section-title">Catch the bugs (dodge the bombs)</div>
        <p className="sm-section-desc">
          Bugs fall from above, click to squash them. A red flash means a goblin bomb is coming a beat before it
          appears, that&apos;s your spider-sense. Fling the ball hard up in 01 for a golden bonus bug.
        </p>
      </div>
      <div className="sm-panel">
        <div className="sm-panel-bar">
          <span>
            <span className="dot" />
            reflex.game.js
          </span>
          <button className="sm-reflex-btn" onClick={startGame}>
            {buttonLabel}
          </button>
        </div>
        <div className="sm-panel-body">
          <div className="sm-reflex-hud">
            <span>
              score <b>{score}</b>
            </span>
            <span>
              lives <b>{lives}</b>
            </span>
          </div>
          <canvas ref={canvasRef} className="sm-reflex-canvas" />
        </div>
        <div className="sm-panel-caption">click a falling bug to squash it &middot; trust the red flash, a bomb follows it</div>
      </div>
    </section>
  );
}
