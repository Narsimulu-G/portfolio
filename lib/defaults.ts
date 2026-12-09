import type { PortfolioContent, SectionKey } from "./schemas";

export const DEFAULT_CONTENT: PortfolioContent = {
  hero: {
    eyebrow: "AI Engineer · Hyderabad",
    headlineWords: ["Gathpa", "Narsimulu"],
    intro:
      "I'm Gathpa Narsimulu. I build RAG assistants and AI agents with Python, LangChain and LangGraph.",
    primaryButton: {
      label: "View my work →",
      href: "#sec-showcase",
    },
    resumeUrl: "/Gathpa_Narsimulu_Resume.pdf",
    portraitColor: {
      url: "/images/hero-color.webp",
      public_id: "",
    },
    portraitMono: {
      url: "/images/hero-mono.webp",
      public_id: "",
    },
    backgroundVideoUrl: "/videos/hero-bg.mp4",
  },
  about: {
    eyebrow: "01 / The Approach",
    heading: "AI that answers with evidence.",
    paragraphs: [
      "I'm an AI Engineer with an MCA in Artificial Intelligence & Machine Learning from Guru Nanak University. I like building end-to-end: from messy data and embeddings to an API and an app people can use.",
      "As an AI intern at Krutanic (Jun to Aug 2026), I prepared datasets, built FastAPI services and supported model training and evaluation in TensorFlow and PyTorch.",
    ],
    photo: {
      url: "/images/about.jpg",
      public_id: "",
    },
    videoUrl: "/videos/about.mp4",
    metrics: [
      { value: "3", label: "AI projects" },
      { value: "8.35", label: "MCA CGPA" },
      { value: "10", label: "Certificates" },
      { value: "1", label: "AI internship" },
    ],
  },
  projects: {
    eyebrow: "02 / Selected Work",
    heading: "Three systems, shipped as code.",
    items: [
      {
        id: "proj-documind",
        name: "DocuMind AI",
        tag: "RAG assistant",
        description:
          "Upload multiple PDFs, ask in plain English, and get answers that cite the document and page number.",
        flowSteps: ["PDFs", "Chunks", "FAISS", "Gemini"],
        techTags: ["LangChain", "Gemini", "FAISS", "Streamlit"],
        liveUrl: "",
        githubUrl: "https://github.com/Narsimulu-G/DocuMind-AI",
        order: 0,
        visible: true,
      },
      {
        id: "proj-insightpilot",
        name: "InsightPilot",
        tag: "Data analyst agent",
        description:
          "Ask business questions about a CSV and get SQL-based insights, KPIs, explanations and interactive charts.",
        flowSteps: ["CSV", "Classify", "SQL", "Charts"],
        techTags: ["LangGraph", "Gemini", "SQLite", "Plotly"],
        liveUrl: "",
        githubUrl: "https://github.com/Narsimulu-G/InsightPilot",
        order: 1,
        visible: true,
      },
      {
        id: "proj-blog-agent",
        name: "Blog Writing Agent",
        tag: "Agentic workflow",
        description:
          "Researches a topic when needed, plans a cited outline, writes sections in parallel and draws diagrams.",
        flowSteps: ["Topic", "Research", "Workers", "Post"],
        techTags: ["LangGraph", "Tavily", "Pydantic", "Mermaid"],
        liveUrl: "",
        githubUrl: "https://github.com/Narsimulu-G/blog-writting-agent",
        order: 2,
        visible: true,
      },
    ],
  },
  skills: {
    eyebrow: "03 / Tech Stack & Ecosystem",
    heading: "The tools I build with.",
    groups: [
      {
        title: "Generative AI",
        items: ["LLMs", "RAG", "Prompt Engineering", "AI Agents", "LangChain", "LangGraph", "OpenAI API", "Gemini API"],
      },
      {
        title: "Machine Learning",
        items: ["Transformers", "Hugging Face", "Fine-Tuning", "TensorFlow", "PyTorch", "Pandas", "NumPy"],
      },
      {
        title: "Vector Search",
        items: ["FAISS", "Embeddings", "Semantic Search"],
      },
      {
        title: "Backend & Data",
        items: ["Python", "SQL", "FastAPI", "REST APIs", "PostgreSQL", "MySQL"],
      },
      {
        title: "Tools & Deployment",
        items: ["Docker", "AWS", "Git", "GitHub", "Streamlit"],
      },
    ],
    floatingBadges: [
      { name: "Python", top: "8%", left: "10%", depth: 30 },
      { name: "LangChain", top: "10%", left: "56%", depth: 54 },
      { name: "LangGraph", top: "44%", left: "4%", depth: 78 },
      { name: "FastAPI", top: "46%", left: "65%", depth: 40 },
      { name: "PyTorch", top: "80%", left: "12%", depth: 66 },
      { name: "Docker", top: "82%", left: "60%", depth: 46 },
    ],
  },
  services: {
    eyebrow: "04 / Services",
    heading: "What I can build for you.",
    items: [
      {
        id: "svc-rag",
        name: "RAG Applications",
        items: ["Document Q&A with citations", "Chunking and embedding pipelines", "Vector search setup"],
        techLine: "LangChain · FAISS · Gemini",
        order: 0,
        visible: true,
      },
      {
        id: "svc-agents",
        name: "AI Agents",
        items: ["Multi-step reasoning workflows", "Tool calling and web research", "Structured, validated outputs"],
        techLine: "LangGraph · Pydantic · OpenAI",
        order: 1,
        visible: true,
      },
      {
        id: "svc-backends",
        name: "AI Backends & APIs",
        items: ["REST endpoints for AI features", "Database integration", "Containerised deployment"],
        techLine: "FastAPI · PostgreSQL · Docker",
        order: 2,
        visible: true,
      },
      {
        id: "svc-insights",
        name: "Data Insight Apps",
        items: ["Data cleaning and preparation", "Plain-English analytics", "Interactive dashboards"],
        techLine: "Pandas · Plotly · Streamlit",
        order: 3,
        visible: true,
      },
    ],
  },
  education: {
    items: [
      {
        id: "edu-mca",
        degree: "MCA, AI & Machine Learning",
        institution: "Guru Nanak University",
        period: "2024 to 2026",
        detail: "CGPA 8.35",
        order: 0,
        visible: true,
      },
      {
        id: "edu-bcom",
        degree: "B.Com Computer Applications",
        institution: "Osmania University",
        period: "2021 to 2024",
        detail: "CGPA 7.23",
        order: 1,
        visible: true,
      },
    ],
  },
  certifications: {
    items: [
      { id: "cert-1", title: "Building Language Models on AWS · Nov 2026", order: 0, visible: true },
      { id: "cert-2", title: "Foundations of Prompt Engineering, AWS · Nov 2026", order: 1, visible: true },
      { id: "cert-3", title: "Databricks Generative AI Fundamentals · Oct 2026", order: 2, visible: true },
      { id: "cert-4", title: "OpenAI Academy: Apply AI at Work · Oct 2026", order: 3, visible: true },
      { id: "cert-5", title: "AI Fluency: Framework & Foundations, Anthropic · Oct 2026", order: 4, visible: true },
      { id: "cert-6", title: "AI Capabilities and Limitations, Anthropic · Oct 2026", order: 5, visible: true },
      { id: "cert-7", title: "AI Vision Chatbot Workshop, NxtWave · Oct 2026", order: 6, visible: true },
      { id: "cert-8", title: "GenAI Data Analytics Simulation, Tata (Forage) · Sep 2026", order: 7, visible: true },
      { id: "cert-9", title: "AI Training Certification, Krutanic · Jun 2026", order: 8, visible: true },
      { id: "cert-10", title: "Generative AI Mega Workshop 2.0, NxtWave · Sep 2024", order: 9, visible: true },
    ],
  },
  contact: {
    ctaHeading: "Let's build something intelligent.",
    email: "gnarsimulu.dev@gmail.com",
    phone: "",
    location: "Hyderabad, India",
    github: "https://github.com/Narsimulu-G",
    linkedin: "https://www.linkedin.com/in/g-narsimulu/",
    instagram: "",
    extraLinks: [],
    showPhone: false,
    showEmail: true,
  },
  seo: {
    title: "Gathpa Narsimulu | AI Engineer",
    description:
      "AI Engineer in Hyderabad building RAG assistants and AI agents with Python, LangChain and LangGraph.",
    shareImage: {
      url: "/images/hero-color.webp",
      public_id: "",
    },
  },
  media: {
    items: [],
  },
};

export function cloneDefaultSection<K extends SectionKey>(key: K): PortfolioContent[K] {
  return structuredClone(DEFAULT_CONTENT[key]);
}

export function cloneDefaultContent(): PortfolioContent {
  return structuredClone(DEFAULT_CONTENT);
}
