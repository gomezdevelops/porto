"use client";

import { useEffect, useRef, useState } from "react";

interface Point {
  r: number;
  c: number;
}
interface Cell extends Point {
  wall: boolean;
  weight: number;
  visited: boolean;
  frontier: boolean;
}
interface FrontierNode extends Point {
  g?: number;
  f?: number;
}
type AlgoKind = "bfs" | "dijkstra" | "astar";

const COLS = 26;
const ROWS = 15;
const EDIT_CELL = 22;
const RACE_CELL = 10;

const COLORS = {
  bg: "#0d0c08",
  grid: "rgba(255,255,255,0.04)",
  wall: "#3a3826",
  terrain: "#c9a24a",
  start: "#9be600",
  end: "#ff4d3d",
  visited: "#5c6b2f",
  path: "#cdfb4f",
};

function makeGrid(): Cell[][] {
  const g: Cell[][] = [];
  for (let r = 0; r < ROWS; r++) {
    const row: Cell[] = [];
    for (let c = 0; c < COLS; c++) row.push({ r, c, wall: false, weight: 1, visited: false, frontier: false });
    g.push(row);
  }
  return g;
}
function cloneGrid(g: Cell[][]): Cell[][] {
  return g.map((row) => row.map((cell) => ({ ...cell, visited: false, frontier: false })));
}
function inBounds(r: number, c: number) {
  return r >= 0 && r < ROWS && c >= 0 && c < COLS;
}
const key = (n: Point) => `${n.r},${n.c}`;
const heuristic = (a: Point, b: Point) => Math.abs(a.r - b.r) + Math.abs(a.c - b.c);

