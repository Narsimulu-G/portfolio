"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/** Rotating 3D neural network that follows the pointer. */
export default function NeuralSphere() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return; // no WebGL: the page works without the 3D layer
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 7;

    const N = 170;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = i * Math.PI * (3 - Math.sqrt(5));
      pts.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r).multiplyScalar(2.4));
    }
    const links: THREE.Vector3[] = [];
    for (let i = 0; i < N; i++)
      for (let j = i + 1; j < N; j++)
        if (pts[i].distanceTo(pts[j]) < 0.78) links.push(pts[i], pts[j]);

    const group = new THREE.Group();
    const dotGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const dotMat = new THREE.PointsMaterial({ color: 0x0055ff, size: 0.055 });
    const lineGeo = new THREE.BufferGeometry().setFromPoints(links);
    const lineMat = new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 });
    group.add(new THREE.Points(dotGeo, dotMat), new THREE.LineSegments(lineGeo, lineMat));
    scene.add(group);

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let still = motion.matches;
    let frame = 0;
    let spin = 0;
    let inView = true;
    let disposed = false;

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (still && !disposed) renderer.render(scene, camera);
    };
    resize();
    window.addEventListener("resize", resize);

    const pointer = { x: 0, y: 0 };
    const move = (e: PointerEvent) => {
      if (still) return;
      pointer.x = e.clientX / window.innerWidth - 0.5;
      pointer.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", move);

    const canRun = () => !disposed && inView && !document.hidden && !still;

    const loop = () => {
      frame = 0;
      if (!canRun()) return;
      spin += 0.0022;
      group.rotation.y = spin + pointer.x * 0.9;
      group.rotation.x += (pointer.y * 0.6 - group.rotation.x) * 0.05;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(loop);
    };

    const sync = () => {
      if (still) {
        if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
        renderer.render(scene, camera);
        return;
      }
      if (canRun() && !frame) frame = requestAnimationFrame(loop);
      if (!canRun() && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    const onMotion = () => {
      still = motion.matches;
      sync();
    };
    const onVisibility = () => sync();

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    io.observe(el);
    motion.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", onVisibility);
    sync();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      io.disconnect();
      motion.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      [dotGeo, dotMat, lineGeo, lineMat, renderer].forEach((d) => d.dispose());
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} aria-hidden className="h-full w-full" />;
}
