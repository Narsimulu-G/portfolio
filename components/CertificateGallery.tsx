"use client";
/* eslint-disable @next/next/no-img-element */
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { sanitizeHref } from "@/lib/schemas";
import { CERTIFICATES } from "@/src/data/certificates";

const PdfThumbnail = dynamic(
  () => import("./PdfThumbnail").then((m) => m.PdfThumbnail),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-slate-100 font-mono text-[11px] uppercase tracking-widest text-slate-400">
        PDF
      </div>
    ),
  },
);

const PdfLightboxViewer = dynamic(
  () => import("./PdfThumbnail").then((m) => m.PdfLightboxViewer),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-2xl border border-white/15 bg-white/5 px-8 py-12 font-mono text-xs text-white/70">
        Loading PDF viewer...
      </div>
    ),
  },
);

function ImagePlaceholder({ title }: { title: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-50 to-sky-50 px-5 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-electric/25 bg-electric/10 text-electric">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <rect x="3" y="4" width="18" height="14" rx="2" />
          <path d="M8 20h8" />
          <path d="M12 18v2" />
          <path d="M7 10l3 3 2-2 5 4" />
        </svg>
      </div>
      <p className="line-clamp-2 text-xs font-semibold text-slate-600">{title}</p>
    </div>
  );
}

function ImageThumbnail({ file, title }: { file: string; title: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <ImagePlaceholder title={title} />;
  }

  return (
    <Image
      src={file}
      alt={`${title} certificate`}
      fill
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      onError={() => setFailed(true)}
      className="object-cover transition duration-300 group-hover:scale-105"
    />
  );
}

function LightboxImage({ file, title }: { file: string; title: string }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [file]);

  if (failed) {
    return (
      <div className="flex h-72 w-full max-w-lg flex-col items-center justify-center gap-3 rounded-2xl border border-white/15 bg-white/5 p-8 text-center text-white">
        <span className="rounded-full bg-electric/20 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-electric">
          Certificate File Pending
        </span>
        <p className="text-base font-bold">{title}</p>
        <p className="text-xs text-white/65">
          Place <code className="font-mono text-white/85">{file}</code> inside{" "}
          <code className="font-mono text-white/85">public/certificates/</code> to preview it here.
        </p>
      </div>
    );
  }

  return (
    <img
      src={file}
      alt={`${title} certificate`}
      onError={() => setFailed(true)}
      className="max-h-[72vh] w-auto max-w-full rounded-2xl border border-white/15 bg-white object-contain shadow-2xl"
    />
  );
}

export interface CertificateGalleryItem {
  title: string;
  issuer?: string;
  date?: string;
  file?: string;
  credentialUrl?: string;
}

export default function CertificateGallery({ items = CERTIFICATES }: { items?: CertificateGalleryItem[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const active = activeIndex !== null ? items[activeIndex] ?? null : null;

  const openModal = (index: number) => {
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setActiveIndex(index);
  };

  const closeModal = () => {
    setActiveIndex(null);
  };

  useEffect(() => {
    if (activeIndex === null) {
      previousFocusRef.current?.focus();
      return;
    }

    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveIndex((prev) => (prev === null ? null : (prev - 1 + items.length) % items.length));
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % items.length));
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeIndex, items.length]);

  return (
    <>
      <div data-certs className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((cert, index) => {
          const filePath = cert.file?.trim() || "";
          const isPdf = filePath.toLowerCase().endsWith(".pdf");
          const verifyHref = cert.credentialUrl ? sanitizeHref(cert.credentialUrl, "") : "";
          const metaLine = [cert.issuer, cert.date].filter(Boolean).join(" · ");
          return (
            <article
              key={`${cert.title}-${index}`}
              data-cert-card
              className="group flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl"
            >
              <button
                type="button"
                onClick={() => openModal(index)}
                aria-label={`View ${cert.title} certificate`}
                className="relative aspect-[4/3] w-full overflow-hidden rounded-t-2xl bg-slate-100 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-electric"
              >
                {!filePath ? (
                  <ImagePlaceholder title={cert.title} />
                ) : isPdf ? (
                  <div className="h-full w-full transition duration-300 group-hover:scale-105">
                    <PdfThumbnail file={filePath} title={cert.title} />
                  </div>
                ) : (
                  <ImageThumbnail file={filePath} title={cert.title} />
                )}

                <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-night/45 opacity-0 backdrop-blur-[2px] transition duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <span className="rounded-full bg-white px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-widest text-ink shadow-lg">
                    View
                  </span>
                </span>
              </button>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <h4 className="text-sm font-extrabold leading-snug text-ink">{cert.title}</h4>
                  {metaLine ? (
                    <p className="mt-1 font-mono text-xs text-slate-500">{metaLine}</p>
                  ) : null}
                </div>

                {verifyHref ? (
                  <a
                    href={verifyHref}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 self-start font-mono text-xs font-bold text-electric hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-electric"
                  >
                    Verify ↗
                  </a>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>

      {active && activeIndex !== null ? (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-night/85 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col items-center gap-4"
          >
            <div className="flex w-full items-center justify-between gap-3 text-white">
              <div className="min-w-0">
                <h4 className="truncate text-base font-extrabold sm:text-lg">{active.title}</h4>
                <p className="font-mono text-xs text-white/65">
                  {[active.issuer, active.date].filter(Boolean).join(" · ")} ({activeIndex + 1}/{items.length})
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {active.file ? (
                  <a
                    href={active.file}
                    download
                    className="rounded-full bg-electric px-4 py-2 text-xs font-bold text-white hover:bg-electric/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    Download ↓
                  </a>
                ) : null}
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={closeModal}
                  aria-label="Close certificate preview"
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-white/10 text-base font-bold text-white hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="relative flex w-full items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex - 1 + items.length) % items.length)}
                aria-label="Previous certificate"
                className="hidden h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20 bg-white/10 text-lg font-bold text-white hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:grid"
              >
                ←
              </button>

              <div className="flex min-w-0 flex-1 justify-center">
                {!active.file ? (
                  <LightboxImage file="" title={active.title} />
                ) : active.file.toLowerCase().endsWith(".pdf") ? (
                  <PdfLightboxViewer file={active.file} title={active.title} />
                ) : (
                  <LightboxImage file={active.file} title={active.title} />
                )}
              </div>

              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex + 1) % items.length)}
                aria-label="Next certificate"
                className="hidden h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20 bg-white/10 text-lg font-bold text-white hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:grid"
              >
                →
              </button>
            </div>

            <div className="flex items-center gap-3 sm:hidden">
              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex - 1 + items.length) % items.length)}
                aria-label="Previous certificate"
                className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                ← Prev
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((activeIndex + 1) % items.length)}
                aria-label="Next certificate"
                className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
