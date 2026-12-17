import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { cloneDefaultContent, cloneDefaultSection } from "./defaults";
import { getContentCollection, getDb } from "./db";
import { SECTION_SCHEMAS, type PortfolioContent, type SectionKey } from "./schemas";

export const CONTENT_CACHE_TAG = "portfolio-content";

async function fetchAllContentFromDb(): Promise<PortfolioContent> {
  const fallback = cloneDefaultContent();
  const db = await getDb();
  if (!db) return fallback;

  try {
    const docs = await getContentCollection(db).find({}).toArray();
    const byKey = new Map(docs.map((doc) => [doc._id, doc.data]));

    const result = cloneDefaultContent();
    (Object.keys(SECTION_SCHEMAS) as SectionKey[]).forEach((key) => {
      let raw: unknown = byKey.get(key);
      if (!raw) return;
      if (key === "projects" && typeof raw === "object" && raw !== null && "items" in raw) {
        const obj = raw as { items?: unknown[] };
        if (Array.isArray(obj.items)) {
          raw = {
            ...obj,
            items: obj.items.map((item) => {
              if (typeof item !== "object" || item === null) return item;
              const rec = item as Record<string, unknown>;
              return {
                ...rec,
                liveUrl: typeof rec.liveUrl === "string" ? rec.liveUrl : "",
                githubUrl:
                  typeof rec.githubUrl === "string"
                    ? rec.githubUrl
                    : typeof rec.linkUrl === "string"
                      ? rec.linkUrl
                      : "",
              };
            }),
          };
        }
      }
      if (key === "certifications" && typeof raw === "object" && raw !== null && "items" in raw) {
        const obj = raw as { items?: unknown[] };
        if (Array.isArray(obj.items)) {
          const defaultById = new Map(
            fallback.certifications.items.map((item) => [item.id, item]),
          );
          raw = {
            ...obj,
            items: obj.items.map((item) => {
              if (typeof item !== "object" || item === null) return item;
              const rec = item as Record<string, unknown>;
              const def = typeof rec.id === "string" ? defaultById.get(rec.id) : undefined;
              const hasFile = typeof rec.file === "string" && rec.file.length > 0;
              return {
                ...rec,
                title: hasFile || !def ? rec.title : def.title,
                issuer: typeof rec.issuer === "string" && rec.issuer ? rec.issuer : def?.issuer ?? "",
                date: typeof rec.date === "string" && rec.date ? rec.date : def?.date ?? "",
                file: hasFile ? rec.file : def?.file ?? "",
                credentialUrl: typeof rec.credentialUrl === "string" ? rec.credentialUrl : "",
              };
            }),
          };
        }
      }
      const parsed = SECTION_SCHEMAS[key].safeParse(raw);
      if (parsed.success) {
        (result as unknown as Record<SectionKey, unknown>)[key] = parsed.data;
      }
    });

    return result;
  } catch {
    return fallback;
  }
}

export const getCachedContent = unstable_cache(
  fetchAllContentFromDb,
  ["portfolio-content-v1"],
  {
    tags: [CONTENT_CACHE_TAG],
    revalidate: 3600,
  },
);

export async function getAdminPortfolioContent(): Promise<PortfolioContent> {
  try {
    return await fetchAllContentFromDb();
  } catch {
    return cloneDefaultContent();
  }
}

export async function getPublicPortfolioContent(): Promise<PortfolioContent> {
  let content: PortfolioContent;
  try {
    content = await getCachedContent();
  } catch {
    content = cloneDefaultContent();
  }

  return {
    ...content,
    projects: {
      ...content.projects,
      items: content.projects.items
        .filter((item) => item.visible !== false)
        .slice()
        .sort((a, b) => a.order - b.order),
    },
    services: {
      ...content.services,
      items: content.services.items
        .filter((item) => item.visible !== false)
        .slice()
        .sort((a, b) => a.order - b.order),
    },
    education: {
      items: content.education.items
        .filter((item) => item.visible !== false)
        .slice()
        .sort((a, b) => a.order - b.order),
    },
    certifications: {
      items: content.certifications.items
        .filter((item) => item.visible !== false)
        .slice()
        .sort((a, b) => a.order - b.order),
    },
    contact: {
      ...content.contact,
      phone: content.contact.showPhone ? content.contact.phone : "",
      email: content.contact.showEmail ? content.contact.email : "",
    },
  };
}

export async function saveSectionContent<K extends SectionKey>(
  key: K,
  data: PortfolioContent[K],
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = await getDb();
  if (!db) {
    return { ok: false, error: "Database is not configured or unreachable." };
  }

  await getContentCollection(db).updateOne(
    { _id: key },
    { $set: { data, updatedAt: new Date() } },
    { upsert: true },
  );

  revalidateContentCache();
  return { ok: true };
}

export async function resetSectionToDefault<K extends SectionKey>(
  key: K,
): Promise<{ ok: true; data: PortfolioContent[K] } | { ok: false; error: string }> {
  const defaults = cloneDefaultSection(key);
  const res = await saveSectionContent(key, defaults);
  if (!res.ok) return res;
  return { ok: true, data: defaults };
}

export function revalidateContentCache(): void {
  revalidateTag(CONTENT_CACHE_TAG, { expire: 0 });
  revalidatePath("/", "layout");
  revalidatePath("/");
}
