"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const HeroCanvas = dynamic(() => import("./HeroCanvas"), { ssr: false });

interface HeroProps {
  play: boolean;
}

export default function Hero({ play }: HeroProps) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!play) return;
    const timers = [
      setTimeout(() => setStep(1), 0), // eyebrow line
      setTimeout(() => setStep(2), 300), // headline lines
      setTimeout(() => setStep(3), 900), // sub
      setTimeout(() => setStep(4), 1050), // meta
      setTimeout(() => setStep(5), 1250), // scroll cue
    ];
    return () => timers.forEach(clearTimeout);
  }, [play]);

  return (
    <section className="hero" id="top">
      <HeroCanvas />
      <div className="hero-bg-word">ship</div>
      <div className="dev-comment">
        {"// hero background is raw three.js, not a video - icosahedron + 2 torus rings + a point cloud, mouse-lerped rotation, fades out via ScrollTrigger scrub as you scroll past"}
      </div>
      <div className="hero-eyebrow">
        <span className={`line${step >= 1 ? " on" : ""}`} /> Full Stack Developer &middot; MERN &middot; Game Dev
      </div>
      <h1>
        <div className="row">
          <span className={`split-line${step >= 2 ? " in" : ""}`}>I build</span>
        </div>
        <div className="row">
          <span className={`split-line${step >= 2 ? " in" : ""}`}>things that</span>
        </div>
        <div className="row">
          <span className={`split-line${step >= 2 ? " in" : ""}`}>
            <em>actually</em> ship.
          </span>
        </div>
      </h1>
      <p className={`hero-sub${step >= 3 ? " in" : ""}`}>
        I&apos;m Abin Gomez - a full-stack developer who takes ideas from a blank repo to something real people use. Web
        apps, Discord bots played by thousands, and games built in Unity. Currently based in Kollam, Kerala, open to
        opportunities in the UAE, Saudi Arabia &amp; Qatar.
      </p>
      <div className={`hero-meta${step >= 4 ? " in" : ""}`}>
        <div className="pill">
          <span className="ping" /> Open to work
        </div>
        <div className="pill" data-cursor="mail">
          gomezdevelops@gmail.com
        </div>
        <div className="pill">Kollam, Kerala, IN</div>
      </div>
      <div className={`scroll-cue${step >= 5 ? " in" : ""}`}>
        <div className="bar" /> Scroll
      </div>
    </section>
  );
}
