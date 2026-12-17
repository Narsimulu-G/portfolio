import { z } from "zod";

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function cleanText(value: string): string {
  return value.replace(CONTROL_CHARS, "").trim();
}

const cleanString = (min = 0, max = 500) =>
  z
    .string()
    .transform(cleanText)
    .pipe(z.string().min(min).max(max));

export function isSafeHref(value: string, options?: { allowHash?: boolean; allowRelative?: boolean }): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (options?.allowHash && /^#[A-Za-z0-9_-]+$/.test(trimmed)) return true;
  if (options?.allowRelative && /^\/(?!\/)[^\s]*$/.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:" || parsed.protocol === "mailto:";
  } catch {
    return false;
  }
}

export function sanitizeHref(value: string | undefined | null, fallback = "#"): string {
  if (!value) return fallback;
  const trimmed = cleanText(value);
  return isSafeHref(trimmed, { allowHash: true, allowRelative: true }) ? trimmed : fallback;
}

const safeLinkSchema = (options?: { allowHash?: boolean; allowRelative?: boolean }) =>
  z
    .string()
    .transform(cleanText)
    .refine((v) => isSafeHref(v, options), {
      message: "Must be a valid http, https, or mailto URL",
    });

const optionalHttpUrlSchema = z
  .string()
  .transform(cleanText)
  .refine((v) => v === "" || isSafeHref(v, { allowHash: false, allowRelative: false }), {
    message: "Must be a valid http or https URL",
  });

const optionalAssetUrlSchema = z
  .string()
  .transform(cleanText)
  .refine((v) => v === "" || isSafeHref(v, { allowHash: false, allowRelative: true }), {
    message: "Must be a valid http(s) URL or local / path",
  });

export const mediaAssetSchema = z.object({
  url: z
    .string()
    .transform(cleanText)
    .refine((v) => isSafeHref(v, { allowRelative: true }), {
      message: "Invalid image URL",
    }),
  public_id: cleanString(0, 300).optional().default(""),
});

export const optionalMediaAssetSchema = z
  .object({
    url: optionalAssetUrlSchema,
    public_id: cleanString(0, 300).optional().default(""),
  })
  .optional();

export const heroSchema = z.object({
  eyebrow: cleanString(1, 100),
  locationLabel: cleanString(0, 80).default("HYDERABAD, INDIA"),
  headlineWords: z.array(cleanString(1, 60)).min(1).max(8),
  headlineSubheading: cleanString(0, 140).default("I Build Intelligent AI Applications."),
  subtitle: cleanString(0, 180).default("AI Engineer | Python Developer | Generative AI Enthusiast"),
  intro: cleanString(1, 500),
  skillChips: z
    .array(cleanString(1, 40))
    .max(10)
    .default(["Python", "Generative AI", "LLMs & RAG", "LangChain", "FastAPI"]),
  primaryButton: z.object({
    label: cleanString(1, 60),
    href: safeLinkSchema({ allowHash: true, allowRelative: true }),
  }),
  resumeLabel: cleanString(1, 60).default("Download Résumé ↓"),
  resumeUrl: safeLinkSchema({ allowRelative: true }),
  portraitColor: mediaAssetSchema,
  portraitMono: mediaAssetSchema,
  backgroundVideoUrl: optionalAssetUrlSchema.default(""),
  showLinksRow: z.boolean().default(true),
  showPhoneInHero: z.boolean().default(false),
});

export const metricSchema = z.object({
  value: cleanString(1, 30),
  label: cleanString(1, 60),
});

export const aboutSchema = z.object({
  eyebrow: cleanString(1, 80).default("01 / The Approach"),
  heading: cleanString(1, 160),
  paragraphs: z.array(cleanString(1, 1200)).min(1).max(8),
  photo: mediaAssetSchema,
  videoUrl: optionalAssetUrlSchema.default(""),
  metrics: z.array(metricSchema).min(1).max(8),
});

const optionalSafeLinkSchema = z
  .string()
  .transform(cleanText)
  .refine((v) => v === "" || isSafeHref(v, { allowHash: false, allowRelative: true }), {
    message: "Must be a valid http or https URL",
  });

export const projectItemSchema = z.object({
  id: cleanString(1, 80),
  name: cleanString(1, 100),
  tag: cleanString(1, 60),
  description: cleanString(1, 600),
  flowSteps: z.array(cleanString(1, 30)).min(1).max(6),
  techTags: z.array(cleanString(1, 40)).min(1).max(12),
  liveUrl: optionalSafeLinkSchema.default(""),
  githubUrl: optionalSafeLinkSchema.default(""),
  image: optionalMediaAssetSchema,
  order: z.number().int().min(0).max(1000),
  visible: z.boolean(),
});

export const projectsSchema = z.object({
  eyebrow: cleanString(1, 80).default("02 / Selected Work"),
  heading: cleanString(1, 160).default("Three systems, shipped as code."),
  items: z.array(projectItemSchema).max(30),
});

export const skillGroupSchema = z.object({
  title: cleanString(1, 80),
  items: z.array(cleanString(1, 60)).min(1).max(30),
});

export const floatingBadgeSchema = z.object({
  name: cleanString(1, 40),
  top: cleanString(1, 20),
  left: cleanString(1, 20),
  depth: z.number().min(0).max(200),
});

export const skillsSchema = z.object({
  eyebrow: cleanString(1, 80).default("03 / Tech Stack & Ecosystem"),
  heading: cleanString(1, 160).default("The tools I build with."),
  cubeLabel: cleanString(1, 8).default("AI"),
  groups: z.array(skillGroupSchema).min(1).max(15),
  floatingBadges: z.array(floatingBadgeSchema).max(12),
});

