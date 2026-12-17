"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import {
  changePasswordSchema,
  type AboutContent,
  type CertificationsContent,
  type ContactContent,
  type EducationContent,
  type HeroContent,
  type MediaLibraryContent,
  type MediaRecord,
  type ProjectsContent,
  type ServicesContent,
  type SkillsContent,
  type SeoContent,
} from "@/lib/schemas";
import MediaUploader from "./MediaUploader";
import SortableList from "./SortableList";
import { Field, Toggle, inputCls } from "./ui";

const cardCls = "rounded-2xl border border-ink/10 bg-white p-5 shadow-sm";

function splitCsv(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function HeroEditor({
  value,
  onChange,
  contact,
  onContactChange,
  onMediaAdded,
  onMediaRemoved,
  onResumeSaved,
  onError,
  onSuccess,
}: {
  value: HeroContent;
  onChange: (next: HeroContent) => void;
  contact: ContactContent;
  onContactChange: (next: ContactContent) => void;
  onMediaAdded: (asset: MediaRecord) => void;
  onMediaRemoved: (publicId: string) => void;
  onResumeSaved: (url: string) => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}) {
  const joined = value.headlineWords.join(" ");
  const [nameInput, setNameInput] = useState(joined);
  const resumeInputRef = useRef<HTMLInputElement>(null);
  const [resumeBusy, setResumeBusy] = useState(false);

  useEffect(() => {
    const normalized = nameInput.trim().replace(/\s+/g, " ");
    if (normalized !== joined) {
      setNameInput(joined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [joined]);

  const uploadResume = async (file: File) => {
    if (file.type !== "application/pdf") {
      onError("Only PDF files are allowed for the résumé.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onError("Résumé PDF must be 5 MB or smaller.");
      return;
    }
    setResumeBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/resume", { method: "POST", body: form });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        url?: string;
        filename?: string;
      };
      if (!res.ok || !data.url) {
        onError(data.error || "Résumé upload failed.");
        return;
      }
      onResumeSaved(data.url);
      onSuccess(`Uploaded ${data.filename || "résumé.pdf"} and updated live site.`);
    } catch {
      onError("Network error uploading résumé.");
    } finally {
      setResumeBusy(false);
    }
  };

  const resetResume = async () => {
    setResumeBusy(true);
    try {
      const res = await fetch("/api/admin/resume", { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { error?: string; url?: string };
      if (!res.ok || !data.url) {
        onError(data.error || "Failed to reset résumé.");
        return;
      }
      onResumeSaved(data.url);
      onSuccess("Restored default résumé PDF.");
    } catch {
      onError("Network error resetting résumé.");
    } finally {
      setResumeBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Eyebrow badge">
          <input
            className={inputCls}
            value={value.eyebrow}
            onChange={(e) => onChange({ ...value, eyebrow: e.target.value })}
          />
        </Field>
        <Field label="Location label">
          <input
            className={inputCls}
            value={value.locationLabel}
            onChange={(e) => onChange({ ...value, locationLabel: e.target.value })}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your Name / Headline (H1)">
          <input
            className={inputCls}
            value={nameInput}
            placeholder="Hi, I'm G. Narsimulu."
            onChange={(e) => {
              const raw = e.target.value;
              setNameInput(raw);
              const trimmed = raw.trim();
              onChange({ ...value, headlineWords: trimmed ? [trimmed] : [""] });
            }}
          />
        </Field>
        <Field label="Accent Headline (H2)">
          <input
            className={inputCls}
            value={value.headlineSubheading}
            placeholder="I Build Intelligent AI Applications."
            onChange={(e) => onChange({ ...value, headlineSubheading: e.target.value })}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Subtitle">
          <input
            className={inputCls}
            value={value.subtitle}
            onChange={(e) => onChange({ ...value, subtitle: e.target.value })}
          />
        </Field>
        <Field label="Résumé Button Label">
          <input
            className={inputCls}
            value={value.resumeLabel}
            onChange={(e) => onChange({ ...value, resumeLabel: e.target.value })}
          />
        </Field>
      </div>

      <div className={cardCls + " space-y-3"}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              Résumé PDF Upload
            </span>
            <span className="text-xs text-slate-500">
              Upload a new PDF (max 5 MB) to replace the downloadable résumé immediately.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={resumeInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void uploadResume(file);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              disabled={resumeBusy}
              onClick={() => resumeInputRef.current?.click()}
              className="rounded-full bg-ink px-4 py-1.5 text-xs font-bold text-white hover:bg-electric disabled:opacity-50"
            >
              {resumeBusy ? "Uploading..." : "Upload Résumé PDF"}
            </button>
            {value.resumeUrl.startsWith("/api/resume") ? (
              <button
                type="button"
                disabled={resumeBusy}
                onClick={() => void resetResume()}
                className="rounded-full border border-ink/15 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
              >
                Restore default PDF
              </button>
            ) : null}
            {value.resumeUrl ? (
              <a
                href={value.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-electric/30 px-3.5 py-1.5 text-xs font-bold text-electric hover:bg-electric/5"
              >
                Test download ↗
              </a>
            ) : null}
          </div>
        </div>
        <Field label="Résumé URL" hint="Auto-updated when you upload a PDF, or paste an external https:// link">
          <input
            className={inputCls}
            value={value.resumeUrl}
            onChange={(e) => onChange({ ...value, resumeUrl: e.target.value })}
          />
        </Field>
      </div>

      <Field label="Skill chips (comma-separated)" hint="Example: Python, Generative AI, LLMs & RAG, LangChain, FastAPI">
        <input
          className={inputCls}
          value={value.skillChips.join(", ")}
          onChange={(e) => onChange({ ...value, skillChips: splitCsv(e.target.value) })}
        />
      </Field>

      <Field label="Intro paragraph">
        <textarea
          rows={3}
          className={inputCls}
          value={value.intro}
          onChange={(e) => onChange({ ...value, intro: e.target.value })}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Primary button label">
          <input
            className={inputCls}
            value={value.primaryButton.label}
            onChange={(e) =>
              onChange({
                ...value,
                primaryButton: { ...value.primaryButton, label: e.target.value },
              })
            }
          />
        </Field>
        <Field label="Primary button link" hint="Supports #anchor, /path, https://, mailto:">
          <input
            className={inputCls}
            value={value.primaryButton.href}
            onChange={(e) =>
              onChange({
                ...value,
                primaryButton: { ...value.primaryButton, href: e.target.value },
              })
            }
          />
        </Field>
      </div>

      <Field label="Background video URL (optional)" hint="Leave empty to hide video and show the 3D sphere + gradient">
        <input
          className={inputCls}
          value={value.backgroundVideoUrl}
          onChange={(e) => onChange({ ...value, backgroundVideoUrl: e.target.value })}
          placeholder="/videos/hero-bg.mp4"
        />
      </Field>

      <div className="grid gap-6 lg:grid-cols-2">
        <MediaUploader
          label="Hero Portrait (Color Layer)"
          value={value.portraitColor}
          onChange={(next) =>
            onChange({ ...value, portraitColor: next ?? { url: "", public_id: "" } })
          }
          onUploaded={onMediaAdded}
          onDeleted={onMediaRemoved}
          onError={onError}
        />
        <MediaUploader
          label="Hero Portrait (Monochrome Base)"
          value={value.portraitMono}
          onChange={(next) =>
            onChange({ ...value, portraitMono: next ?? { url: "", public_id: "" } })
          }
          onUploaded={onMediaAdded}
          onDeleted={onMediaRemoved}
          onError={onError}
        />
      </div>

      <div className={cardCls + " space-y-4"}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/10 pb-3">
          <div>
            <h3 className="text-sm font-extrabold text-ink">
              Hero Bottom Links &amp; Mobile Number
            </h3>
            <p className="text-xs text-slate-500">
              Control GitHub, LinkedIn, Instagram, Email, Mobile Number, and Extra Links shown at the bottom of the Hero section (synced with Contact).
            </p>
          </div>
          <Toggle
            label="Show links row in Hero"
            checked={value.showLinksRow !== false}
            onChange={(showLinksRow) => onChange({ ...value, showLinksRow })}
          />
        </div>

        <ContactLinksFields
          value={contact}
          onChange={onContactChange}
          heroPhoneToggle={{
            checked: Boolean(value.showPhoneInHero),
            onChange: (showPhoneInHero) =>
              onChange({
                ...value,
                showPhoneInHero,
              }),
          }}
        />
      </div>
    </div>
  );
}

export function AboutEditor({
  value,
  onChange,
  onMediaAdded,
  onMediaRemoved,
  onError,
}: {
  value: AboutContent;
  onChange: (next: AboutContent) => void;
  onMediaAdded: (asset: MediaRecord) => void;
  onMediaRemoved: (publicId: string) => void;
  onError: (msg: string) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Eyebrow pill">
          <input
            className={inputCls}
            value={value.eyebrow}
            onChange={(e) => onChange({ ...value, eyebrow: e.target.value })}
          />
        </Field>
        <Field label="Section heading">
          <input
            className={inputCls}
            value={value.heading}
            onChange={(e) => onChange({ ...value, heading: e.target.value })}
          />
        </Field>
      </div>

      <div className={cardCls}>
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Bio Paragraphs
          </span>
          <button
            type="button"
            onClick={() => onChange({ ...value, paragraphs: [...value.paragraphs, ""] })}
            className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-white hover:bg-electric"
          >
            + Add paragraph
          </button>
        </div>
        <div className="space-y-3">
          {value.paragraphs.map((p, idx) => (
            <div key={idx} className="space-y-1.5">
              <textarea
                rows={3}
                className={inputCls}
                value={p}
                onChange={(e) => {
                  const next = value.paragraphs.slice();
                  next[idx] = e.target.value;
                  onChange({ ...value, paragraphs: next });
                }}
              />
              {value.paragraphs.length > 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...value,
                      paragraphs: value.paragraphs.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-xs font-bold text-red-600 hover:underline"
                >
                  Remove paragraph
                </button>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      <div className={cardCls}>
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Metrics
          </span>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...value,
                metrics: [...value.metrics, { value: "0", label: "New metric" }],
              })
            }
            className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-white hover:bg-electric"
          >
            + Add metric
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {value.metrics.map((m, idx) => (
            <div key={idx} className="flex items-end gap-2 rounded-xl border border-ink/10 p-3">
              <div className="w-24">
                <Field label="Value">
                  <input
                    className={inputCls}
                    value={m.value}
                    onChange={(e) => {
                      const next = value.metrics.slice();
                      next[idx] = { ...m, value: e.target.value };
                      onChange({ ...value, metrics: next });
                    }}
                  />
                </Field>
              </div>
              <div className="flex-1">
                <Field label="Label">
                  <input
                    className={inputCls}
                    value={m.label}
                    onChange={(e) => {
                      const next = value.metrics.slice();
                      next[idx] = { ...m, label: e.target.value };
                      onChange({ ...value, metrics: next });
                    }}
                  />
                </Field>
              </div>
              {value.metrics.length > 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...value,
                      metrics: value.metrics.filter((_, i) => i !== idx),
                    })
                  }
                  aria-label="Remove metric"
                  className="rounded-xl border border-red-200 px-2.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
                >
                  ✕
                </button>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      <MediaUploader
        label="About Photo / Video Poster"
        value={value.photo}
        onChange={(next) => onChange({ ...value, photo: next ?? { url: "", public_id: "" } })}
        onUploaded={onMediaAdded}
        onDeleted={onMediaRemoved}
        onError={onError}
      />

      <Field label="About Video URL (optional)" hint="Plays while in view with the photo as poster">
        <input
          className={inputCls}
          value={value.videoUrl}
          onChange={(e) => onChange({ ...value, videoUrl: e.target.value })}
          placeholder="/videos/about.mp4"
        />
      </Field>
    </div>
  );
}

export function ProjectsEditor({
  value,
  onChange,
  onMediaAdded,
  onMediaRemoved,
  onError,
}: {
  value: ProjectsContent;
  onChange: (next: ProjectsContent) => void;
  onMediaAdded: (asset: MediaRecord) => void;
  onMediaRemoved: (publicId: string) => void;
  onError: (msg: string) => void;
}) {
  const addProject = () => {
    const id = `proj-${Date.now()}`;
    onChange({
      ...value,
      items: [
        ...value.items,
        {
          id,
          name: "New AI Project",
          tag: "AI System",
          description: "Describe what this system solves.",
          flowSteps: ["Input", "Process", "Model", "Output"],
          techTags: ["Python", "FastAPI"],
          liveUrl: "",
          githubUrl: "https://github.com/Narsimulu-G",
          order: value.items.length,
          visible: true,
        },
      ],
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Eyebrow pill">
          <input
            className={inputCls}
            value={value.eyebrow}
            onChange={(e) => onChange({ ...value, eyebrow: e.target.value })}
          />
        </Field>
        <Field label="Section heading">
          <input
            className={inputCls}
            value={value.heading}
            onChange={(e) => onChange({ ...value, heading: e.target.value })}
          />
        </Field>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
          Projects ({value.items.length})
        </span>
        <button
          type="button"
          onClick={addProject}
          className="rounded-full bg-ink px-4 py-2 text-xs font-bold text-white hover:bg-electric"
        >
          + Add project
        </button>
      </div>

      <SortableList
        items={value.items}
        onReorder={(items) => onChange({ ...value, items })}
        renderItem={(proj, idx, controls) => (
          <div className={cardCls}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-3">
              <div className="flex items-center gap-3">
                {controls}
                <span className="font-mono text-xs font-bold text-slate-500">
                  #{idx + 1}
                </span>
                <span className="font-bold text-ink">{proj.name || "Untitled"}</span>
              </div>
              <div className="flex items-center gap-3">
                <Toggle
                  label={proj.visible ? "Visible" : "Hidden"}
                  checked={proj.visible}
                  onChange={(visible) => {
                    const next = value.items.slice();
                    next[idx] = { ...proj, visible };
                    onChange({ ...value, items: next });
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...value,
                      items: value.items
                        .filter((_, i) => i !== idx)
                        .map((item, o) => ({ ...item, order: o })),
                    })
                  }
                  className="rounded-full border border-red-200 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name">
                <input
                  className={inputCls}
                  value={proj.name}
                  onChange={(e) => {
                    const next = value.items.slice();
                    next[idx] = { ...proj, name: e.target.value };
                    onChange({ ...value, items: next });
                  }}
                />
              </Field>
              <Field label="Tag">
                <input
                  className={inputCls}
                  value={proj.tag}
                  onChange={(e) => {
                    const next = value.items.slice();
                    next[idx] = { ...proj, tag: e.target.value };
                    onChange({ ...value, items: next });
                  }}
                />
              </Field>
            </div>

            <div className="mt-4 space-y-4">
              <Field label="Description">
                <textarea
                  rows={2}
                  className={inputCls}
                  value={proj.description}
                  onChange={(e) => {
                    const next = value.items.slice();
                    next[idx] = { ...proj, description: e.target.value };
                    onChange({ ...value, items: next });
                  }}
                />
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Workflow steps (comma-separated)" hint="Example: PDFs, Chunks, FAISS, Gemini">
                  <input
                    className={inputCls}
                    value={proj.flowSteps.join(", ")}
                    onChange={(e) => {
                      const next = value.items.slice();
                      next[idx] = { ...proj, flowSteps: splitCsv(e.target.value) };
                      onChange({ ...value, items: next });
                    }}
                  />
                </Field>
                <Field label="Tech tags (comma-separated)" hint="Example: LangChain, Gemini, FAISS">
                  <input
                    className={inputCls}
                    value={proj.techTags.join(", ")}
                    onChange={(e) => {
                      const next = value.items.slice();
                      next[idx] = { ...proj, techTags: splitCsv(e.target.value) };
                      onChange({ ...value, items: next });
                    }}
                  />
                </Field>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Live Demo URL (optional)" hint="Deployed app / live demo URL">
                  <input
                    className={inputCls}
                    value={proj.liveUrl}
                    placeholder="https://your-demo.streamlit.app"
                    onChange={(e) => {
                      const next = value.items.slice();
                      next[idx] = { ...proj, liveUrl: e.target.value };
                      onChange({ ...value, items: next });
                    }}
                  />
                </Field>
                <Field label="GitHub link" hint="Repository URL">
                  <input
                    className={inputCls}
                    value={proj.githubUrl}
                    placeholder="https://github.com/username/repo"
                    onChange={(e) => {
                      const next = value.items.slice();
                      next[idx] = { ...proj, githubUrl: e.target.value };
                      onChange({ ...value, items: next });
                    }}
                  />
                </Field>
              </div>

              <MediaUploader
                label="Project image (optional)"
                value={proj.image}
                allowClear
                onChange={(img) => {
                  const next = value.items.slice();
                  next[idx] = { ...proj, image: img };
                  onChange({ ...value, items: next });
                }}
                onUploaded={onMediaAdded}
                onDeleted={onMediaRemoved}
                onError={onError}
              />
            </div>
          </div>
        )}
      />
    </div>
  );
}

export function SkillsEditor({
  value,
  onChange,
}: {
  value: SkillsContent;
  onChange: (next: SkillsContent) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Eyebrow pill">
          <input
            className={inputCls}
            value={value.eyebrow}
            onChange={(e) => onChange({ ...value, eyebrow: e.target.value })}
          />
        </Field>
        <Field label="Section heading">
          <input
            className={inputCls}
            value={value.heading}
            onChange={(e) => onChange({ ...value, heading: e.target.value })}
          />
        </Field>
        <Field label="3D Cube label">
          <input
            className={inputCls}
            value={value.cubeLabel}
            onChange={(e) => onChange({ ...value, cubeLabel: e.target.value })}
          />
        </Field>
      </div>

      <div className={cardCls}>
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Skill Groups
          </span>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...value,
                groups: [...value.groups, { title: "New Group", items: ["Skill"] }],
              })
            }
            className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-white hover:bg-electric"
          >
            + Add group
          </button>
        </div>
        <div className="space-y-4">
          {value.groups.map((group, idx) => (
            <div key={idx} className="rounded-xl border border-ink/10 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <input
                  className={inputCls}
                  value={group.title}
                  onChange={(e) => {
                    const next = value.groups.slice();
                    next[idx] = { ...group, title: e.target.value };
                    onChange({ ...value, groups: next });
                  }}
                />
                {value.groups.length > 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...value,
                        groups: value.groups.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-xl border border-red-200 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                ) : null}
              </div>
              <Field label="Skills (comma-separated)">
                <input
                  className={inputCls}
                  value={group.items.join(", ")}
                  onChange={(e) => {
                    const next = value.groups.slice();
                    next[idx] = { ...group, items: splitCsv(e.target.value) };
                    onChange({ ...value, groups: next });
                  }}
                />
              </Field>
            </div>
          ))}
        </div>
      </div>

      <div className={cardCls}>
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
            3D Stage Floating Badges
          </span>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...value,
                floatingBadges: [
                  ...value.floatingBadges,
                  { name: "New", top: "24%", left: "36%", depth: 45 },
                ],
              })
            }
            className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-white hover:bg-electric"
          >
            + Add badge
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {value.floatingBadges.map((b, idx) => (
            <div key={idx} className="rounded-xl border border-ink/10 p-3 space-y-2">
              <div className="flex items-center gap-2">
                <input
                  className={inputCls}
                  value={b.name}
                  placeholder="Badge label"
                  onChange={(e) => {
                    const next = value.floatingBadges.slice();
                    next[idx] = { ...b, name: e.target.value };
                    onChange({ ...value, floatingBadges: next });
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...value,
                      floatingBadges: value.floatingBadges.filter((_, i) => i !== idx),
                    })
                  }
                  className="rounded-xl border border-red-200 px-2.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
                >
                  ✕
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Field label="Top">
                  <input
                    className={inputCls}
                    value={b.top}
                    onChange={(e) => {
                      const next = value.floatingBadges.slice();
                      next[idx] = { ...b, top: e.target.value };
                      onChange({ ...value, floatingBadges: next });
                    }}
                  />
                </Field>
                <Field label="Left">
                  <input
                    className={inputCls}
                    value={b.left}
                    onChange={(e) => {
                      const next = value.floatingBadges.slice();
                      next[idx] = { ...b, left: e.target.value };
                      onChange({ ...value, floatingBadges: next });
                    }}
                  />
                </Field>
                <Field label="Depth">
                  <input
                    type="number"
                    className={inputCls}
                    value={b.depth}
                    onChange={(e) => {
                      const next = value.floatingBadges.slice();
                      next[idx] = { ...b, depth: Number(e.target.value) || 0 };
                      onChange({ ...value, floatingBadges: next });
                    }}
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ServicesEditor({
  value,
  onChange,
}: {
  value: ServicesContent;
  onChange: (next: ServicesContent) => void;
}) {
  const addService = () => {
    onChange({
      ...value,
      items: [
        ...value.items,
        {
          id: `svc-${Date.now()}`,
          name: "New Service",
          items: ["Deliverable 1", "Deliverable 2"],
          techLine: "Python · FastAPI",
          order: value.items.length,
          visible: true,
        },
      ],
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Eyebrow pill">
          <input
            className={inputCls}
            value={value.eyebrow}
            onChange={(e) => onChange({ ...value, eyebrow: e.target.value })}
          />
        </Field>
        <Field label="Section heading">
          <input
            className={inputCls}
            value={value.heading}
            onChange={(e) => onChange({ ...value, heading: e.target.value })}
          />
        </Field>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
          Services ({value.items.length})
        </span>
        <button
          type="button"
          onClick={addService}
          className="rounded-full bg-ink px-4 py-2 text-xs font-bold text-white hover:bg-electric"
        >
          + Add service
        </button>
      </div>

      <SortableList
        items={value.items}
        onReorder={(items) => onChange({ ...value, items })}
        renderItem={(svc, idx, controls) => (
          <div className={cardCls}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-3">
              <div className="flex items-center gap-3">
                {controls}
                <span className="font-bold text-ink">{svc.name || "Untitled"}</span>
              </div>
              <div className="flex items-center gap-3">
                <Toggle
                  label={svc.visible ? "Visible" : "Hidden"}
                  checked={svc.visible}
                  onChange={(visible) => {
                    const next = value.items.slice();
                    next[idx] = { ...svc, visible };
                    onChange({ ...value, items: next });
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...value,
                      items: value.items
                        .filter((_, i) => i !== idx)
                        .map((item, o) => ({ ...item, order: o })),
                    })
                  }
                  className="rounded-full border border-red-200 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Service name">
                <input
                  className={inputCls}
                  value={svc.name}
                  onChange={(e) => {
                    const next = value.items.slice();
                    next[idx] = { ...svc, name: e.target.value };
                    onChange({ ...value, items: next });
                  }}
                />
              </Field>
              <Field label="Tech stack line">
                <input
                  className={inputCls}
                  value={svc.techLine}
                  onChange={(e) => {
                    const next = value.items.slice();
                    next[idx] = { ...svc, techLine: e.target.value };
                    onChange({ ...value, items: next });
                  }}
                />
              </Field>
            </div>

            <div className="mt-4">
              <Field label="Bullet items (one per line)">
                <textarea
                  rows={3}
                  className={inputCls}
                  value={svc.items.join("\n")}
                  onChange={(e) => {
                    const next = value.items.slice();
                    next[idx] = {
                      ...svc,
                      items: e.target.value
                        .split("\n")
                        .map((line) => line.trim())
                        .filter(Boolean),
                    };
                    onChange({ ...value, items: next });
                  }}
                />
              </Field>
            </div>
          </div>
        )}
      />
    </div>
  );
}

export function CredentialsEditor({
  education,
  certifications,
  onEducationChange,
  onCertificationsChange,
  onSaveEducation,
  onResetEducation,
  onSaveCertifications,
  onResetCertifications,
  onMediaAdded,
  onError,
  onSuccess,
  saving,
  eduDirty,
  certDirty,
}: {
  education: EducationContent;
  certifications: CertificationsContent;
  onEducationChange: (next: EducationContent) => void;
  onCertificationsChange: (next: CertificationsContent) => void;
  onSaveEducation: () => void;
  onResetEducation: () => void;
  onSaveCertifications: () => void;
  onResetCertifications: () => void;
  onMediaAdded: (asset: MediaRecord) => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
  saving: boolean;
  eduDirty: boolean;
  certDirty: boolean;
}) {
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);

  const uploadCertificateFile = async (idx: number, file: File) => {
    const allowedMime = ["image/jpeg", "image/png", "application/pdf"];
    if (!allowedMime.includes(file.type)) {
      onError("Only JPG, PNG, and PDF certificate files are allowed.");
      return;
    }
    if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
      onError("Certificate file must be 5 MB or smaller.");
      return;
    }

    setUploadingIdx(idx);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/certificates/upload", {
        method: "POST",
        body: form,
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        url?: string;
        public_id?: string;
        format?: string;
        kind?: string;
      };
      if (!res.ok || !data.url) {
        onError(data.error || "Certificate upload failed.");
        return;
      }

      if (data.public_id) {
        onMediaAdded({
          url: data.url,
          public_id: data.public_id,
          format: data.format || data.kind || "png",
          createdAt: new Date().toISOString(),
        });
      }

      const next = certifications.items.slice();
      if (next[idx]) {
        next[idx] = { ...next[idx], file: data.url };
        onCertificationsChange({ items: next });
      }
      onSuccess(
        `Uploaded ${file.name} (${(data.kind || "file").toUpperCase()}). Click "Save certifications" to publish.`,
      );
    } catch {
      onError("Network error uploading certificate.");
    } finally {
      setUploadingIdx(null);
    }
  };

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-ink">
              Education {eduDirty ? <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[11px] text-amber-800">Unsaved</span> : null}
            </h3>
            <p className="text-xs text-slate-500">Degrees shown in the Services &amp; Credentials section</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                onEducationChange({
                  items: [
                    ...education.items,
                    {
                      id: `edu-${Date.now()}`,
                      degree: "Degree Name",
                      institution: "University",
                      period: "2024 to 2026",
                      detail: "",
                      order: education.items.length,
                      visible: true,
                    },
                  ],
                })
              }
              className="rounded-full bg-ink px-3.5 py-1.5 text-xs font-bold text-white hover:bg-electric"
            >
              + Add degree
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={onResetEducation}
              className="rounded-full border border-ink/15 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:text-ink"
            >
              Reset Education
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={onSaveEducation}
              className="rounded-full bg-electric px-4 py-1.5 text-xs font-bold text-white hover:bg-electric/90"
            >
              Save Education
            </button>
          </div>
        </div>

        <SortableList
          items={education.items}
          onReorder={(items) => onEducationChange({ items })}
          renderItem={(edu, idx, controls) => (
            <div className={cardCls}>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {controls}
                  <span className="font-bold text-ink">{edu.degree || "Untitled"}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Toggle
                    label={edu.visible ? "Visible" : "Hidden"}
                    checked={edu.visible}
                    onChange={(visible) => {
                      const next = education.items.slice();
                      next[idx] = { ...edu, visible };
                      onEducationChange({ items: next });
                    }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onEducationChange({
                        items: education.items
                          .filter((_, i) => i !== idx)
                          .map((item, o) => ({ ...item, order: o })),
                      })
                    }
                    className="rounded-full border border-red-200 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Degree">
                  <input
                    className={inputCls}
                    value={edu.degree}
                    onChange={(e) => {
                      const next = education.items.slice();
                      next[idx] = { ...edu, degree: e.target.value };
                      onEducationChange({ items: next });
                    }}
                  />
                </Field>
                <Field label="Institution">
                  <input
                    className={inputCls}
                    value={edu.institution}
                    onChange={(e) => {
                      const next = education.items.slice();
                      next[idx] = { ...edu, institution: e.target.value };
                      onEducationChange({ items: next });
                    }}
                  />
                </Field>
                <Field label="Period">
                  <input
                    className={inputCls}
                    value={edu.period}
                    onChange={(e) => {
                      const next = education.items.slice();
                      next[idx] = { ...edu, period: e.target.value };
                      onEducationChange({ items: next });
                    }}
                  />
                </Field>
                <Field label="Grade / Detail (optional)">
                  <input
                    className={inputCls}
                    value={edu.detail}
                    onChange={(e) => {
                      const next = education.items.slice();
                      next[idx] = { ...edu, detail: e.target.value };
                      onEducationChange({ items: next });
                    }}
                  />
                </Field>
              </div>
            </div>
          )}
        />
      </div>

      <div className="space-y-4 border-t border-ink/10 pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-ink">
              Certifications {certDirty ? <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[11px] text-amber-800">Unsaved</span> : null}
            </h3>
            <p className="text-xs text-slate-500">Drag to reorder or toggle visibility</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                onCertificationsChange({
                  items: [
                    ...certifications.items,
                    {
                      id: `cert-${Date.now()}`,
                      title: "New Certification",
                      issuer: "Provider",
                      date: "2026",
                      file: "/certificates/new-certificate.pdf",
                      credentialUrl: "",
                      order: certifications.items.length,
                      visible: true,
                    },
                  ],
                })
              }
              className="rounded-full bg-ink px-3.5 py-1.5 text-xs font-bold text-white hover:bg-electric"
            >
              + Add certification
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={onResetCertifications}
              className="rounded-full border border-ink/15 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:text-ink"
            >
              Reset Certifications
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={onSaveCertifications}
              className="rounded-full bg-electric px-4 py-1.5 text-xs font-bold text-white hover:bg-electric/90"
            >
              Save Certifications
            </button>
          </div>
        </div>

        <SortableList
          items={certifications.items}
          onReorder={(items) => onCertificationsChange({ items })}
          renderItem={(cert, idx, controls) => (
            <div className="space-y-3 rounded-2xl border border-ink/10 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {controls}
                  <span className="font-bold text-ink">{cert.title || "Untitled"}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Toggle
                    label={cert.visible ? "Visible" : "Hidden"}
                    checked={cert.visible}
                    onChange={(visible) => {
                      const next = certifications.items.slice();
                      next[idx] = { ...cert, visible };
                      onCertificationsChange({ items: next });
                    }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onCertificationsChange({
                        items: certifications.items
                          .filter((_, i) => i !== idx)
                          .map((item, o) => ({ ...item, order: o })),
                      })
                    }
                    className="rounded-full border border-red-200 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Title">
                  <input
                    className={inputCls}
                    value={cert.title}
                    onChange={(e) => {
                      const next = certifications.items.slice();
                      next[idx] = { ...cert, title: e.target.value };
                      onCertificationsChange({ items: next });
                    }}
                  />
                </Field>
                <Field label="Issuer">
                  <input
                    className={inputCls}
                    value={cert.issuer}
                    placeholder="AWS / Anthropic"
                    onChange={(e) => {
                      const next = certifications.items.slice();
                      next[idx] = { ...cert, issuer: e.target.value };
                      onCertificationsChange({ items: next });
                    }}
                  />
                </Field>
                <Field label="Date">
                  <input
                    className={inputCls}
                    value={cert.date}
                    placeholder="Nov 2026"
                    onChange={(e) => {
                      const next = certifications.items.slice();
                      next[idx] = { ...cert, date: e.target.value };
                      onCertificationsChange({ items: next });
                    }}
                  />
                </Field>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Certificate file path or URL" hint="/certificates/name.pdf (.jpg / .png) or uploaded URL">
                  <div className="space-y-2">
                    <input
                      className={inputCls}
                      value={cert.file}
                      placeholder="/certificates/aws-prompt-engineering.pdf"
                      onChange={(e) => {
                        const next = certifications.items.slice();
                        next[idx] = { ...cert, file: e.target.value };
                        onCertificationsChange({ items: next });
                      }}
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-electric/30 bg-electric/5 px-3 py-1.5 text-xs font-semibold text-electric transition hover:bg-electric/10">
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                          className="sr-only"
                          disabled={uploadingIdx === idx}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = "";
                            if (file) void uploadCertificateFile(idx, file);
                          }}
                        />
                        {uploadingIdx === idx ? "Uploading..." : "Upload Certificate (JPG / PNG / PDF)"}
                      </label>
                      {cert.file ? (
                        <a
                          href={cert.file}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-xl border border-ink/15 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:border-ink/30"
                        >
                          Preview
                        </a>
                      ) : null}
                    </div>
                  </div>
                </Field>
                <Field label="Credential verify URL (optional)">
                  <input
                    className={inputCls}
                    value={cert.credentialUrl}
                    placeholder="https://..."
                    onChange={(e) => {
                      const next = certifications.items.slice();
                      next[idx] = { ...cert, credentialUrl: e.target.value };
                      onCertificationsChange({ items: next });
                    }}
                  />
                </Field>
              </div>
            </div>
          )}
        />
      </div>
    </div>
  );
}

function ClearableUrlInput({
  value,
  placeholder,
  onChange,
  onClear,
  type = "text",
}: {
  value: string;
  placeholder?: string;
  onChange: (next: string) => void;
  onClear: () => void;
  type?: string;
}) {
  return (
    <div className="flex gap-2">
      <input
        type={type}
        className={inputCls}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      {value ? (
        <button
          type="button"
          onClick={onClear}
          className="shrink-0 rounded-xl border border-ink/15 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
        >
          Clear
        </button>
      ) : null}
    </div>
  );
}

function ContactLinksFields({
  value,
  onChange,
  includeLocation = false,
  heroPhoneToggle,
}: {
  value: ContactContent;
  onChange: (next: ContactContent) => void;
  includeLocation?: boolean;
  heroPhoneToggle?: { checked: boolean; onChange: (next: boolean) => void };
}) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className={cardCls + " space-y-3"}>
          <Field label="Email address" hint="Leave blank or turn off toggle to hide email">
            <ClearableUrlInput
              type="email"
              value={value.email}
              placeholder="you@example.com"
              onChange={(email) => onChange({ ...value, email })}
              onClear={() => onChange({ ...value, email: "", showEmail: false })}
            />
          </Field>
          <Toggle
            label="Show email on public site"
            checked={value.showEmail}
            onChange={(showEmail) => onChange({ ...value, showEmail })}
          />
        </div>

        <div className={cardCls + " space-y-3"}>
          <Field label="Mobile / Phone number" hint="Click Clear to remove, or use toggles below to hide from Hero or site">
            <ClearableUrlInput
              value={value.phone}
              placeholder="+91 ..."
              onChange={(phone) => onChange({ ...value, phone })}
              onClear={() => {
                onChange({ ...value, phone: "", showPhone: false });
                if (heroPhoneToggle) heroPhoneToggle.onChange(false);
              }}
            />
          </Field>
          <div className="flex flex-col gap-2">
            <Toggle
              label="Show phone on public site (Footer & API)"
              checked={value.showPhone}
              onChange={(showPhone) => {
                onChange({ ...value, showPhone });
                if (!showPhone && heroPhoneToggle) heroPhoneToggle.onChange(false);
              }}
            />
            {heroPhoneToggle ? (
              <Toggle
                label="Show mobile number in Hero section"
                checked={heroPhoneToggle.checked && value.showPhone}
                onChange={(next) => {
                  heroPhoneToggle.onChange(next);
                  if (next && !value.showPhone) {
                    onChange({ ...value, showPhone: true });
                  }
                }}
              />
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {includeLocation ? (
          <Field label="Location">
            <input
              className={inputCls}
              value={value.location}
              onChange={(e) => onChange({ ...value, location: e.target.value })}
            />
          </Field>
        ) : null}
        <Field label="GitHub URL (optional)">
          <ClearableUrlInput
            value={value.github}
            placeholder="https://github.com/username"
            onChange={(github) => onChange({ ...value, github })}
            onClear={() => onChange({ ...value, github: "" })}
          />
        </Field>
        <Field label="LinkedIn URL (optional)">
          <ClearableUrlInput
            value={value.linkedin}
            placeholder="https://www.linkedin.com/in/..."
            onChange={(linkedin) => onChange({ ...value, linkedin })}
            onClear={() => onChange({ ...value, linkedin: "" })}
          />
        </Field>
        <Field label="Instagram URL (optional)">
          <ClearableUrlInput
            value={value.instagram}
            placeholder="https://instagram.com/..."
            onChange={(instagram) => onChange({ ...value, instagram })}
            onClear={() => onChange({ ...value, instagram: "" })}
          />
        </Field>
      </div>

      <div className={cardCls}>
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Extra Links
          </span>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...value,
                extraLinks: [...value.extraLinks, { label: "Website", url: "https://" }],
              })
            }
            className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-white hover:bg-electric"
          >
            + Add link
          </button>
        </div>
        <div className="space-y-2">
          {value.extraLinks.length === 0 ? (
            <p className="text-xs text-slate-500">No extra links configured.</p>
          ) : null}
          {value.extraLinks.map((link, idx) => (
            <div key={idx} className="grid gap-2 sm:grid-cols-[1fr_2fr_auto]">
              <input
                className={inputCls}
                value={link.label}
                placeholder="Label"
                onChange={(e) => {
                  const next = value.extraLinks.slice();
                  next[idx] = { ...link, label: e.target.value };
                  onChange({ ...value, extraLinks: next });
                }}
              />
              <input
                className={inputCls}
                value={link.url}
                placeholder="https://..."
                onChange={(e) => {
                  const next = value.extraLinks.slice();
                  next[idx] = { ...link, url: e.target.value };
                  onChange({ ...value, extraLinks: next });
                }}
              />
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...value,
                    extraLinks: value.extraLinks.filter((_, i) => i !== idx),
                  })
                }
                className="rounded-xl border border-red-200 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ContactEditor({
  value,
  onChange,
}: {
  value: ContactContent;
  onChange: (next: ContactContent) => void;
}) {
  return (
    <div className="space-y-6">
      <Field label="Footer CTA Heading">
        <input
          className={inputCls}
          value={value.ctaHeading}
          onChange={(e) => onChange({ ...value, ctaHeading: e.target.value })}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Footer Bio Line">
          <input
            className={inputCls}
            value={value.footerBio}
            onChange={(e) => onChange({ ...value, footerBio: e.target.value })}
          />
        </Field>
        <Field label="Copyright Text">
          <input
            className={inputCls}
            value={value.copyrightText}
            onChange={(e) => onChange({ ...value, copyrightText: e.target.value })}
          />
        </Field>
      </div>

      <ContactLinksFields value={value} onChange={onChange} includeLocation />
    </div>
  );
}

