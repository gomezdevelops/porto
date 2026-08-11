"use client";

import { useEffect, useRef, useState } from "react";
import { on } from "@/lib/bus";

export default function WantedPoster() {
  const [show, setShow] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const filteredRef = useRef<HTMLDivElement>(null);
  const flapRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  useEffect(() => on("toggle-wanted-poster", () => setShow((s) => !s)), []);

  useEffect(() => {
    if (!show) return;
    const frame = frameRef.current!;
    const filtered = filteredRef.current!;
    const flap = flapRef.current!;
    let currentF = 0;

    const apply = (f: number) => {
      currentF = Math.max(0, Math.min(1, f));
      const cut = currentF * 100;
      filtered.style.clipPath = `polygon(0% 0%, ${100 - cut}% 0%, 100% ${cut}%, 100% 100%, 0% 100%)`;
      flap.style.transform = `scale(${currentF}) rotate(${-currentF * 9}deg)`;
    };
    const fromPointer = (clientX: number, clientY: number) => {
      const rect = frame.getBoundingClientRect();
      const dx = rect.right - clientX;
      const dy = clientY - rect.top;
      return (dx + dy) / (rect.width + rect.height);
    };
    const springBack = () => {
      const step = () => {
        currentF *= 0.82;
        if (currentF < 0.01) {
          apply(0);
          return;
        }
        apply(currentF);
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const onDown = (e: MouseEvent) => {
      draggingRef.current = true;
      e.stopPropagation();
      e.preventDefault();
    };
    const onMove = (e: MouseEvent) => {
      if (draggingRef.current) apply(fromPointer(e.clientX, e.clientY));
    };
    const onUp = () => {
      if (draggingRef.current) {
        draggingRef.current = false;
        springBack();
      }
    };
    const peel = frame.querySelector<HTMLElement>(".sm-wp-peel");
    peel?.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      peel?.removeEventListener("mousedown", onDown);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [show]);

  return (
    <div className={`sm-wanted-poster${show ? " show" : ""}`}>
      <div className="sm-wp-pin" />
      <div className="sm-wp-eyebrow">Wanted by the Daily Bugle</div>
      <div className="sm-wp-photo-frame" ref={frameRef}>
        <div className="sm-wp-photo-plain">
          <img src="/assets/profile.jpg" alt="Unmasked photo" />
        </div>
        <div className="sm-wp-photo-filtered" ref={filteredRef}>
          <img src="/assets/profile.jpg" alt="Wanted photo" />
          <div className="sm-wp-halftone" />
          <div className="sm-wp-webline" />
        </div>
        <div className="sm-wp-flap" ref={flapRef} />
        <div className="sm-wp-peel" title="peel the corner" />
      </div>
      <h3 className="sm-wp-title">SPIDER-DEV</h3>
      <div className="sm-wp-sub">Alias: Your Friendly Neighborhood Developer</div>
      <div className="sm-wp-fine">
        Wanted for crimes against clean code, unauthorized use of semicolons, and one suspiciously fast bug fix.
        Reward: one decent cup of coffee, no questions asked.
      </div>
      <div className="sm-wp-byline">Issued by J. Jonah Jameson, Editor in Chief</div>
      <div className="sm-wp-hint">tug the top right corner</div>
      <button className="sm-wp-close" type="button" onClick={() => setShow(false)}>
        unpin poster
      </button>
    </div>
  );
}
