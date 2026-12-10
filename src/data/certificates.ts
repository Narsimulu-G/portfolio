export interface Certificate {
  title: string;
  issuer: string;
  date: string;
  file: `/certificates/${string}.jpg` | `/certificates/${string}.png` | `/certificates/${string}.pdf`;
  credentialUrl?: string;
}

/**
 * To add a new certificate:
 * 1. Drop your .jpg, .png, or .pdf file into `public/certificates/`.
 * 2. Add one object to the `CERTIFICATES` array below with the matching `/certificates/<filename>` path.
 */
export const CERTIFICATES: Certificate[] = [
  {
    title: "Building Language Models on AWS",
    issuer: "AWS",
    date: "Nov 2026",
    file: "/certificates/aws-building-language-models.pdf",
  },
  {
    title: "Foundations of Prompt Engineering",
    issuer: "AWS",
    date: "Nov 2026",
    file: "/certificates/aws-prompt-engineering.pdf",
  },
  {
    title: "Databricks Generative AI Fundamentals",
    issuer: "Databricks",
    date: "Oct 2026",
    file: "/certificates/databricks-generative-ai.pdf",
  },
  {
    title: "OpenAI Academy: Apply AI at Work",
    issuer: "OpenAI",
    date: "Oct 2026",
    file: "/certificates/openai-academy-apply-ai.pdf",
  },
  {
    title: "AI Fluency: Framework & Foundations",
    issuer: "Anthropic",
    date: "Oct 2026",
    file: "/certificates/anthropic-ai-fluency.pdf",
  },
  {
    title: "AI Capabilities and Limitations",
    issuer: "Anthropic",
    date: "Oct 2026",
    file: "/certificates/anthropic-ai-capabilities.pdf",
  },
  {
    title: "AI Vision Chatbot Workshop",
    issuer: "NxtWave",
    date: "Oct 2026",
    file: "/certificates/nxtwave-ai-vision-chatbot.pdf",
  },
  {
    title: "GenAI Data Analytics Simulation",
    issuer: "Tata (Forage)",
    date: "Sep 2026",
    file: "/certificates/tata-genai-data-analytics.pdf",
  },
  {
    title: "AI Training Certification",
    issuer: "Krutanic",
    date: "Jun 2026",
    file: "/certificates/krutanic-ai-training.pdf",
  },
  {
    title: "Generative AI Mega Workshop 2.0",
    issuer: "NxtWave",
    date: "Sep 2024",
    file: "/certificates/nxtwave-genai-mega-workshop.pdf",
  },
];
