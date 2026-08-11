"use client";

import { useEffect, useState } from "react";

interface PreloaderProps {
  onDone: () => void;
}

export default function Preloader({ onDone }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [wordDone, setWordDone] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [panelsUp, setPanelsUp] = useState(false);
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    const start = performance.now();
    const duration = 1500;
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setWordDone(true);
        setTimeout(() => setHidden(true), 350);
        setTimeout(() => setPanelsUp(true), 500);
        setTimeout(() => {
          setMounted(false);
          onDone();
        }, 1500);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!mounted) return null;

  return (
    <>
      <div className={`preloader${hidden ? " hidden" : ""}`}>
        <div className="pl-word">
          <span className={wordDone ? "done" : ""}>ABIN GOMEZ</span>
        </div>
        <div className="pl-bar">
          <div className="pl-bar-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="pl-count">{progress}%</div>
      </div>
      {[0, 25, 50, 75].map((left) => (
        <div
          key={left}
          className="pl-panel"
          style={{ left: `${left}%`, transform: panelsUp ? "translateY(-100%)" : "translateY(0)" }}
        />
      ))}
    </>
  );
}
