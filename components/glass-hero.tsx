"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { DEFAULT_CONTENT } from "@/lib/defaults";
import { sanitizeHref, type PortfolioContent } from "@/lib/schemas";
import CertificateGallery from "./CertificateGallery";
import CursorMask from "./CursorMask";
import ContactForm from "./ContactForm";
import LenisScroll from "./LenisScroll";
import LoopVideo from "./LoopVideo";
import NeuralSphere from "./NeuralSphere";
import { NAV } from "./data";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const wrap = "mx-auto w-full max-w-6xl px-5 sm:px-8";
const h2 = "mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl";
const FINE = "(hover: hover) and (pointer: fine)";
const REDUCE = "(prefers-reduced-motion: reduce)";

const tilt = (e: React.PointerEvent<HTMLElement>) => {
  if (e.pointerType !== "mouse" || window.matchMedia(REDUCE).matches) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 10}deg) rotateY(${(x - 0.5) * 10}deg) translateY(-8px)`;
  el.style.setProperty("--mx", `${x * 100}%`);
  el.style.setProperty("--my", `${y * 100}%`);
};
const untilt = (e: React.PointerEvent<HTMLElement>) => {
  e.currentTarget.style.transform = "";
};

function MaskHeading({ className, text }: { className: string; text: string }) {
  const words = text.split(" ");
  return (
    <h2 className={className} data-split>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} className="inline-block overflow-hidden align-bottom pb-[0.18em] -mb-[0.18em]">
          <span data-word className="inline-block">
            {word}
            {i < words.length - 1 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
    </h2>
  );
}

function splitMetricValue(raw: string): { primary: string; secondary: string | null } {
  const trimmed = raw.trim();
  const spaceIdx = trimmed.indexOf(" ");
  if (spaceIdx === -1) return { primary: trimmed, secondary: null };
  return {
    primary: trimmed.slice(0, spaceIdx),
    secondary: trimmed.slice(spaceIdx + 1).trim() || null,
  };
}

export default function GlassHero({ content = DEFAULT_CONTENT }: { content?: PortfolioContent }) {
  const root = useRef<HTMLDivElement>(null);
  const skillStage = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const { hero, about, projects, skills, services, education, certifications, contact, seo } = content;
  const visibleProjects = projects.items.filter((p) => p.visible !== false).sort((a, b) => a.order - b.order);
  const visibleServices = services.items.filter((s) => s.visible !== false).sort((a, b) => a.order - b.order);
  const visibleEducation = education.items.filter((e) => e.visible !== false).sort((a, b) => a.order - b.order);
  const visibleCertifications = certifications.items.filter((c) => c.visible !== false).sort((a, b) => a.order - b.order);

  const primaryHref = sanitizeHref(hero.primaryButton.href, "#sec-showcase");
  const resumeHref = sanitizeHref(hero.resumeUrl, "/Gathpa_Narsimulu_Resume.pdf");
  const githubHref = contact.github ? sanitizeHref(contact.github, "") : "";
  const linkedinHref = contact.linkedin ? sanitizeHref(contact.linkedin, "") : "";
  const instagramHref = contact.instagram ? sanitizeHref(contact.instagram, "") : "";
  const emailHref = contact.showEmail && contact.email ? sanitizeHref(`mailto:${contact.email}`, "") : "";
  const phoneHref = contact.showPhone && contact.phone ? contact.phone : "";

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useGSAP(
    () => {
      const reduce = window.matchMedia(REDUCE).matches;

      const progress = root.current?.querySelector<HTMLElement>("[data-progress]");
      if (progress) {
        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => gsap.set(progress, { scaleX: self.progress }),
        });
      }

      const navLinks = gsap.utils.toArray<HTMLAnchorElement>("[data-nav]");
      const sections = ["#sec-hero", ...NAV.map(([, href]) => href)];
      sections.forEach((id, i) => {
        const isLast = i === sections.length - 1;
        const isPrevToLast = i === sections.length - 2;
        ScrollTrigger.create({
          trigger: id,
          start: isLast ? "top 78%" : "top 55%",
          end: isLast ? "max" : isPrevToLast ? "bottom 78%" : "bottom 55%",
          onToggle: (self) => {
            if (!self.isActive) return;
            navLinks.forEach((link) => link.classList.toggle("is-active", link.dataset.nav === id));
          },
        });
      });

      if (reduce) return;

      const tl = gsap.timeline();
      tl.set("[data-hero-fade]", { opacity: 0, y: 16 })
        .fromTo("[data-loader-mark]", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.32, ease: "power2.out" }, 0)
        .fromTo("[data-loader-line]", { scaleX: 0 }, { scaleX: 1, duration: 0.28, ease: "power2.inOut" }, 0.16)
        .set("[data-loader]", { pointerEvents: "none" }, 0.66)
        .to("[data-loader]", { autoAlpha: 0, duration: 0.3, ease: "power2.inOut" }, 0.66)
        .set("[data-loader]", { display: "none" }, 0.98)
        .to("[data-hero-fade]", { opacity: 1, y: 0, duration: 0.55, stagger: 0.06, ease: "power3.out", clearProps: "opacity,transform" }, 1.0)
        .fromTo("[data-portrait]", { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.75, ease: "power2.out", clearProps: "opacity,transform" }, 1.0);

      gsap.to("[data-hero-copy]", {
        y: -72,
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: "#sec-hero", start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to("[data-portrait]", {
        scale: 1.06,
        ease: "none",
        transformOrigin: "center bottom",
        scrollTrigger: { trigger: "#sec-hero", start: "top top", end: "bottom top", scrub: true },
      });

      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((heading) => {
        gsap.from(heading.querySelectorAll("[data-word]"), {
          yPercent: 120,
          duration: 0.8,
          stagger: 0.05,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: { trigger: heading, start: "top 88%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 48,
          opacity: 0,
          duration: 0.85,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 86%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const raw = el.dataset.count || "0";
        const match = /^(\d+(?:\.\d+)?)(.*)$/.exec(raw.trim());
        if (!match) {
          el.textContent = raw;
          return;
        }
        const numStr = match[1];
        const suffix = match[2] ?? "";
        const value = parseFloat(numStr);
        const decimals = numStr.includes(".") ? numStr.split(".")[1].length : 0;
        const counter = { v: 0 };
        el.textContent = `${decimals ? counter.v.toFixed(decimals) : "0"}${suffix}`;
        gsap.to(counter, {
          v: value,
          duration: 1.35,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
          onUpdate: () => {
            const num = decimals ? counter.v.toFixed(decimals) : String(Math.round(counter.v));
            el.textContent = `${num}${suffix}`;
          },
          onComplete: () => {
            el.textContent = raw;
          },
        });
      });

      const servicesEl = root.current?.querySelector("[data-services]");
      if (servicesEl) {
        gsap.from(servicesEl.querySelectorAll("[data-service]"), {
          y: 40,
          opacity: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: servicesEl, start: "top 80%", once: true },
        });
      }

      const certsEl = root.current?.querySelector("[data-certs]");
      if (certsEl) {
        gsap.from(certsEl.querySelectorAll("[data-cert-card]"), {
          y: 36,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: certsEl, start: "top 85%", once: true },
        });
      }

      const flow = (card: Element, vars: ScrollTrigger.Vars) => {
        const steps = card.querySelectorAll<HTMLElement>("[data-flow-step]");
        const line = card.querySelector<HTMLElement>("[data-flow-line]");
        if (!line || !steps.length) return;
        const timeline = gsap.timeline({ scrollTrigger: { trigger: card, ...vars } });
        timeline.fromTo(line, { scaleX: 0 }, { scaleX: 1, ease: "power2.inOut", duration: 0.9 }, 0);
        timeline.fromTo(
          steps,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, stagger: 0.14, duration: 0.3, ease: "power2.out", clearProps: "transform,opacity" },
          0.06,
        );
      };

      const projectTrack = root.current?.querySelector("[data-track]");
      if (projectTrack) {
        const cards = projectTrack.querySelectorAll("[data-project]");
        if (cards.length) {
          gsap.from(cards, {
            y: 36,
            opacity: 0,
            duration: 0.7,
            stagger: 0.09,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: projectTrack, start: "top 84%", once: true },
          });
          cards.forEach((card) => {
            flow(card, { start: "top 86%", once: true });
          });
        }
      }
    },
    { scope: root },
  );

  useEffect(() => {
    const stage = skillStage.current;
    const rootEl = root.current;
    if (!stage || !rootEl) return;
    if (window.matchMedia(REDUCE).matches) return;
    const fine = window.matchMedia(FINE);

    const badgeSetters = Array.from(stage.querySelectorAll<HTMLElement>("[data-depth]")).map((el) => ({
      depth: Number(el.dataset.depth || 0),
      x: gsap.quickTo(el, "x", { duration: 0.6, ease: "power2.out" }),
      y: gsap.quickTo(el, "y", { duration: 0.6, ease: "power2.out" }),
    }));
    const onStage = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !fine.matches) return;
      const r = stage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      badgeSetters.forEach((b) => {
        b.x(x * b.depth);
        b.y(y * b.depth);
      });
    };
    const onStageLeave = () => {
      badgeSetters.forEach((b) => {
        b.x(0);
        b.y(0);
      });
    };

    const onMag = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !fine.matches) return;
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-magnetic]");
      if (!el) return;
      const r = el.getBoundingClientRect();
      const curX = Number(gsap.getProperty(el, "x")) || 0;
      const curY = Number(gsap.getProperty(el, "y")) || 0;
      const cx = r.left - curX + r.width / 2;
      const cy = r.top - curY + r.height / 2;
      const x = Math.max(-12, Math.min(12, (e.clientX - cx) * 0.28));
      const y = Math.max(-10, Math.min(10, (e.clientY - cy) * 0.35));
      gsap.to(el, { x, y, duration: 0.35, ease: "power3.out", overwrite: "auto" });
    };
    const onMagOut = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-magnetic]");
      if (!el) return;
      const next = e.relatedTarget as Node | null;
      if (next && el.contains(next)) return;
      gsap.to(el, { x: 0, y: 0, duration: 0.55, ease: "power3.out", overwrite: "auto" });
    };

    stage.addEventListener("pointermove", onStage);
    stage.addEventListener("pointerleave", onStageLeave);
    rootEl.addEventListener("pointermove", onMag);
    rootEl.addEventListener("pointerout", onMagOut);
    return () => {
      stage.removeEventListener("pointermove", onStage);
      stage.removeEventListener("pointerleave", onStageLeave);
      rootEl.removeEventListener("pointermove", onMag);
      rootEl.removeEventListener("pointerout", onMagOut);
      gsap.killTweensOf("[data-depth], [data-magnetic]");
    };
  }, []);

  return (
    <div ref={root}>
      <LenisScroll />
      <noscript>
        <style>{`.intro-loader{display:none!important}`}</style>
      </noscript>

      <div data-progress className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left scale-x-0 bg-electric" />

      <div className="intro-loader fixed inset-0 z-[80] grid place-items-center bg-white" data-loader aria-hidden>
        <div data-loader-mark className="flex flex-col items-center">
          <span className="font-mono text-4xl font-bold tracking-[0.28em] text-ink">{seo.brandMark}</span>
          <span data-loader-line className="mt-3 h-px w-12 origin-left bg-electric" />
        </div>
      </div>

      <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
        <nav className="hidden items-center gap-1 rounded-full border border-ink/10 bg-white/70 p-1.5 shadow-lg backdrop-blur-xl md:flex">
          <a href="#sec-hero" data-nav="#sec-hero" className="rounded-full bg-ink px-4 py-2 font-mono text-xs font-bold text-white [&.is-active]:bg-electric">{seo.brandMark}</a>
          {NAV.map(([label, href]) => (
            <a key={href} href={href} data-nav={href} className="rounded-full px-4 py-2 text-sm font-semibold hover:bg-electric hover:text-white [&.is-active]:bg-electric [&.is-active]:text-white">{label}</a>
          ))}
        </nav>
        <button aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)} className="ml-auto grid h-11 w-11 place-items-center rounded-full bg-ink text-xl text-white md:hidden">
          {open ? "✕" : "☰"}
        </button>
      </header>

      {/* always mounted; visibility toggled with classes */}
      <div className={`fixed inset-0 z-40 flex flex-col items-center justify-center gap-7 bg-black/80 backdrop-blur-lg transition-opacity md:hidden ${open ? "pointer-events-auto visible opacity-100" : "pointer-events-none invisible opacity-0"}`}>
        {NAV.map(([label, href]) => (
          <a key={href} href={href} data-nav={href} onClick={() => setOpen(false)} className="text-2xl font-bold text-white [&.is-active]:text-electric">{label}</a>
        ))}
      </div>

      <main>
        <section id="sec-hero" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-gradient-to-br from-white via-white to-sky-100 lg:block">
          {hero.backgroundVideoUrl ? (
            <LoopVideo src={hero.backgroundVideoUrl} className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover" />
          ) : null}
          <div className="grid-overlay absolute inset-0 z-[1] opacity-[0.06]" />

          <div className="relative z-10 mx-auto w-full max-w-[88rem] px-5 pt-24 sm:px-8 lg:pointer-events-none lg:flex lg:min-h-[100svh] lg:items-center lg:py-20">
            <div data-hero-copy className="min-w-0 lg:pointer-events-auto lg:max-w-[30rem] xl:max-w-[38rem]">
              <div data-hero-fade className="flex flex-wrap items-center gap-3">
                <span className="inline-block rounded-full border border-electric/25 bg-electric/10 px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-electric">
                  {hero.eyebrow}
                </span>
                {hero.locationLabel ? (
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                    {hero.locationLabel}
                  </span>
                ) : null}
              </div>

              <h1 data-hero-fade className="mt-5 text-[clamp(2.2rem,4.5vw,3.75rem)] font-extrabold leading-[1.04] tracking-tight text-ink">
                {hero.headlineWords.join(" ")}
              </h1>

              {hero.headlineSubheading ? (
                <h2 data-hero-fade className="mt-2 text-[clamp(1.35rem,2.6vw,2.1rem)] font-extrabold leading-[1.12] tracking-tight text-electric">
                  {hero.headlineSubheading}
                </h2>
              ) : null}

              {hero.subtitle ? (
                <p data-hero-fade className="mt-4 text-sm font-bold text-ink sm:text-base">
                  {hero.subtitle}
                </p>
              ) : null}

              <p data-hero-fade className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                {hero.intro}
              </p>

              {hero.skillChips.length > 0 ? (
                <ul data-hero-fade className="mt-5 flex flex-wrap gap-2">
                  {hero.skillChips.map((chip) => (
                    <li
                      key={chip}
                      className="rounded-full border border-ink/10 bg-white/80 px-3.5 py-1 font-mono text-xs font-medium text-ink/80 shadow-sm transition hover:border-electric/35 hover:bg-electric/5 hover:text-electric"
                    >
                      {chip}
                    </li>
                  ))}
                </ul>
              ) : null}

              <div data-hero-fade className="mt-7 flex flex-wrap gap-3">
                <a
                  href={primaryHref}
                  data-magnetic
                  className="rounded-xl bg-electric px-6 py-3 text-sm font-bold text-white shadow-xl shadow-electric/30 transition hover:bg-electric/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-electric"
                >
                  {hero.primaryButton.label}
                </a>
                <a
                  href={resumeHref}
                  download
                  target={resumeHref.startsWith("http") ? "_blank" : undefined}
                  rel={resumeHref.startsWith("http") ? "noreferrer" : undefined}
                  data-magnetic
                  className="rounded-xl border border-ink/20 bg-white px-6 py-3 text-sm font-bold text-ink shadow-sm transition hover:border-ink/40 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                >
                  {hero.resumeLabel}
                </a>
              </div>

              {hero.showLinksRow !== false ? (
                <div data-hero-fade className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs font-semibold text-slate-500">
                  {githubHref ? (
                    <a href={githubHref} target="_blank" rel="noreferrer" className="transition hover:text-electric focus:outline-none focus-visible:ring-2 focus-visible:ring-electric">
                      GitHub
                    </a>
                  ) : null}
                  {linkedinHref ? (
                    <a href={linkedinHref} target="_blank" rel="noreferrer" className="transition hover:text-electric focus:outline-none focus-visible:ring-2 focus-visible:ring-electric">
                      LinkedIn
                    </a>
                  ) : null}
                  {instagramHref ? (
                    <a href={instagramHref} target="_blank" rel="noreferrer" className="transition hover:text-electric focus:outline-none focus-visible:ring-2 focus-visible:ring-electric">
                      Instagram
                    </a>
                  ) : null}
                  {emailHref ? (
                    <a href={emailHref} className="transition hover:text-electric focus:outline-none focus-visible:ring-2 focus-visible:ring-electric">
                      Email
                    </a>
                  ) : null}
                  {contact.extraLinks.map((lnk, idx) => {
                    const href = sanitizeHref(lnk.url, "");
                    if (!href) return null;
                    return (
                      <a
                        key={`${lnk.label}-${idx}`}
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className="transition hover:text-electric focus:outline-none focus-visible:ring-2 focus-visible:ring-electric"
                      >
                        {lnk.label}
                      </a>
                    );
                  })}
                  {hero.showPhoneInHero && phoneHref ? <span className="text-slate-600">{phoneHref}</span> : null}
                </div>
              ) : null}
            </div>
          </div>

          <div
            data-portrait
            className="relative z-[5] mx-auto mt-auto w-full max-w-md pt-6 lg:absolute lg:bottom-0 lg:right-[2%] lg:mt-0 lg:w-[min(50vw,90svh)] lg:max-w-none lg:pt-0"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-6 z-0 bg-[radial-gradient(circle_at_52%_48%,rgba(56,189,248,0.26)_0%,rgba(0,85,255,0.1)_42%,transparent_72%)]"
            />
            <div className="pointer-events-none absolute -inset-8 z-[1] opacity-75">
              <NeuralSphere />
            </div>
            <div className="relative z-10 drop-shadow-[0_0_35px_rgba(34,211,238,.45)]">
              <CursorMask
                monoSrc={hero.portraitMono.url}
                colorSrc={hero.portraitColor.url}
                className="aspect-square w-full [mask-image:linear-gradient(90deg,transparent,black_7%,black_93%,transparent)]"
              />
            </div>
          </div>
        </section>

        <section id="sec-identity" className="relative z-10 bg-white py-24">
          <div className={`${wrap} grid items-center gap-12 md:grid-cols-2`}>
            <div data-reveal>
              <div onPointerMove={tilt} onPointerLeave={untilt} className="tilt relative mx-auto aspect-[4/5] max-w-md overflow-hidden rounded-3xl shadow-2xl">
                {about.videoUrl ? (
                  <LoopVideo
                    src={about.videoUrl}
                    poster={about.photo.url}
                    label="Gathpa Narsimulu portrait"
                    className="h-full w-full object-cover"
                    fallback={<img src={about.photo.url} alt="Gathpa Narsimulu portrait" className="h-full w-full object-cover" />}
                  />
                ) : (
                  <img src={about.photo.url} alt="Gathpa Narsimulu portrait" className="h-full w-full object-cover" />
                )}
                <span className="sheen" />
              </div>
            </div>
            <div className="min-w-0">
              <span className="pill">{about.eyebrow}</span>
              <MaskHeading className={h2} text={about.heading} />
              {about.paragraphs.map((paragraph, i) => (
                <p key={i} data-reveal className={`${i === 0 ? "mt-5" : "mt-4"} whitespace-pre-line text-slate-600`}>
                  {paragraph}
                </p>
              ))}
              <dl className="mt-9 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
                {about.metrics.map((m) => {
                  const { primary, secondary } = splitMetricValue(m.value);
                  return (
                    <div
                      key={m.label}
                      className="group relative flex h-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-ink/10 bg-gradient-to-br from-white to-slate-50/90 p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-electric/30 hover:shadow-lg hover:shadow-electric/10"
                    >
                      <div>
                        <span className="mb-3 block h-0.5 w-7 rounded-full bg-electric/70 transition-all duration-200 group-hover:w-12 group-hover:bg-electric" />
                        <dd className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                          <span
                            data-count={primary}
                            className="break-words text-[clamp(1.75rem,2.8vw,2.45rem)] font-extrabold leading-none tracking-tight tabular-nums text-electric"
                          >
                            {primary}
                          </span>
                          {secondary ? (
                            <span className="break-words text-base font-extrabold leading-none text-ink/80 sm:text-lg">
                              {secondary}
                            </span>
                          ) : null}
                        </dd>
                      </div>
                      <dt className="mt-3 break-words font-mono text-[11px] font-semibold uppercase leading-snug tracking-wider text-slate-500">
                        {m.label}
                      </dt>
                    </div>
                  );
                })}
              </dl>
            </div>
          </div>
        </section>

        <section id="sec-showcase" className="bg-slate-50 py-24">
          <div className={wrap}>
            <span className="pill">{projects.eyebrow}</span>
            <MaskHeading className={h2} text={projects.heading} />
            <div data-track className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleProjects.map((p) => {
                const liveHref = p.liveUrl ? sanitizeHref(p.liveUrl, "") : "";
                const githubHref = p.githubUrl ? sanitizeHref(p.githubUrl, "") : "";
                const primaryCardHref = liveHref || githubHref;
                const primaryCardExternal =
                  primaryCardHref.startsWith("http://") || primaryCardHref.startsWith("https://");
                const liveExternal = liveHref.startsWith("http://") || liveHref.startsWith("https://");
                const githubExternal = githubHref.startsWith("http://") || githubHref.startsWith("https://");
                return (
                  <div key={p.id} data-project className="flex min-w-0">
                    <article onPointerMove={tilt} onPointerLeave={untilt} className="tilt relative flex h-full w-full flex-col overflow-hidden rounded-3xl border border-ink/10 bg-white hover:shadow-2xl">
                        {p.image?.url ? (
                          primaryCardHref ? (
                            <a
                              href={primaryCardHref}
                              target={primaryCardExternal ? "_blank" : undefined}
                              rel={primaryCardExternal ? "noreferrer" : undefined}
                              aria-label={`View ${p.name}`}
                              className="group relative z-10 block h-32 w-full shrink-0 overflow-hidden border-b border-ink/10 bg-slate-100"
                            >
                              <img
                                src={p.image.url}
                                alt={p.name}
                                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                              />
                            </a>
                          ) : (
                            <div className="relative h-32 w-full shrink-0 overflow-hidden border-b border-ink/10 bg-slate-100">
                              <img src={p.image.url} alt={p.name} className="h-full w-full object-cover" />
                            </div>
                          )
                        ) : null}
                        <div className="relative shrink-0 bg-ink px-4 py-5 sm:px-6">
                          <div className="grid-overlay absolute inset-0 invert opacity-[0.08]" />
                          <div className="pointer-events-none absolute left-[8%] right-[8%] top-1/2 h-px -translate-y-1/2" aria-hidden>
                            <div data-flow-line className="h-full origin-left bg-cyan-300" />
                          </div>
                          <div
                            className="relative z-10 grid gap-1.5"
                            style={{ gridTemplateColumns: `repeat(${Math.max(p.flowSteps.length, 1)}, minmax(0, 1fr))` }}
                          >
                            {p.flowSteps.map((step, idx) => (
                              <div key={`${step}-${idx}`} data-flow-step className="min-w-0 rounded-lg border border-cyan-400/50 bg-cyan-400/10 px-1 py-1 text-center font-mono text-[10px] text-cyan-200 sm:text-[11px]">{step}</div>
                            ))}
                          </div>
                        </div>
                        <div className="relative z-10 flex flex-1 flex-col p-5 sm:p-6">
                          <p className="font-mono text-xs font-bold uppercase text-electric">{p.tag}</p>
                          <h3 className="mt-1.5 text-xl font-extrabold text-ink">
                            {primaryCardHref ? (
                              <a
                                href={primaryCardHref}
                                target={primaryCardExternal ? "_blank" : undefined}
                                rel={primaryCardExternal ? "noreferrer" : undefined}
                                className="transition hover:text-electric focus:outline-none focus-visible:underline"
                              >
                                {p.name}
                              </a>
                            ) : (
                              p.name
                            )}
                          </h3>
                          <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600">{p.description}</p>
                          <p className="mt-3 font-mono text-[11px] text-slate-500">{p.techTags.join(" · ")}</p>
                          {(liveHref || githubHref) ? (
                            <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-ink/10 pt-4">
                              {liveHref ? (
                                <a
                                  href={liveHref}
                                  target={liveExternal ? "_blank" : undefined}
                                  rel={liveExternal ? "noreferrer" : undefined}
                                  data-magnetic
                                  className="inline-flex items-center gap-1.5 rounded-full bg-electric px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-electric/90 sm:px-5 sm:text-sm"
                                >
                                  Live Demo ↗
                                </a>
                              ) : null}
                              {githubHref ? (
                                <a
                                  href={githubHref}
                                  target={githubExternal ? "_blank" : undefined}
                                  rel={githubExternal ? "noreferrer" : undefined}
                                  data-magnetic
                                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition sm:px-5 sm:text-sm ${
                                    liveHref
                                      ? "border border-ink/20 bg-white text-ink hover:bg-ink hover:text-white"
                                      : "bg-ink text-white hover:bg-electric"
                                  }`}
                                >
                                  <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38l-.01-1.49c-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48l-.01 2.2c0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" /></svg>
                                  GitHub
                                </a>
                              ) : null}
                            </div>
                          ) : null}
                        </div>
                        <span className="sheen" />
                    </article>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="sec-skills" className="py-24">
          <div className={wrap}>
            <span className="pill">{skills.eyebrow}</span>
            <MaskHeading className={h2} text={skills.heading} />
            <div className="mt-12 grid gap-10 lg:grid-cols-2">
              <div ref={skillStage} className="relative min-h-[380px] overflow-hidden rounded-3xl border border-ink/10 bg-gradient-to-b from-white to-sky-50 sm:min-h-[480px]">
                <div className="grid-overlay absolute inset-0 opacity-[0.07]" />
                <div className="absolute left-1/2 top-1/2 -ml-16 -mt-16 h-32 w-32 [perspective:700px]">
                  <div className="cube relative h-full w-full">
                    {["rotateY(0deg)", "rotateY(90deg)", "rotateY(180deg)", "rotateY(270deg)", "rotateX(90deg)", "rotateX(-90deg)"].map((r) => (
                      <span key={r} className="font-mono text-3xl font-bold text-electric" style={{ transform: `${r} translateZ(64px)` }}>{skills.cubeLabel}</span>
                    ))}
                  </div>
                </div>
                {skills.floatingBadges.map((badge, i) => (
                  <span key={`${badge.name}-${i}`} data-depth={badge.depth} className="absolute" style={{ top: badge.top, left: badge.left }}>
                    <span className="float block rounded-xl border border-ink/10 bg-white px-4 py-2 font-mono text-sm font-bold shadow-xl" style={{ animationDelay: `${i * 0.7}s` }}>{badge.name}</span>
                  </span>
                ))}
              </div>
              <div className="space-y-6">
                {skills.groups.map((group) => (
                  <div key={group.title} data-reveal>
                    <h3 className="font-extrabold">{group.title}</h3>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {group.items.map((s) => (<li key={s} className="rounded-full border border-ink/10 bg-slate-50 px-3 py-1 text-sm">{s}</li>))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="sec-services" className="bg-slate-50 py-24">
          <div className={wrap}>
            <span className="pill">{services.eyebrow}</span>
            <MaskHeading className={h2} text={services.heading} />
            <div data-services className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {visibleServices.map((s) => (
                <div key={s.id} data-service className="flex">
                  <div onPointerMove={tilt} onPointerLeave={untilt} className="tilt relative flex w-full flex-col rounded-3xl border border-ink/10 bg-white p-6 hover:shadow-xl">
                    <h3 className="text-lg font-extrabold">{s.name}</h3>
                    <ul className="mt-4 flex-1 list-disc space-y-2 pl-4 text-sm text-slate-600 marker:text-electric">
                      {s.items.map((i) => (<li key={i}>{i}</li>))}
                    </ul>
                    <p className="mt-5 font-mono text-[11px] text-slate-500">{s.techLine}</p>
                  </div>
                </div>
              ))}
            </div>

            <div data-reveal className="mt-20 grid gap-10 md:grid-cols-2">
              <div>
                <h3 className="text-2xl font-extrabold">Education</h3>
                {visibleEducation.map((edu) => (
                  <div key={edu.id} className="mt-4">
                    <p className="font-bold">{edu.degree}</p>
                    <p className="text-sm text-slate-600">
                      {[edu.institution, edu.period, edu.detail].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-16">
              <h3 className="text-2xl font-extrabold">Certifications</h3>
              <CertificateGallery items={visibleCertifications} />
            </div>
          </div>
        </section>
      </main>

      <footer id="sec-cta-footer" className="bg-night py-24 text-white">
        <div className={wrap}>
          <MaskHeading className="text-4xl font-extrabold tracking-tight sm:text-6xl" text={contact.ctaHeading} />
          <div className="mt-8 flex flex-wrap gap-3">
            {emailHref ? (
              <a href={emailHref} data-magnetic className="rounded-full bg-electric px-7 py-3 font-bold">Get In Touch</a>
            ) : null}
            {githubHref ? (
              <a href={githubHref} target="_blank" rel="noreferrer" data-magnetic className="flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 font-semibold hover:bg-white/10">
                <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38l-.01-1.49c-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48l-.01 2.2c0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" /></svg>
                GitHub
              </a>
            ) : null}
            {linkedinHref ? (
              <a href={linkedinHref} target="_blank" rel="noreferrer" data-magnetic className="flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 font-semibold hover:bg-white/10">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" /></svg>
                LinkedIn
              </a>
            ) : null}
            {instagramHref ? (
              <a href={instagramHref} target="_blank" rel="noreferrer" data-magnetic className="flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 font-semibold hover:bg-white/10">
                Instagram
              </a>
            ) : null}
            {contact.extraLinks.map((extra) => (
              <a
                key={`${extra.label}-${extra.url}`}
                href={sanitizeHref(extra.url)}
                target="_blank"
                rel="noreferrer"
                data-magnetic
                className="flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 font-semibold hover:bg-white/10"
              >
                {extra.label}
              </a>
            ))}
          </div>
          <ContactForm />
          <div className="mt-16 grid gap-8 border-t border-white/10 pt-10 text-sm text-white/60 sm:grid-cols-2 lg:grid-cols-4">
            <p>{contact.footerBio || `Gathpa Narsimulu, AI Engineer based in ${contact.location}.`}</p>
            <ul className="space-y-1">{NAV.map(([l, h]) => (<li key={h}><a href={h} className="hover:text-white">{l}</a></li>))}</ul>
            <ul className="space-y-1">
              {githubHref ? <li><a href={githubHref} target="_blank" rel="noreferrer" className="hover:text-white">GitHub</a></li> : null}
              {linkedinHref ? <li><a href={linkedinHref} target="_blank" rel="noreferrer" className="hover:text-white">LinkedIn</a></li> : null}
              {instagramHref ? <li><a href={instagramHref} target="_blank" rel="noreferrer" className="hover:text-white">Instagram</a></li> : null}
              {contact.extraLinks.map((extra) => (
                <li key={`foot-${extra.label}-${extra.url}`}>
                  <a href={sanitizeHref(extra.url)} target="_blank" rel="noreferrer" className="hover:text-white">{extra.label}</a>
                </li>
              ))}
              {emailHref ? <li><a href={emailHref} className="break-all hover:text-white">{contact.email}</a></li> : null}
              {phoneHref ? <li><span className="text-white/80">{phoneHref}</span></li> : null}
            </ul>
            <p>{contact.copyrightText}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
