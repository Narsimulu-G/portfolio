"use client";
import { useEffect, useRef } from "react";

interface CursorMaskProps {
  monoSrc?: string;
  colorSrc?: string;
  className?: string;
}

/** Monochrome portrait with a color layer revealed by mouse or finger. */
export default function CursorMask({
  monoSrc = "/images/hero-mono.webp",
  colorSrc = "/images/hero-color.webp",
  className = "aspect-square w-full [mask-image:linear-gradient(90deg,transparent,black_7%,black_93%,transparent)]",
}: CursorMaskProps) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const section = el.closest("section");
    if (!section) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let inView = true;
    let lastInput = -Infinity;
    const target = { x: 0.5, y: 0.38 };
    const pos = { ...target };

    const set = (cx: number, cy: number) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      target.x = (cx - r.left) / r.width;
      target.y = (cy - r.top) / r.height;
      lastInput = performance.now();
      if (!frame && inView) frame = requestAnimationFrame(tick);
    };
    const onPointer = (e: PointerEvent) => set(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => {
      if (e.touches[0]) set(e.touches[0].clientX, e.touches[0].clientY);
    };
    section.addEventListener("pointermove", onPointer);
    section.addEventListener("touchmove", onTouch, { passive: true });

    const tick = (t: number) => {
      frame = 0;
      if (!inView) return;
      // when idle, drift over the face so visitors discover the effect
      if (!motion.matches && t - lastInput > 2500) {
        target.x = 0.5 + Math.sin(t / 1300) * 0.17;
        target.y = 0.38 + Math.cos(t / 1700) * 0.12;
      }
      pos.x += (target.x - pos.x) * 0.14;
      pos.y += (target.y - pos.y) * 0.14;
      el.style.setProperty("--reveal-x", `${pos.x * 100}%`);
      el.style.setProperty("--reveal-y", `${pos.y * 100}%`);
      el.style.setProperty("--reveal-radius", `${el.clientWidth * 0.19}px`);

      const settled = Math.abs(target.x - pos.x) < 0.001 && Math.abs(target.y - pos.y) < 0.001;
      if (!motion.matches || !settled) {
        frame = requestAnimationFrame(tick);
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView && !frame) {
        frame = requestAnimationFrame(tick);
      } else if (!inView && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    io.observe(el);

    const onMotion = () => {
      if (inView && !frame) frame = requestAnimationFrame(tick);
    };
    motion.addEventListener("change", onMotion);
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      motion.removeEventListener("change", onMotion);
      section.removeEventListener("pointermove", onPointer);
      section.removeEventListener("touchmove", onTouch);
    };
  }, []);

  return (
    <div
      ref={box}
      className={`relative ${className}`}
      style={{ "--reveal-x": "50%", "--reveal-y": "38%", "--reveal-radius": "110px" } as React.CSSProperties}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={monoSrc || "/images/hero-mono.webp"} alt="Portrait of Gathpa Narsimulu" className="absolute inset-0 h-full w-full object-cover" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={colorSrc || "/images/hero-color.webp"} alt="" aria-hidden className="reveal-layer absolute inset-0 h-full w-full object-cover" />
    </div>
  );
}
