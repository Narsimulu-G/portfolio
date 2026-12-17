"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SECTION_SCHEMAS, type MediaRecord, type PortfolioContent, type SectionKey } from "@/lib/schemas";
import {
  AboutEditor,
  ContactEditor,
  CredentialsEditor,
  HeroEditor,
  MediaLibraryView,
  ProjectsEditor,
  SeoEditor,
  ServicesEditor,
  SkillsEditor,
} from "./editors";
import InboxView from "./InboxView";
import { ConfirmDialog, SectionHeader, ToastStack, type ToastItem } from "./ui";

type TabId =
  | "hero"
  | "about"
  | "projects"
  | "skills"
  | "services"
  | "credentials"
  | "contact"
  | "seo"
  | "media"
  | "inbox";

const TABS: { id: TabId; label: string }[] = [
  { id: "hero", label: "Hero" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "services", label: "Services" },
  { id: "credentials", label: "Education & Certs" },
  { id: "contact", label: "Contact" },
  { id: "seo", label: "SEO & Settings" },
  { id: "media", label: "Media Library" },
  { id: "inbox", label: "Inbox" },
];

export default function AdminDashboard({
  initialContent,
  dbConnected,
  cloudinaryConfigured,
}: {
  initialContent: PortfolioContent;
  dbConnected: boolean;
  cloudinaryConfigured: boolean;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState<PortfolioContent>(initialContent);
  const [draft, setDraft] = useState<PortfolioContent>(initialContent);
  const [tab, setTab] = useState<TabId>("hero");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [pendingTab, setPendingTab] = useState<TabId | null>(null);
  const [resetSection, setResetSection] = useState<SectionKey | null>(null);

  const pushToast = (kind: "success" | "error", message: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, kind, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const isSectionDirty = (key: SectionKey) =>
    JSON.stringify(draft[key]) !== JSON.stringify(saved[key]);

  const isTabDirty = (currentTab: TabId): boolean => {
    if (currentTab === "media" || currentTab === "inbox") return false;
    if (currentTab === "hero") {
      return isSectionDirty("hero") || isSectionDirty("contact");
    }
    if (currentTab === "credentials") {
      return isSectionDirty("education") || isSectionDirty("certifications");
    }
    return isSectionDirty(currentTab);
  };

  const currentDirty = isTabDirty(tab);

  useEffect(() => {
    const anyDirty = (Object.keys(SECTION_SCHEMAS) as SectionKey[]).some((k) =>
      k !== "media" && JSON.stringify(draft[k]) !== JSON.stringify(saved[k]),
    );
    if (!anyDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [draft, saved]);

  const handleSelectTab = (next: TabId) => {
    setMobileMenu(false);
    if (next === tab) return;
    if (currentDirty) {
      setPendingTab(next);
      return;
    }
    setTab(next);
  };

  const discardAndSwitch = () => {
    if (!pendingTab) return;
    if (tab === "hero") {
      setDraft((prev) => ({
        ...prev,
        hero: saved.hero,
        contact: saved.contact,
      }));
    } else if (tab === "credentials") {
      setDraft((prev) => ({
        ...prev,
        education: saved.education,
        certifications: saved.certifications,
      }));
    } else if (tab !== "media" && tab !== "inbox") {
      setDraft((prev) => ({ ...prev, [tab]: saved[tab] }));
    }
    setTab(pendingTab);
    setPendingTab(null);
  };

  const saveSection = async <K extends SectionKey>(section: K) => {
    const schema = SECTION_SCHEMAS[section];
    const parsed = schema.safeParse(draft[section]);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      const path = firstIssue?.path.length ? `${firstIssue.path.join(".")}: ` : "";
      pushToast("error", `${path}${firstIssue?.message ?? "Please check form fields."}`);
      return;
    }

    // When saving from Hero tab, also persist contact changes (phone/links edited there)
    const alsoSaveContact = section === "hero" && isSectionDirty("contact");
    let parsedContact: PortfolioContent["contact"] | null = null;
    if (alsoSaveContact) {
      const contactCheck = SECTION_SCHEMAS.contact.safeParse(draft.contact);
      if (!contactCheck.success) {
        const firstIssue = contactCheck.error.issues[0];
        const path = firstIssue?.path.length ? `${firstIssue.path.join(".")}: ` : "";
        pushToast("error", `${path}${firstIssue?.message ?? "Please check Contact link fields."}`);
        return;
      }
      parsedContact = contactCheck.data;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/content/${section}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        data?: PortfolioContent[K];
      };
      if (!res.ok || !json.data) {
        pushToast("error", json.error || "Failed to save changes.");
        return;
      }

      let savedContactData: PortfolioContent["contact"] | null = null;
      if (alsoSaveContact && parsedContact) {
        const cRes = await fetch("/api/admin/content/contact", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsedContact),
        });
        const cJson = (await cRes.json().catch(() => ({}))) as {
          error?: string;
          data?: PortfolioContent["contact"];
        };
        if (!cRes.ok || !cJson.data) {
          setSaved((prev) => ({ ...prev, [section]: json.data }));
          setDraft((prev) => ({ ...prev, [section]: json.data }));
          pushToast("error", cJson.error || "Hero saved, but Contact links failed to save.");
          return;
        }
        savedContactData = cJson.data;
      }

      setSaved((prev) => ({
        ...prev,
        [section]: json.data,
        ...(savedContactData ? { contact: savedContactData } : {}),
      }));
      setDraft((prev) => ({
        ...prev,
        [section]: json.data,
        ...(savedContactData ? { contact: savedContactData } : {}),
      }));
      pushToast("success", "Saved and revalidated live site.");
    } catch {
      pushToast("error", "Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  const confirmReset = async () => {
    if (!resetSection) return;
    const target = resetSection;
    setResetSection(null);
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/content/${target}/reset`, {
        method: "POST",
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        data?: PortfolioContent[typeof target];
      };
      if (!res.ok || !json.data) {
        pushToast("error", json.error || "Failed to reset section.");
        return;
      }
      setSaved((prev) => ({ ...prev, [target]: json.data }));
      setDraft((prev) => ({ ...prev, [target]: json.data }));
      pushToast("success", "Section reset to defaults.");
    } catch {
      pushToast("error", "Network error while resetting.");
    } finally {
      setSaving(false);
    }
  };

  const addMediaRecord = (asset: MediaRecord) => {
    const nextMedia = {
      items: [asset, ...draft.media.items.filter((m) => m.public_id !== asset.public_id)],
    };
    setDraft((prev) => ({ ...prev, media: nextMedia }));
    setSaved((prev) => ({ ...prev, media: nextMedia }));
  };

  const removeMediaRecord = (publicId: string) => {
    const nextMedia = {
      items: draft.media.items.filter((m) => m.public_id !== publicId),
    };
    setDraft((prev) => ({ ...prev, media: nextMedia }));
    setSaved((prev) => ({ ...prev, media: nextMedia }));
  };

  const deleteFromLibrary = async (publicId: string) => {
    try {
      const res = await fetch("/api/admin/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ public_id: publicId }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        pushToast("error", data.error || "Failed to delete asset.");
        return;
      }
      removeMediaRecord(publicId);
      pushToast("success", "Asset deleted from Cloudinary.");
    } catch {
      pushToast("error", "Network error deleting asset.");
    }
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const meta: Record<TabId, { title: string; subtitle: string }> = {
    hero: { title: "Hero Section", subtitle: "Headline, intro, primary call-to-action, portraits, and hero background video." },
    about: { title: "About Section", subtitle: "Approach heading, bio paragraphs, portrait/video, and metrics." },
    projects: { title: "Projects", subtitle: "Drag to reorder cards, toggle visibility, and update workflow steps." },
    skills: { title: "Skills & Ecosystem", subtitle: "Skill groups and floating 3D stage badges." },
    services: { title: "Services", subtitle: "Offerings, deliverables, visibility, and card order." },
    credentials: { title: "Education & Certifications", subtitle: "Manage academic degrees and certifications." },
    contact: { title: "Contact & Links", subtitle: "Social links, footer CTA, and email/phone visibility controls." },
    seo: { title: "SEO & Settings", subtitle: "Page title, meta description, and social share image." },
    media: { title: "Media Library", subtitle: "Upload, inspect, copy, and delete Cloudinary image assets." },
    inbox: { title: "Contact Inbox", subtitle: "Messages submitted through the public footer contact form." },
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-white/95 px-4 py-3 backdrop-blur sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-label="Toggle navigation"
              className="grid h-9 w-9 place-items-center rounded-xl border border-ink/15 bg-white text-sm font-bold text-ink md:hidden"
            >
              {mobileMenu ? "✕" : "☰"}
            </button>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink font-mono text-xs font-bold text-white">
              GN
            </span>
            <div>
              <h1 className="text-sm font-extrabold tracking-tight text-ink sm:text-base">
                Portfolio Admin
              </h1>
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                {dbConnected ? "MongoDB Connected" : "Fallback Defaults Mode (No DB)"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-ink/15 bg-white px-3.5 py-1.5 text-xs font-bold text-ink hover:border-electric hover:text-electric sm:text-sm"
            >
              View site ↗
            </a>
            <button
              type="button"
              onClick={() => void logout()}
              className="rounded-full bg-ink px-3.5 py-1.5 text-xs font-bold text-white hover:bg-electric sm:text-sm"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 md:grid-cols-[230px_1fr]">
        <aside
          className={`${
            mobileMenu ? "block" : "hidden"
          } space-y-1 rounded-2xl border border-ink/10 bg-white p-3 shadow-sm md:block md:self-start md:sticky md:top-20`}
        >
          {TABS.map((item) => {
            const active = item.id === tab;
            const dirty = isTabDirty(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                  active
                    ? "bg-electric text-white shadow-sm"
                    : "text-slate-700 hover:bg-slate-100 hover:text-ink"
                }`}
              >
                <span>{item.label}</span>
                {dirty ? (
                  <span
                    className={`h-2 w-2 rounded-full ${
                      active ? "bg-white" : "bg-amber-500"
                    }`}
                  />
                ) : null}
              </button>
            );
          })}
        </aside>

        <main className="min-w-0 space-y-6">
          {!dbConnected ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <strong>MongoDB is not connected.</strong> Set <code className="font-mono text-xs">MONGODB_URI</code> in{" "}
              <code className="font-mono text-xs">.env.local</code> and run <code className="font-mono text-xs">npm run seed</code> to persist changes.
            </div>
          ) : null}

          <div className="rounded-3xl border border-ink/10 bg-white p-5 shadow-sm sm:p-8">
            <SectionHeader
              title={meta[tab].title}
              subtitle={meta[tab].subtitle}
              dirty={currentDirty}
              saving={saving}
              onSave={
                tab !== "media" && tab !== "inbox" && tab !== "credentials"
                  ? () => void saveSection(tab)
                  : undefined
              }
              onReset={
                tab !== "media" && tab !== "inbox" && tab !== "credentials"
                  ? () => setResetSection(tab)
                  : undefined
              }
            />

            <div className="mt-6">
              {tab === "hero" ? (
                <HeroEditor
                  value={draft.hero}
                  onChange={(hero) => setDraft((prev) => ({ ...prev, hero }))}
                  contact={draft.contact}
                  onContactChange={(contact) => setDraft((prev) => ({ ...prev, contact }))}
                  onMediaAdded={addMediaRecord}
                  onMediaRemoved={removeMediaRecord}
                  onResumeSaved={(resumeUrl) => {
                    setDraft((prev) => ({ ...prev, hero: { ...prev.hero, resumeUrl } }));
                    setSaved((prev) => ({ ...prev, hero: { ...prev.hero, resumeUrl } }));
                  }}
                  onError={(msg) => pushToast("error", msg)}
                  onSuccess={(msg) => pushToast("success", msg)}
                />
              ) : null}

              {tab === "about" ? (
                <AboutEditor
                  value={draft.about}
                  onChange={(about) => setDraft((prev) => ({ ...prev, about }))}
                  onMediaAdded={addMediaRecord}
                  onMediaRemoved={removeMediaRecord}
                  onError={(msg) => pushToast("error", msg)}
                />
              ) : null}

              {tab === "projects" ? (
                <ProjectsEditor
                  value={draft.projects}
                  onChange={(projects) => setDraft((prev) => ({ ...prev, projects }))}
                  onMediaAdded={addMediaRecord}
                  onMediaRemoved={removeMediaRecord}
                  onError={(msg) => pushToast("error", msg)}
                />
              ) : null}

              {tab === "skills" ? (
                <SkillsEditor
                  value={draft.skills}
                  onChange={(skills) => setDraft((prev) => ({ ...prev, skills }))}
                />
              ) : null}

              {tab === "services" ? (
                <ServicesEditor
                  value={draft.services}
                  onChange={(services) => setDraft((prev) => ({ ...prev, services }))}
                />
              ) : null}

              {tab === "credentials" ? (
                <CredentialsEditor
                  education={draft.education}
                  certifications={draft.certifications}
                  onEducationChange={(education) => setDraft((prev) => ({ ...prev, education }))}
                  onCertificationsChange={(certifications) =>
                    setDraft((prev) => ({ ...prev, certifications }))
                  }
                  onSaveEducation={() => void saveSection("education")}
                  onResetEducation={() => setResetSection("education")}
                  onSaveCertifications={() => void saveSection("certifications")}
                  onResetCertifications={() => setResetSection("certifications")}
                  onMediaAdded={addMediaRecord}
                  onError={(msg) => pushToast("error", msg)}
                  onSuccess={(msg) => pushToast("success", msg)}
                  saving={saving}
                  eduDirty={isSectionDirty("education")}
                  certDirty={isSectionDirty("certifications")}
                />
              ) : null}

              {tab === "contact" ? (
                <ContactEditor
                  value={draft.contact}
                  onChange={(contact) => setDraft((prev) => ({ ...prev, contact }))}
                />
              ) : null}

              {tab === "seo" ? (
                <SeoEditor
                  value={draft.seo}
                  onChange={(seo) => setDraft((prev) => ({ ...prev, seo }))}
                  onMediaAdded={addMediaRecord}
                  onMediaRemoved={removeMediaRecord}
                  onError={(msg) => pushToast("error", msg)}
                  onSuccess={(msg) => pushToast("success", msg)}
                />
              ) : null}

              {tab === "media" ? (
                <MediaLibraryView
                  value={draft.media}
                  cloudinaryConfigured={cloudinaryConfigured}
                  onUploaded={addMediaRecord}
                  onDeleteAsset={deleteFromLibrary}
                  onError={(msg) => pushToast("error", msg)}
                  onSuccess={(msg) => pushToast("success", msg)}
                />
              ) : null}

              {tab === "inbox" ? (
                <InboxView
                  onError={(msg) => pushToast("error", msg)}
                  onSuccess={(msg) => pushToast("success", msg)}
                />
              ) : null}
            </div>
          </div>
        </main>
      </div>

      <ConfirmDialog
        open={pendingTab !== null}
        title="Discard unsaved changes?"
        message="You have unsaved edits in this section. Switching sections will discard them."
        confirmLabel="Discard & switch"
        danger
        onConfirm={discardAndSwitch}
        onCancel={() => setPendingTab(null)}
      />

      <ConfirmDialog
        open={resetSection !== null}
        title="Reset section to defaults?"
        message="This will overwrite this section in MongoDB with the original portfolio defaults and refresh the live site."
        confirmLabel="Reset section"
        danger
        onConfirm={() => void confirmReset()}
        onCancel={() => setResetSection(null)}
      />

      <ToastStack
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
