"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type LoopVideoProps = {
  src: string;
  poster?: string;
  className?: string;
  label?: string;
  fallback?: ReactNode;
};

/** Muted looping video. Plays only while on screen. Falls back if the file is missing. */
export default function LoopVideo({ src, poster, className, label, fallback = null }: LoopVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = failedSrc === src;
  const inViewRef = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || failed) return;

    if (video.error || video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
      setFailedSrc(src);
      return;
    }

    video.defaultMuted = true;
    video.muted = true;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const apply = () => {
      if (motion.matches || !inViewRef.current) {
        video.pause();
        return;
      }
      void video.play().catch(() => {});
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
        apply();
      },
      { threshold: 0.2 },
    );
    io.observe(video);
    motion.addEventListener("change", apply);
    apply();

    return () => {
      io.disconnect();
      motion.removeEventListener("change", apply);
      video.pause();
    };
  }, [failed, src]);

  if (failed) return <>{fallback}</>;

  return (
    <video
      ref={videoRef}
      className={className}
      src={src}
      poster={poster}
      muted
      autoPlay
      loop
      playsInline
      preload="metadata"
      aria-hidden={label ? undefined : true}
      aria-label={label}
      onPlay={(e) => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !inViewRef.current) {
          e.currentTarget.pause();
        }
      }}
      onError={() => setFailedSrc(src)}
    />
  );
}