export const serviceItemSchema = z.object({
  id: cleanString(1, 80),
  name: cleanString(1, 100),
  items: z.array(cleanString(1, 140)).min(1).max(10),
  techLine: cleanString(1, 160),
  order: z.number().int().min(0).max(1000),
  visible: z.boolean(),
});

export const servicesSchema = z.object({
  eyebrow: cleanString(1, 80).default("04 / Services"),
  heading: cleanString(1, 160).default("What I can build for you."),
  items: z.array(serviceItemSchema).max(20),
});

export const educationItemSchema = z.object({
  id: cleanString(1, 80),
  degree: cleanString(1, 140),
  institution: cleanString(1, 140),
  period: cleanString(1, 80),
  detail: cleanString(0, 140),
  order: z.number().int().min(0).max(1000),
  visible: z.boolean(),
});

export const educationSchema = z.object({
  items: z.array(educationItemSchema).max(20),
});

export const certificationItemSchema = z.object({
  id: cleanString(1, 80),
  title: cleanString(1, 200),
  issuer: cleanString(0, 120).default(""),
  date: cleanString(0, 60).default(""),
  file: optionalAssetUrlSchema.default(""),
  credentialUrl: optionalHttpUrlSchema.default(""),
  order: z.number().int().min(0).max(1000),
  visible: z.boolean(),
});

export const certificationsSchema = z.object({
  items: z.array(certificationItemSchema).max(50),
});

export const extraLinkSchema = z.object({
  label: cleanString(1, 50),
  url: safeLinkSchema({ allowRelative: false }),
});

export const contactSchema = z.object({
  ctaHeading: cleanString(1, 160).default("Let's build something intelligent."),
  footerBio: cleanString(0, 240).default("Gathpa Narsimulu, AI Engineer based in Hyderabad, India."),
  copyrightText: cleanString(0, 120).default("© 2026 Gathpa Narsimulu"),
  email: z
    .string()
    .transform(cleanText)
    .refine((v) => v === "" || z.string().email().max(150).safeParse(v).success, {
      message: "Must be a valid email address",
    }),
  phone: cleanString(0, 40).default(""),
  location: cleanString(1, 120),
  github: optionalHttpUrlSchema.default(""),
  linkedin: optionalHttpUrlSchema.default(""),
  instagram: optionalHttpUrlSchema.default(""),
  extraLinks: z.array(extraLinkSchema).max(10).default([]),
  showPhone: z.boolean().default(false),
  showEmail: z.boolean().default(true),
});

export const seoSchema = z.object({
  brandMark: cleanString(1, 8).default("GN"),
  title: cleanString(1, 120),
  description: cleanString(1, 320),
  shareImage: optionalMediaAssetSchema,
});

export const mediaRecordSchema = z.object({
  public_id: cleanString(1, 300),
  url: safeLinkSchema({ allowRelative: false }),
  format: cleanString(0, 20).optional().default(""),
  width: z.number().int().nonnegative().optional(),
  height: z.number().int().nonnegative().optional(),
  bytes: z.number().int().nonnegative().optional(),
  createdAt: cleanString(1, 60),
});

export const mediaLibrarySchema = z.object({
  items: z.array(mediaRecordSchema).max(200),
});

export const SECTION_SCHEMAS = {
  hero: heroSchema,
  about: aboutSchema,
  projects: projectsSchema,
  skills: skillsSchema,
  services: servicesSchema,
  education: educationSchema,
  certifications: certificationsSchema,
  contact: contactSchema,
  seo: seoSchema,
  media: mediaLibrarySchema,
} as const;

export type SectionKey = keyof typeof SECTION_SCHEMAS;

export type HeroContent = z.infer<typeof heroSchema>;
export type AboutContent = z.infer<typeof aboutSchema>;
export type ProjectItem = z.infer<typeof projectItemSchema>;
export type ProjectsContent = z.infer<typeof projectsSchema>;
export type SkillsContent = z.infer<typeof skillsSchema>;
export type ServiceItem = z.infer<typeof serviceItemSchema>;
export type ServicesContent = z.infer<typeof servicesSchema>;
export type EducationItem = z.infer<typeof educationItemSchema>;
export type EducationContent = z.infer<typeof educationSchema>;
export type CertificationItem = z.infer<typeof certificationItemSchema>;
export type CertificationsContent = z.infer<typeof certificationsSchema>;
export type ContactContent = z.infer<typeof contactSchema>;
export type SeoContent = z.infer<typeof seoSchema>;
export type MediaRecord = z.infer<typeof mediaRecordSchema>;
export type MediaLibraryContent = z.infer<typeof mediaLibrarySchema>;

export interface PortfolioContent {
  hero: HeroContent;
  about: AboutContent;
  projects: ProjectsContent;
  skills: SkillsContent;
  services: ServicesContent;
  education: EducationContent;
  certifications: CertificationsContent;
  contact: ContactContent;
  seo: SeoContent;
  media: MediaLibraryContent;
}

export const contactMessageInputSchema = z.object({
  name: cleanString(1, 100),
  email: z
    .string()
    .transform(cleanText)
    .refine((v) => v === "" || z.string().email().max(150).safeParse(v).success, {
      message: "Must be a valid email address",
    }),
  message: cleanString(5, 2000),
  website: z.string().max(200).optional().default(""), // honeypot field
});

export type ContactMessageInput = z.infer<typeof contactMessageInputSchema>;

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export const loginInputSchema = z.object({
  password: z.string().min(1, "Password is required").max(200),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required").max(200),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(200),
    confirmPassword: z.string().min(1, "Please confirm your new password").max(200),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New password and confirmation do not match",
    path: ["confirmPassword"],
  });
