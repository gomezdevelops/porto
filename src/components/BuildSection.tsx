"use client";

import { useReveal } from "@/lib/useReveal";
import { BUILD_CARDS } from "@/lib/data";

const ICONS = [
  <svg key="0" className="bicon" viewBox="0 0 24 24" fill="none" stroke="var(--ink)" strokeWidth="1.6">
    <rect x="3" y="4" width="18" height="14" rx="2" />
    <path d="M3 9h18M8 21h8M12 18v3" />
  </svg>,
  <svg key="1" className="bicon" viewBox="0 0 24 24" fill="none" stroke="var(--ink)" strokeWidth="1.6">
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12h8M12 8v8" />
  </svg>,
  <svg key="2" className="bicon" viewBox="0 0 24 24" fill="none" stroke="var(--ink)" strokeWidth="1.6">
    <path d="M4 8l8-4 8 4-8 4-8-4zM4 16l8 4 8-4M4 12l8 4 8-4" />
  </svg>,
];

export default function BuildSection() {
  const headRef = useReveal<HTMLDivElement>();

  return (
    <section className="section-pad" id="build">
      <div className="dev-comment">
        {"// cursor trail near your mouse right now is a real particle sim - gravity, drag, edge bounce, and O(n\u00b2) pairwise elastic collisions, capped at 70 particles so it stays smooth"}
      </div>
      <div className="section-head reveal-el" ref={headRef}>
        <div>
          <div className="section-num">01 / Focus</div>
          <div className="section-title">What I actually do</div>
        </div>
      </div>
      <div className="build-grid">
        {BUILD_CARDS.map((card, i) => (
          <BuildCard key={card.num} icon={ICONS[i]} num={card.num} title={card.title} desc={card.desc} />
        ))}
      </div>
    </section>
  );
}

function BuildCard({
  icon,
  num,
  title,
  desc,
}: {
  icon: React.ReactNode;
  num: string;
  title: string;
  desc: string;
}) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div className="build-card reveal-el" ref={ref}>
      <div className="bnum">{num}</div>
      {icon}
      <div className="btitle">{title}</div>
      <div className="bdesc">{desc}</div>
    </div>
  );
}
