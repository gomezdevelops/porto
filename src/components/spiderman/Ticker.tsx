"use client";

import { useEffect, useRef } from "react";
import { on } from "@/lib/bus";
import { BUGLE_TICKER } from "@/lib/data";

export function BugleTicker() {
  const items = [...BUGLE_TICKER, ...BUGLE_TICKER];
  return (
    <div className="sm-ticker">
      <span className="tag">
        DAILY BUGLE
        <small className="edition">LATE CITY EDITION</small>
      </span>
      <div className="track">
        {items.map((it, i) => (
          <span key={i}>
            <b>{it.bold}</b> {it.rest}
          </span>
        ))}
      </div>
    </div>
  );
}

export function SenseFlash() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    return on("sense-flash", () => {
      const el = ref.current;
      if (!el) return;
      el.classList.add("on");
      setTimeout(() => el.classList.remove("on"), 300);
    });
  }, []);
  return <div ref={ref} className="sm-sense-flash" id="senseFlash" />;
}