function drawNode(ctx: CanvasRenderingContext2D, node: Point, color: string, cellSize: number) {
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(node.c * cellSize + cellSize / 2, node.r * cellSize + cellSize / 2, cellSize * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

interface RaceResult {
  visitedCount: number;
  pathCost: number;
  pathSteps: number;
  found: boolean;
}

export default function Pathfinder() {
  const editCanvasRef = useRef<HTMLCanvasElement>(null);
  const raceCanvasRefs = {
    bfs: useRef<HTMLCanvasElement>(null),
    dijkstra: useRef<HTMLCanvasElement>(null),
    astar: useRef<HTMLCanvasElement>(null),
  };
  const gridRef = useRef<Cell[][]>(makeGrid());
  const startRef = useRef<Point>({ r: 2, c: 3 });
  const endRef = useRef<Point>({ r: ROWS - 3, c: COLS - 4 });
  const dragModeRef = useRef<"start" | "end" | "wall-add" | "wall-remove" | null>(null);

  const [racing, setRacing] = useState(false);
  const racingRef = useRef(false);
  useEffect(() => {
    racingRef.current = racing;
  }, [racing]);
  const [stats, setStats] = useState({ bfs: "visited - \u00b7 cost - \u00b7 steps -", dijkstra: "visited - \u00b7 cost - \u00b7 steps -", astar: "visited - \u00b7 cost - \u00b7 steps -" });
  const [winner, setWinner] = useState<AlgoKind | null>(null);

  const drawEditor = () => {
    const canvas = editCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const grid = gridRef.current;
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = COLORS.grid;
    for (let r = 0; r <= ROWS; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * EDIT_CELL);
      ctx.lineTo(canvas.width, r * EDIT_CELL);
      ctx.stroke();
    }
    for (let c = 0; c <= COLS; c++) {
      ctx.beginPath();
      ctx.moveTo(c * EDIT_CELL, 0);
      ctx.lineTo(c * EDIT_CELL, canvas.height);
      ctx.stroke();
    }
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const cell = grid[r][c];
        let color: string | null = null;
        if (cell.wall) color = COLORS.wall;
        else if (cell.weight > 1) color = COLORS.terrain;
        if (color) {
          ctx.globalAlpha = cell.wall ? 1 : 0.7;
          ctx.fillStyle = color;
          ctx.fillRect(c * EDIT_CELL + 1, r * EDIT_CELL + 1, EDIT_CELL - 2, EDIT_CELL - 2);
          ctx.globalAlpha = 1;
        }
      }
    }
    drawNode(ctx, startRef.current, COLORS.start, EDIT_CELL);
    drawNode(ctx, endRef.current, COLORS.end, EDIT_CELL);
  };

  const clearRaceCanvases = () => {
    (Object.keys(raceCanvasRefs) as AlgoKind[]).forEach((k) => {
      const c = raceCanvasRefs[k].current;
      if (!c) return;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, c.width, c.height);
    });
  };

  const resetRacePanels = () => {
    setStats({
      bfs: "visited - \u00b7 cost - \u00b7 steps -",
      dijkstra: "visited - \u00b7 cost - \u00b7 steps -",
      astar: "visited - \u00b7 cost - \u00b7 steps -",
    });
    setWinner(null);
    clearRaceCanvases();
  };

  useEffect(() => {
    const canvas = editCanvasRef.current!;
    canvas.width = COLS * EDIT_CELL;
    canvas.height = ROWS * EDIT_CELL;
    (Object.keys(raceCanvasRefs) as AlgoKind[]).forEach((k) => {
      const c = raceCanvasRefs[k].current;
      if (c) {
        c.width = COLS * RACE_CELL;
        c.height = ROWS * RACE_CELL;
      }
    });
    drawEditor();
    clearRaceCanvases();

    const cellFromEvent = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;
      return { r: Math.floor(y / EDIT_CELL), c: Math.floor(x / EDIT_CELL) };
    };

    const onDown = (e: MouseEvent) => {
      if (racingRef.current) return;
      const { r, c } = cellFromEvent(e);
      if (!inBounds(r, c)) return;
      const start = startRef.current;
      const end = endRef.current;
      if (r === start.r && c === start.c) {
        dragModeRef.current = "start";
        return;
      }
      if (r === end.r && c === end.c) {
        dragModeRef.current = "end";
        return;
      }
      const cell = gridRef.current[r][c];
      dragModeRef.current = cell.wall ? "wall-remove" : "wall-add";
      cell.wall = !cell.wall;
      if (cell.wall) cell.weight = 1;
      drawEditor();
    };
    const onMove = (e: MouseEvent) => {
      if (racingRef.current || !dragModeRef.current) return;
      const { r, c } = cellFromEvent(e);
      if (!inBounds(r, c)) return;
      const start = startRef.current;
      const end = endRef.current;
      const mode = dragModeRef.current;
      if (mode === "start") {
        if (!gridRef.current[r][c].wall && !(r === end.r && c === end.c)) startRef.current = { r, c };
      } else if (mode === "end") {
        if (!gridRef.current[r][c].wall && !(r === start.r && c === start.c)) endRef.current = { r, c };
      } else if (!(r === start.r && c === start.c) && !(r === end.r && c === end.c)) {
        gridRef.current[r][c].wall = mode === "wall-add";
        if (gridRef.current[r][c].wall) gridRef.current[r][c].weight = 1;
      }
      drawEditor();
    };
    const onUp = () => {
      dragModeRef.current = null;
    };

    canvas.addEventListener("mousedown", onDown);
    canvas.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      canvas.removeEventListener("mousedown", onDown);
      canvas.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  const clearAll = () => {
    if (racing) return;
    gridRef.current = makeGrid();
    drawEditor();
    resetRacePanels();
  };

  const randomMaze = () => {
    if (racing) return;
    const grid = makeGrid();
    const start = startRef.current;
    const end = endRef.current;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if ((r === start.r && c === start.c) || (r === end.r && c === end.c)) continue;
        const roll = Math.random();
        if (roll < 0.24) grid[r][c].wall = true;
        else if (roll < 0.4) grid[r][c].weight = 3;
      }
    }
    gridRef.current = grid;
    drawEditor();
    resetRacePanels();
  };

  async function runAlgorithm(
    kind: AlgoKind,
    canvas: HTMLCanvasElement,
    onStats: (s: string) => void,
  ): Promise<RaceResult> {
    const g = cloneGrid(gridRef.current);
    const start = startRef.current;
    const end = endRef.current;
    const ctx = canvas.getContext("2d")!;
    let visitedCount = 0;
    let path: Point[] = [];

    const drawMini = () => {
      ctx.fillStyle = COLORS.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const cell = g[r][c];
          let color: string | null = null;
          if (cell.wall) color = COLORS.wall;
          else if (cell.weight > 1) color = COLORS.terrain;
          if (cell.visited) color = COLORS.visited;
          if (cell.frontier) color = COLORS.end;
          if (color) {
            ctx.globalAlpha = cell.wall ? 1 : 0.65;
            ctx.fillStyle = color;
            ctx.fillRect(c * RACE_CELL, r * RACE_CELL, RACE_CELL - 1, RACE_CELL - 1);
            ctx.globalAlpha = 1;
          }
        }
      }
      ctx.strokeStyle = COLORS.path;
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      path.forEach((p, i) => {
        const x = p.c * RACE_CELL + RACE_CELL / 2;
        const y = p.r * RACE_CELL + RACE_CELL / 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      drawNode(ctx, start, COLORS.start, RACE_CELL);
      drawNode(ctx, end, COLORS.end, RACE_CELL);
    };

    const cameFrom: Record<string, Point> = {};
    const gScore: Record<string, number> = { [key(start)]: 0 };
    const frontier: FrontierNode[] =
      kind === "bfs" ? [{ ...start }] : [{ ...start, g: 0, f: kind === "astar" ? heuristic(start, end) : 0 }];
    const inFrontier = new Set([key(start)]);
    let found = false;
    let steps = 0;

    while (frontier.length) {
      let current: FrontierNode;
      if (kind === "bfs") {
        current = frontier.shift()!;
      } else {
        frontier.sort((a, b) => (a.f ?? 0) - (b.f ?? 0));
        current = frontier.shift()!;
      }
      inFrontier.delete(key(current));
      if (current.r === end.r && current.c === end.c) {
        found = true;
        break;
      }
      if (g[current.r][current.c].visited) continue;

      g[current.r][current.c].visited = true;
      g[current.r][current.c].frontier = false;
      visitedCount++;

      const neighbors: Point[] = [
        { r: current.r - 1, c: current.c },
        { r: current.r + 1, c: current.c },
        { r: current.r, c: current.c - 1 },
        { r: current.r, c: current.c + 1 },
      ];
      for (const n of neighbors) {
        if (!inBounds(n.r, n.c) || g[n.r][n.c].wall) continue;
        const stepCost = kind === "bfs" ? 1 : g[n.r][n.c].weight;
        const tentativeG = (gScore[key(current)] ?? 0) + stepCost;

        if (kind === "bfs") {
          if (gScore[key(n)] === undefined) {
            gScore[key(n)] = tentativeG;
            cameFrom[key(n)] = current;
            if (!inFrontier.has(key(n))) {
              frontier.push({ ...n });
              inFrontier.add(key(n));
              if (!(n.r === end.r && n.c === end.c)) g[n.r][n.c].frontier = true;
            }
          }
        } else if (tentativeG < (gScore[key(n)] ?? Infinity)) {
          gScore[key(n)] = tentativeG;
          cameFrom[key(n)] = current;
          const f = tentativeG + (kind === "astar" ? heuristic(n, end) : 0);
          const existing = frontier.find((x) => key(x) === key(n));
          if (existing) {
            existing.g = tentativeG;
            existing.f = f;
          } else {
            frontier.push({ ...n, g: tentativeG, f });
            inFrontier.add(key(n));
            if (!(n.r === end.r && n.c === end.c)) g[n.r][n.c].frontier = true;
          }
        }
      }

      steps++;
      if (steps % 2 === 0) {
        onStats(`visited ${visitedCount} \u00b7 running\u2026`);
        drawMini();
        await new Promise((res) => requestAnimationFrame(res));
      }
    }

    let pathCost = 0;
    let pathSteps = 0;
    if (found) {
      let cur: Point = { r: end.r, c: end.c };
      const p: Point[] = [];
      while (cameFrom[key(cur)]) {
        p.unshift(cur);
        cur = cameFrom[key(cur)];
      }
      p.unshift(start);
      pathSteps = p.length - 1;
      for (let i = 1; i < p.length; i++) pathCost += g[p[i].r][p[i].c].weight;
      for (let i = 0; i < p.length; i++) {
        path = p.slice(0, i + 1);
        drawMini();
        await new Promise((res) => setTimeout(res, 14));
      }
    }

    onStats(
      found
        ? `visited ${visitedCount} \u00b7 cost ${pathCost} \u00b7 steps ${pathSteps}`
        : `visited ${visitedCount} \u00b7 no path found`,
    );
    return { visitedCount, pathCost, pathSteps, found };
  }

  const runRace = async () => {
    if (racing) return;
    setRacing(true);
    resetRacePanels();

    const [bfsResult, dijkstraResult, astarResult] = await Promise.all([
      runAlgorithm("bfs", raceCanvasRefs.bfs.current!, (s) => setStats((prev) => ({ ...prev, bfs: s }))),
      runAlgorithm("dijkstra", raceCanvasRefs.dijkstra.current!, (s) => setStats((prev) => ({ ...prev, dijkstra: s }))),
      runAlgorithm("astar", raceCanvasRefs.astar.current!, (s) => setStats((prev) => ({ ...prev, astar: s }))),
    ]);

    const results: Record<AlgoKind, RaceResult> = { bfs: bfsResult, dijkstra: dijkstraResult, astar: astarResult };
    const found = (Object.entries(results) as [AlgoKind, RaceResult][]).filter(([, r]) => r.found);
    if (found.length) {
      const [winnerKey] = found.reduce((a, b) => (a[1].visitedCount <= b[1].visitedCount ? a : b));
      setWinner(winnerKey);
    }
    setRacing(false);
  };

  return (
    <div className="pg-panel">
      <div className="pg-bar">
        <span className="pg-title">
          <span className="pg-led" style={{ background: "var(--coral)" }} /> pathfinder.js - BFS vs Dijkstra vs A*
        </span>
        <div className="pg-controls">
          <button className="pg-btn" onClick={randomMaze} disabled={racing}>
            Maze
          </button>
          <button className="pg-btn" onClick={clearAll} disabled={racing}>
            Clear
          </button>
          <button className={`pg-btn${racing ? "" : " active"}`} onClick={runRace} disabled={racing}>
            {racing ? "Racing\u2026" : "Race \u25b6"}
          </button>
        </div>
      </div>
      <div>
        <canvas ref={editCanvasRef} className="pathfinder-canvas" />
        <div className="pf-editor-caption">
          edit the maze here - click/drag to paint walls, drag the green/red dots to move start &amp; end - then hit Race
        </div>
      </div>
      <div className="pf-race-grid">
        {(["bfs", "dijkstra", "astar"] as AlgoKind[]).map((k) => (
          <div key={k} className={`pf-race-cell${winner === k ? " winner" : ""}`}>
            <div className="pf-race-label">
              {k === "bfs" ? "BFS" : k === "dijkstra" ? "Dijkstra" : "A*"}{" "}
              <span className="badge">&#9733; fewest visited</span>
            </div>
            <canvas ref={raceCanvasRefs[k]} className="race-canvas" />
            <div className="pf-race-stats">{stats[k]}</div>
          </div>
        ))}
      </div>
      <div className="pf-legend">
        <span>
          <i style={{ background: "var(--lime-2)" }} /> start
        </span>
        <span>
          <i style={{ background: "var(--coral)" }} /> end
        </span>
        <span>
          <i style={{ background: "#3a3826" }} /> wall
        </span>
        <span>
          <i style={{ background: "#c9a24a" }} /> costly terrain (weight 3)
        </span>
        <span>
          <i style={{ background: "#5c6b2f" }} /> visited
        </span>
        <span>
          <i style={{ background: "var(--lime)" }} /> shortest path found
        </span>
      </div>
    </div>
  );
}
