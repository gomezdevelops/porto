"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function ContactSection() {
  const btnRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const btn = btnRef.current!;
    const setX = gsap.quickTo(btn, "x", { duration: 0.5, ease: "power3" });
    const setY = gsap.quickTo(btn, "y", { duration: 0.5, ease: "power3" });
    const onMove = (e: MouseEvent) => {
      const r = btn.getBoundingClientRect();
      setX((e.clientX - r.left - r.width / 2) * 0.3);
      setY((e.clientY - r.top - r.height / 2) * 0.4);
    };
    const onLeave = () => {
      setX(0);
      setY(0);
    };
    btn.addEventListener("mousemove", onMove);
    btn.addEventListener("mouseleave", onLeave);
    return () => {
      btn.removeEventListener("mousemove", onMove);
      btn.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <section className="contact" id="contact">
      <div className="contact-blob" />
      <div className="reveal-el in">
        <div className="section-num" style={{ marginBottom: 18 }}>
          05 / Say Hello
        </div>
        <h2>
          Got an idea?
          <br />
          Let&apos;s make it <span className="em">real.</span>
        </h2>
        <a className="magnetic-btn" ref={btnRef} href="mailto:gomezdevelops@gmail.com" data-cursor="mail">
          gomezdevelops@gmail.com <span className="arrow">&rarr;</span>
        </a>
        <div className="foot-links">
          <a href="https://www.linkedin.com/in/abingomez/" target="_blank" rel="noopener" data-cursor="go">
            LinkedIn
          </a>
          <a href="https://github.com/gomezdevelops" target="_blank" rel="noopener" data-cursor="go">
            GitHub
          </a>
          <a href="tel:+917025296999" data-cursor="call">
            +91 70252 96999
          </a>
        </div>
      </div>
      <div className="foot-bottom">
        <span>&copy; 2026 Abin Gomez</span>
        <span>Kollam, Kerala, India</span>
      </div>
    </section>
  );
}
