"use client";

import { useEffect, useRef } from "react";
import { on } from "@/lib/bus";

export default function CrawlSpider() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const spider = ref.current!;
    const update = () => {
      const maxScroll = document.body.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? window.scrollY / maxScroll : 0;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const perimeter = 2 * (w + h);
      const dist = pct * perimeter;
      let x: number;
      let y: number;
      let rot: number;
      if (dist < w) {
        x = dist;
        y = 4;
        rot = 90;
      } else if (dist < w + h) {
        x = w - 4;
        y = dist - w;
        rot = 180;
      } else if (dist < 2 * w + h) {
        x = w - (dist - w - h);
        y = h - 4;
        rot = 270;
      } else {
        x = 4;
        y = h - (dist - 2 * w - h);
        rot = 0;
      }
      spider.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg)`;
    };
    window.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    update();

    const offLaunch = on<number>("web-launch", (speed) => {
      if (speed < 14) return;
      spider.style.transition = "transform .18s cubic-bezier(.2,1.6,.4,1)";
      spider.style.filter = "drop-shadow(0 0 8px var(--red))";
      setTimeout(() => {
        spider.style.transition = "transform .05s linear";
        spider.style.filter = "none";
      }, 220);
    });

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      offLaunch();
    };
  }, []);

  return (
    <svg ref={ref} className="sm-crawl-spider" viewBox="0 0 26 26">
      <g stroke="var(--web)" strokeWidth="1.4" fill="none">
        <path className="leg" d="M13 13 L3 6" />
        <path className="leg" d="M13 13 L2 12" />
        <path className="leg" d="M13 13 L3 19" />
        <path className="leg" d="M13 13 L6 24" />
        <path className="leg" d="M13 13 L23 6" />
        <path className="leg" d="M13 13 L24 12" />
        <path className="leg" d="M13 13 L23 19" />
        <path className="leg" d="M13 13 L20 24" />
      </g>
      <ellipse cx="13" cy="13" rx="4.2" ry="5" fill="var(--red)" />
      <circle cx="13" cy="8" r="2.6" fill="var(--red)" />
    </svg>
  );
}
