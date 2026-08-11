"use client";

import { useReveal } from "@/lib/useReveal";
import ShaderPanel from "./ShaderPanel";
import Pathfinder from "./Pathfinder";
import GithubHeatmap from "./GithubHeatmap";

export default function PlaygroundSection() {
  const headRef = useReveal<HTMLDivElement>();
  const gridRef = useReveal<HTMLDivElement>();

  return (
    <section className="section-pad" id="playground" style={{ paddingTop: 0 }}>
      <div className="dev-comment">
        {"// shader panel: hand-written GLSL fragment shader, domain-warped fbm noise, zero libraries. pathfinder panel: BFS/Dijkstra/A* are three separate real implementations racing via Promise.all - not one algorithm reskinned three times"}
      </div>
      <div className="section-head reveal-el" ref={headRef}>
        <div>
          <div className="section-num">03 / Playground</div>
          <div className="section-title">Built from scratch, not a library</div>
        </div>
      </div>
      <div className="pg-grid reveal-el" ref={gridRef}>
        <ShaderPanel />
        <Pathfinder />
        <GithubHeatmap />
      </div>
    </section>
  );
}
