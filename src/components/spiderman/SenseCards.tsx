"use client";

import { useState } from "react";
import { emit } from "@/lib/bus";
import { SENSE_CARDS } from "@/lib/data";

const ICONS = ["/assets/warning.jpg", "/assets/merge-conflict.jpg", "/assets/coffee.jpg"];

export default function SenseCards() {
  const [pulsing, setPulsing] = useState<number | null>(null);

  return (
    <section className="sm-section" id="sense">
      <div className="sm-section-head">
        <div className="sm-section-tag">02 &middot; spider-sense</div>
        <div className="sm-section-title">Something feels off</div>
        <p className="sm-section-desc">Hover any card. That tingling sensation is just CSS, I promise.</p>
      </div>
      <div className="sm-sense-grid">
        {SENSE_CARDS.map((card, i) => (
          <div
            key={card.title}
            className={`sm-sense-card${pulsing === i ? " pulse" : ""}`}
            onMouseEnter={() => {
              setPulsing(null);
              requestAnimationFrame(() => setPulsing(i));
              emit("sense-flash");
            }}
            onAnimationEnd={() => setPulsing(null)}
          >
            <img className="sm-sense-icon" src={ICONS[i]} alt="" />
            <div className="sm-sense-title">{card.title}</div>
            <div className="sm-sense-desc">{card.desc}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
