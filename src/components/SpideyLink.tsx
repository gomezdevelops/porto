"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export default function SpideyLink() {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const contact = document.getElementById("contact");
    if (!contact) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    io.observe(contact);
    return () => io.disconnect();
  }, []);

  return (
    <Link href="/spiderman" className={`spidey-egg${visible ? " visible" : ""}`} ref={linkRef} aria-label="a friendly surprise, click to find out">
      <span className="doodle-note" style={{ right: "100%", bottom: 30, marginRight: 6 }}>
        click here!
        <svg viewBox="0 0 60 40" fill="none">
          <path d="M2 6 C 20 2, 40 10, 50 30" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path
            d="M42 25 L50 30 L44 34"
            stroke="currentColor"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="spidey-thread" />
      <span className="spidey-body">
        <svg viewBox="0 0 26 26" fill="none">
          <g stroke="#e8e6da" strokeWidth="1.3">
            <path d="M13 13 L3 6" />
            <path d="M13 13 L2 12" />
            <path d="M13 13 L3 19" />
            <path d="M13 13 L6 24" />
            <path d="M13 13 L23 6" />
            <path d="M13 13 L24 12" />
            <path d="M13 13 L23 19" />
            <path d="M13 13 L20 24" />
          </g>
          <ellipse cx="13" cy="13" rx="4" ry="4.6" fill="#ff4d3d" />
          <circle cx="13" cy="8.4" r="2.4" fill="#ff4d3d" />
        </svg>
      </span>
      <span className="spidey-tip">psst... click me</span>
    </Link>
  );
}
