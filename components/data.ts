import { DEFAULT_CONTENT } from "@/lib/defaults";

export const EMAIL = DEFAULT_CONTENT.contact.email;
export const GITHUB = DEFAULT_CONTENT.contact.github;
export const LINKEDIN = DEFAULT_CONTENT.contact.linkedin;

export const NAV: [string, string][] = [
  ["About", "#sec-identity"],
  ["Work", "#sec-showcase"],
  ["Skills", "#sec-skills"],
  ["Services", "#sec-services"],
  ["Contact", "#sec-cta-footer"],
];

export const PROJECTS = DEFAULT_CONTENT.projects.items.map((p) => ({
  name: p.name,
  tag: p.tag,
  text: p.description,
  flow: p.flowSteps,
  stack: p.techTags,
  url: p.liveUrl || p.githubUrl,
}));

export const SKILLS: [string, string[]][] = DEFAULT_CONTENT.skills.groups.map((g) => [
  g.title,
  g.items,
]);

export const SERVICES = DEFAULT_CONTENT.services.items.map((s) => ({
  name: s.name,
  items: s.items,
  stack: s.techLine,
}));

export const CERTS = DEFAULT_CONTENT.certifications.items.map((c) => c.title);
