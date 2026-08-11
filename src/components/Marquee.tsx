"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { MARQUEE_ITEMS } from "@/lib/data";
import { getLenis } from "@/lib/smoothScroll";

export default function Marquee() {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current!;
    let x = 0;
    const ticker = () => {
      x -= 1 * 0.045 * 16.6667 * 0.06;
      const wrapWidth = track.scrollWidth / 2;
      if (Math.abs(x) >= wrapWidth) x = 0;
      gsap.set(track, { x });
    };
    gsap.ticker.add(ticker);

    const lenis = getLenis();
    let onScroll: ((e: { velocity: number }) => void) | undefined;
    if (lenis) {
      onScroll = (e: { velocity: number }) => {
        const skew = gsap.utils.clamp(-14, 14, e.velocity * 1.4);
        gsap.to(track, { skewX: skew, duration: 0.5, ease: "power3.out", overwrite: "auto" });
      };
      lenis.on("scroll", onScroll);
    }

    return () => {
      gsap.ticker.remove(ticker);
      if (lenis && onScroll) lenis.off("scroll", onScroll);
    };
  }, []);

  const items = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div className="marquee-wrap">
      <div className="marquee-track" ref={trackRef}>
        <span>
          {items.map((item, i) => (
            <span key={i}>
              <i /> {item}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}
