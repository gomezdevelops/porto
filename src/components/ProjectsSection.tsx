"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReveal } from "@/lib/useReveal";
import { PROJECTS, type Project } from "@/lib/data";
import SpiderWebToy from "./SpiderWebToy";

const ACCENT_COLOR: Record<Project["accent"], string> = {
  coral: "var(--coral)",
  violet: "var(--violet)",
  lime: "var(--lime-2)",
  coral2: "var(--coral)",
};

function ProjectRow({ project }: { project: Project }) {
  const rowRef = useReveal<HTMLAnchorElement>();
  const visualRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const visual = visualRef.current;
    const row = rowRef.current;
    if (!visual || !row) return;
    const anim = gsap.to(visual, {
      yPercent: -40,
      ease: "none",
      scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: 1.2 },
    });
    return () => {
      anim.scrollTrigger?.kill();
      anim.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <a
      className="proj-row reveal-el"
      href={project.href}
      target="_blank"
      rel="noopener"
      data-cursor="view"
      ref={rowRef}
    >
      <div className="proj-index">{project.index}</div>
      <div className="proj-main">
        <div className="proj-title">{project.title}</div>
        <div className="proj-tags">
          {project.tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </div>
      <div className="proj-side">
        <div className="proj-desc">{project.desc}</div>
        <div className="proj-link-row">
          View on GitHub
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--ink)" strokeWidth="2">
            <path d="M7 17L17 7M17 7H8M17 7v9" />
          </svg>
        </div>
      </div>
      <div
        ref={visualRef}
        className="proj-visual"
        style={{ background: `radial-gradient(circle, ${ACCENT_COLOR[project.accent]}, transparent 70%)` }}
      />
    </a>
  );
}

export default function ProjectsSection() {
  const headRef = useReveal<HTMLDivElement>();

  return (
    <section className="section-pad" id="projects" style={{ paddingTop: 0, position: "relative" }}>
      <div className="section-head reveal-el" ref={headRef}>
        <div>
          <div className="section-num">02 / Selected Work</div>
          <div className="section-title">Projects</div>
        </div>
      </div>

      <SpiderWebToy />

      <div className="proj-list">
        {PROJECTS.map((p) => (
          <ProjectRow key={p.index} project={p} />
        ))}
      </div>
    </section>
  );
}