export function SeoEditor({
  value,
  onChange,
  onMediaAdded,
  onMediaRemoved,
  onError,
  onSuccess,
}: {
  value: SeoContent;
  onChange: (next: SeoContent) => void;
  onMediaAdded: (asset: MediaRecord) => void;
  onMediaRemoved: (publicId: string) => void;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [confirmEnvReset, setConfirmEnvReset] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = changePasswordSchema.safeParse({
      currentPassword,
      newPassword,
      confirmPassword,
    });
    if (!parsed.success) {
      onError(parsed.error.issues[0]?.message || "Please check your password fields.");
      return;
    }

    setPwBusy(true);
    try {
      const res = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        onError(data.error || "Could not update admin password.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onSuccess("Admin password updated immediately. Your current session remains active.");
    } catch {
      onError("Network error updating admin password.");
    } finally {
      setPwBusy(false);
    }
  };

  const handleResetToEnv = async () => {
    setPwBusy(true);
    try {
      const res = await fetch("/api/admin/password", { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        onError(data.error || "Could not reset password to environment default.");
        return;
      }
      setConfirmEnvReset(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onSuccess("Admin password reset to ADMIN_PASSWORD_HASH environment variable.");
    } catch {
      onError("Network error resetting admin password.");
    } finally {
      setPwBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
        <Field label="Brand Mark">
          <input
            className={inputCls}
            value={value.brandMark}
            onChange={(e) => onChange({ ...value, brandMark: e.target.value })}
          />
        </Field>
        <Field label="Site Title">
          <input
            className={inputCls}
            value={value.title}
            onChange={(e) => onChange({ ...value, title: e.target.value })}
          />
        </Field>
      </div>
      <Field label="Meta Description">
        <textarea
          rows={3}
          className={inputCls}
          value={value.description}
          onChange={(e) => onChange({ ...value, description: e.target.value })}
        />
      </Field>
      <MediaUploader
        label="Share / OpenGraph Image"
        value={value.shareImage}
        allowClear
        onChange={(shareImage) => onChange({ ...value, shareImage })}
        onUploaded={onMediaAdded}
        onDeleted={onMediaRemoved}
        onError={onError}
      />

      <div className={cardCls}>
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-ink">Admin Password</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Change the owner login password directly without editing environment variables. Updates take effect immediately and invalidate older sessions.
            </p>
          </div>
          {!confirmEnvReset ? (
            <button
              type="button"
              disabled={pwBusy}
              onClick={() => setConfirmEnvReset(true)}
              className="rounded-xl border border-ink/15 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-ink/30 disabled:opacity-50"
            >
              Reset to env default
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pwBusy}
                onClick={() => void handleResetToEnv()}
                className="rounded-xl bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50"
              >
                {pwBusy ? "Resetting..." : "Confirm reset"}
              </button>
              <button
                type="button"
                disabled={pwBusy}
                onClick={() => setConfirmEnvReset(false)}
                className="rounded-xl border border-ink/15 px-3 py-1.5 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        <form onSubmit={(e) => void handlePasswordChange(e)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Current password">
              <input
                type="password"
                autoComplete="current-password"
                className={inputCls}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </Field>
            <Field label="New password" hint="At least 8 characters">
              <input
                type="password"
                autoComplete="new-password"
                className={inputCls}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                required
              />
            </Field>
            <Field label="Confirm new password">
              <input
                type="password"
                autoComplete="new-password"
                className={inputCls}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={8}
                required
              />
            </Field>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={pwBusy || !currentPassword || !newPassword || !confirmPassword}
              className="rounded-full bg-electric px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-50"
            >
              {pwBusy ? "Updating..." : "Update admin password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function MediaLibraryView({
  value,
  cloudinaryConfigured,
  onUploaded,
  onDeleteAsset,
  onError,
  onSuccess,
}: {
  value: MediaLibraryContent;
  cloudinaryConfigured: boolean;
  onUploaded: (asset: MediaRecord) => void;
  onDeleteAsset: (publicId: string) => Promise<void>;
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      {!cloudinaryConfigured ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Cloudinary environment variables are not set yet. Add{" "}
          <code className="font-mono text-xs">CLOUDINARY_CLOUD_NAME</code>,{" "}
          <code className="font-mono text-xs">CLOUDINARY_API_KEY</code>, and{" "}
          <code className="font-mono text-xs">CLOUDINARY_API_SECRET</code> in{" "}
          <code className="font-mono text-xs">.env.local</code> to enable image uploads.
        </div>
      ) : null}

      <MediaUploader
        label="Upload new image to Cloudinary"
        value={undefined}
        onChange={() => {}}
        onUploaded={(asset) => {
          onUploaded(asset);
          onSuccess("Image uploaded to Cloudinary.");
        }}
        onError={onError}
      />

      {value.items.length === 0 ? (
        <div className="rounded-2xl border border-ink/10 bg-white p-8 text-center text-sm text-slate-500">
          No Cloudinary uploads recorded yet. Upload an image above or inside any section editor.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {value.items.map((item) => (
            <div key={item.public_id} className="flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
              <img
                src={item.url}
                alt={item.public_id}
                className="h-44 w-full bg-slate-100 object-cover"
              />
              <div className="flex flex-1 flex-col gap-2 p-4">
                <p className="truncate font-mono text-xs font-bold text-ink">{item.public_id}</p>
                <p className="font-mono text-[11px] text-slate-500">
                  {[
                    item.format ? item.format.toUpperCase() : null,
                    item.width && item.height ? `${item.width}×${item.height}` : null,
                    item.bytes ? `${Math.round(item.bytes / 1024)} KB` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(item.url);
                      onSuccess("Copied image URL.");
                    }}
                    className="rounded-full border border-ink/15 px-3 py-1 text-xs font-bold text-ink hover:bg-slate-100"
                  >
                    Copy URL
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === item.public_id}
                    onClick={async () => {
                      setDeletingId(item.public_id);
                      await onDeleteAsset(item.public_id);
                      setDeletingId(null);
                    }}
                    className="rounded-full border border-red-200 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {deletingId === item.public_id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
