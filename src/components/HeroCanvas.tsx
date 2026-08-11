"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const heroSection = canvas?.closest("section") as HTMLElement | null;
    if (!canvas || !heroSection) return;
    sectionRef.current = heroSection;

    let w = heroSection.clientWidth;
    let h = heroSection.clientHeight;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.set(0, 0, 7);

    const group = new THREE.Group();
    scene.add(group);

    const ico = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.05, 1),
      new THREE.MeshBasicMaterial({ color: 0x111008, wireframe: true, transparent: true, opacity: 0.4 }),
    );
    group.add(ico);

    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(3.05, 0.015, 8, 100),
      new THREE.MeshBasicMaterial({ color: 0xff4d3d, transparent: true, opacity: 0.55 }),
    );
    torus.rotation.x = Math.PI / 3;
    group.add(torus);

    const torus2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.5, 0.012, 8, 100),
      new THREE.MeshBasicMaterial({ color: 0x7a5cff, transparent: true, opacity: 0.4 }),
    );
    torus2.rotation.x = -Math.PI / 4;
    torus2.rotation.y = Math.PI / 5;
    group.add(torus2);

    const count = 130;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 3.7 + Math.random() * 1.7;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const points = new THREE.Points(
      ptGeo,
      new THREE.PointsMaterial({ color: 0x9be600, size: 0.035, transparent: true, opacity: 0.75 }),
    );
    group.add(points);

    let targetRotX = 0;
    let targetRotY = 0;
    const onMove = (e: MouseEvent) => {
      targetRotY = (e.clientX / window.innerWidth - 0.5) * 0.6;
      targetRotX = (e.clientY / window.innerHeight - 0.5) * 0.4;
    };
    window.addEventListener("mousemove", onMove);

    const resize = () => {
      w = heroSection.clientWidth;
      h = heroSection.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", resize);

    const tickFn = () => {
      ico.rotation.y += 0.0018;
      ico.rotation.x += 0.0009;
      torus.rotation.z += 0.0012;
      torus2.rotation.z -= 0.0009;
      points.rotation.y -= 0.0006;
      group.rotation.y += (targetRotY - group.rotation.y) * 0.04;
      group.rotation.x += (targetRotX - group.rotation.x) * 0.04;
      renderer.render(scene, camera);
    };
    gsap.ticker.add(tickFn);

    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({
      trigger: heroSection,
      start: "top top",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => {
        canvas.style.opacity = String(1 - self.progress);
      },
    });

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("resize", resize);
      gsap.ticker.remove(tickFn);
      st.kill();
      renderer.dispose();
      ico.geometry.dispose();
      (ico.material as THREE.Material).dispose();
      torus.geometry.dispose();
      (torus.material as THREE.Material).dispose();
      torus2.geometry.dispose();
      (torus2.material as THREE.Material).dispose();
      ptGeo.dispose();
      (points.material as THREE.Material).dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-webgl" />;
}
