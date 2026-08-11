"use client";

import Link from "next/link";

const NAV = [
  { target: "swing", label: "swing" },
  { target: "sense", label: "sense" },
  { target: "reflex", label: "reflex" },
];

function elasticScrollTo(destY: number) {
  const startY = window.scrollY;
  let velocity = 0;
  let pos = startY;
  const stiffness = 0.06;
  const damping = 0.78;
  function tick() {
    const force = (destY - pos) * stiffness;
    velocity = (velocity + force) * damping;
    pos += velocity;
    window.scrollTo(0, pos);
    if (Math.abs(destY - pos) > 0.6 || Math.abs(velocity) > 0.4) {
      requestAnimationFrame(tick);
    } else {
      window.scrollTo(0, destY);
    }
  }
  requestAnimationFrame(tick);
}

export default function SpidermanHeader() {
  return (
    <header className="sm-header">
      <Link className="sm-back-link" href="/">
        &#8592; back to portfolio
      </Link>
      <nav className="sm-nav">
        {NAV.map((item) => (
          <button
            key={item.target}
            className="sm-nav-link"
            onClick={() => {
              const target = document.getElementById(item.target);
              if (!target) return;
              const rect = target.getBoundingClientRect();
              const destY = window.scrollY + rect.top - 70;
              elasticScrollTo(destY);
            }}
          >
            {item.label}
          </button>
        ))}
      </nav>
      <span className="sm-logo">
        <img className="sm-nav-avatar" src="/assets/profile.jpg" alt="Abin Gomez" /> friendly neighborhood dev
      </span>
    </header>
  );
}
