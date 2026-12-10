"use client";

import { Component, useEffect, useState, type ReactNode } from "react";
import { Document, Page, pdfjs } from "react-pdf";

pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

class PdfErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {}

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function PdfPlaceholder({ title }: { title: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-gradient-to-br from-slate-50 to-sky-50 px-5 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-electric/25 bg-electric/10 text-electric">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M14 2v6h6" />
          <path d="M8 13h8" />
          <path d="M8 17h5" />
        </svg>
      </div>
      <span className="rounded-full bg-electric/10 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-electric">
        PDF
      </span>
      <p className="line-clamp-2 text-xs font-semibold text-slate-600">{title}</p>
    </div>
  );
}

function usePdfAvailable(file: string): "checking" | "ready" | "missing" {
  const [status, setStatus] = useState<"checking" | "ready" | "missing">("checking");

  useEffect(() => {
    let active = true;
    const ctrl = new AbortController();
    setStatus("checking");

    fetch(file, { method: "HEAD", signal: ctrl.signal })
      .then((res) => {
        if (!active) return;
        setStatus(res.ok ? "ready" : "missing");
      })
      .catch(() => {
        if (!active) return;
        setStatus("missing");
      });

    return () => {
      active = false;
      ctrl.abort();
    };
  }, [file]);

  return status;
}

export function PdfThumbnail({ file, title }: { file: string; title: string }) {
  const availability = usePdfAvailable(file);
  const [failed, setFailed] = useState(false);

  if (availability !== "ready" || failed) {
    return <PdfPlaceholder title={title} />;
  }

  return (
    <PdfErrorBoundary fallback={<PdfPlaceholder title={title} />}>
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-slate-100">
        <Document
          file={file}
          loading={<PdfPlaceholder title={title} />}
          error={<PdfPlaceholder title={title} />}
          onLoadError={() => setFailed(true)}
          onSourceError={() => setFailed(true)}
          className="flex h-full w-full items-center justify-center"
        >
          <Page
            pageNumber={1}
            width={420}
            renderTextLayer={false}
            renderAnnotationLayer={false}
            loading={<PdfPlaceholder title={title} />}
            error={<PdfPlaceholder title={title} />}
            className="flex items-center justify-center [&_canvas]:!h-full [&_canvas]:!w-full [&_canvas]:object-cover"
          />
        </Document>
      </div>
    </PdfErrorBoundary>
  );
}

export function PdfLightboxViewer({ file, title }: { file: string; title: string }) {
  const availability = usePdfAvailable(file);
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [failed, setFailed] = useState(false);

  const unavailableFallback = (
    <div className="flex h-72 w-full max-w-lg flex-col items-center justify-center gap-3 rounded-2xl border border-white/15 bg-white/5 p-8 text-center text-white">
      <span className="rounded-full bg-electric/20 px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-electric">
        {availability === "checking" ? "Checking PDF..." : "PDF Preview Unavailable"}
      </span>
      <p className="text-base font-bold">{title}</p>
      {availability !== "checking" ? (
        <p className="text-xs text-white/65">
          Place <code className="font-mono text-white/85">{file}</code> inside{" "}
          <code className="font-mono text-white/85">public/certificates/</code> to preview it here.
        </p>
      ) : null}
    </div>
  );

  if (availability !== "ready" || failed) {
    return unavailableFallback;
  }

  return (
    <PdfErrorBoundary fallback={unavailableFallback}>
      <div className="flex flex-col items-center gap-3">
        <div className="max-h-[70vh] overflow-auto rounded-2xl border border-white/15 bg-white p-2 shadow-2xl">
          <Document
            file={file}
            loading={<div className="p-10 font-mono text-xs text-slate-500">Loading PDF...</div>}
            onLoadSuccess={({ numPages: total }) => {
              setNumPages(total);
              setPageNumber(1);
            }}
            onLoadError={() => setFailed(true)}
            onSourceError={() => setFailed(true)}
          >
            <Page
              pageNumber={pageNumber}
              width={760}
              renderTextLayer={false}
              renderAnnotationLayer={false}
              className="max-w-full [&_canvas]:!h-auto [&_canvas]:!max-w-full"
            />
          </Document>
        </div>

        {numPages > 1 ? (
          <div className="flex items-center gap-3 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white">
            <button
              type="button"
              disabled={pageNumber <= 1}
              onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
              className="rounded-full px-2 py-0.5 hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-electric disabled:opacity-40"
            >
              ← Prev page
            </button>
            <span className="font-mono">
              Page {pageNumber} of {numPages}
            </span>
            <button
              type="button"
              disabled={pageNumber >= numPages}
              onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
              className="rounded-full px-2 py-0.5 hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-electric disabled:opacity-40"
            >
              Next page →
            </button>
          </div>
        ) : null}
      </div>
    </PdfErrorBoundary>
  );
}
