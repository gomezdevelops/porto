"use client";

import { useEffect, useRef, useState } from "react";

interface ContributionDay {
  date: string;
  count: number;
  level?: number;
}
interface CellData {
  x: number;
  y: number;
  date: string;
  count: number;
}

const CELL = 11;
const GAP = 3;
const LEVEL_COLORS = ["#171610", "#2d3a17", "#48601f", "#6f8f28", "#9be600"];

function levelFromCount(count: number): number {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

export default function GithubHeatmap() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState("fetching contribution history...");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const tooltip = tooltipRef.current!;
    const ctx = canvas.getContext("2d")!;
    let cellData: CellData[] = [];
    let cancelled = false;

    const drawHeatmap = (days: ContributionDay[]) => {
      const weeks: (ContributionDay | null)[][] = [];
      let currentWeek: (ContributionDay | null)[] = [];
      days.forEach((d, i) => {
        const date = new Date(d.date);
        if (i === 0) {
          const dow = date.getDay();
          for (let pad = 0; pad < dow; pad++) currentWeek.push(null);
        }
        currentWeek.push(d);
        if (date.getDay() === 6) {
          weeks.push(currentWeek);
          currentWeek = [];
        }
      });
      if (currentWeek.length) weeks.push(currentWeek);

      const cols = weeks.length;
      canvas.width = cols * (CELL + GAP) + GAP;
      canvas.height = 7 * (CELL + GAP) + GAP;
      ctx.fillStyle = "#0d0c08";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const data: CellData[] = [];
      weeks.forEach((week, wi) => {
        week.forEach((day, di) => {
          if (!day) return;
          const x = GAP + wi * (CELL + GAP);
          const y = GAP + di * (CELL + GAP);
          const level = day.level !== undefined ? Math.min(day.level, 4) : levelFromCount(day.count);
          ctx.fillStyle = LEVEL_COLORS[level];
          ctx.fillRect(x, y, CELL, CELL);
          data.push({ x, y, date: day.date, count: day.count });
        });
      });
      cellData = data;
    };

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const mx = (e.clientX - rect.left) * scaleX;
      const my = (e.clientY - rect.top) * scaleY;
      const hit = cellData.find((c) => mx >= c.x && mx <= c.x + CELL && my >= c.y && my <= c.y + CELL);
      if (hit) {
        tooltip.style.opacity = "1";
        tooltip.style.left = `${e.clientX - rect.left}px`;
        tooltip.style.top = `${e.clientY - rect.top}px`;
        tooltip.textContent = `${hit.count} commit${hit.count === 1 ? "" : "s"} on ${hit.date}`;
      } else {
        tooltip.style.opacity = "0";
      }
    };
    const onLeave = () => {
      tooltip.style.opacity = "0";
    };
    canvas.addEventListener("mousemove", onMove);
    canvas.addEventListener("mouseleave", onLeave);

    (async () => {
      try {
        const res = await fetch("https://github-contributions-api.jogruber.de/v4/gomezdevelops?y=last");
        if (!res.ok) throw new Error(`bad response ${res.status}`);
        const data = await res.json();
        const days: ContributionDay[] = data.contributions || [];
        if (!days.length) throw new Error("empty contributions payload");
        if (cancelled) return;
        drawHeatmap(days);
        const total = days.reduce((sum, d) => sum + d.count, 0);
        setStatus(`${total} contributions in the last year, pulled live just now`);
      } catch {
        if (cancelled) return;
        setStatus(
          "could not reach the live contributions API right now, try refreshing or check github.com/gomezdevelops directly",
        );
        setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      canvas.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div className="pg-panel">
      <div className="pg-bar">
        <span className="pg-title">
          <span className="pg-led" style={{ background: "var(--violet)" }} /> commits.json - live from api.github.com
        </span>
      </div>
      <div className="heatmap-body">
        <div className="heatmap-status">{status}</div>
        <canvas ref={canvasRef} className="heatmap-canvas" style={{ display: failed ? "none" : "block" }} />
        <div ref={tooltipRef} className="heatmap-tooltip" />
      </div>
      <div className="heatmap-legend">
        less
        {LEVEL_COLORS.map((c) => (
          <i key={c} style={{ background: c }} />
        ))}
        more
      </div>
    </div>
  );
}
