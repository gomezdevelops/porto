"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Lenis from "lenis";
import gsap from "gsap";
import Preloader from "@/components/Preloader";
import CursorSystem from "@/components/CursorSystem";
import FloatingShapes from "@/components/FloatingShapes";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import BuildSection from "@/components/BuildSection";
import ProjectsSection from "@/components/ProjectsSection";
import Terminal from "@/components/Terminal";
import ContactSection from "@/components/ContactSection";
import CommandPalette from "@/components/CommandPalette";
import MatrixRain from "@/components/MatrixRain";
import DevCommentary from "@/components/DevCommentary";
import SpideyLink from "@/components/SpideyLink";
import { setLenis } from "@/lib/smoothScroll";

const PlaygroundSection = dynamic(() => import("@/components/playground/PlaygroundSection"), { ssr: false });
const SnakeGame = dynamic(() => import("@/components/SnakeGame"), { ssr: false });

export default function Home() {
  const [heroReady, setHeroReady] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    setLenis(lenis);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    lenis.on("scroll", () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? window.scrollY / max : 0);
    });

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  return (
    <>
      <Preloader onDone={() => setHeroReady(true)} />
      <div className="progress" style={{ transform: `scaleX(${scrollProgress})` }} />
      <CursorSystem />
      <FloatingShapes />
      <Header />

      <Hero play={heroReady} />
      <Marquee />
      <BuildSection />
      <ProjectsSection />
      <PlaygroundSection />
      <Terminal />
      <ContactSection />

      <MatrixRain />
      <DevCommentary />
      <SpideyLink />
      <CommandPalette />
      <SnakeGame />
    </>
  );
}
