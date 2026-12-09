"use client";

import { useState, type FormEvent } from "react";
import { contactMessageInputSchema } from "@/lib/schemas";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [sending, setSending] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus(null);

    const parsed = contactMessageInputSchema.safeParse({ name, email, message, website });
    if (!parsed.success) {
      setStatus({
        kind: "error",
        text: parsed.error.issues[0]?.message || "Please check your details.",
      });
      return;
    }

    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, website }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setStatus({ kind: "error", text: json.error || "Could not send message." });
        return;
      }
      setName("");
      setEmail("");
      setMessage("");
      setWebsite("");
      setStatus({ kind: "success", text: "Message sent! Thanks for reaching out." });
    } catch {
      setStatus({ kind: "error", text: "Network error. Please try again." });
    } finally {
      setSending(false);
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="mt-12 rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm sm:p-8"
    >
      <p className="font-mono text-xs font-bold uppercase tracking-widest text-electric">
        Send a quick message
      </p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="block text-xs font-semibold text-white/70">
            Name
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-electric focus:ring-2 focus:ring-electric/30"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="block text-xs font-semibold text-white/70">
            Email
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-electric focus:ring-2 focus:ring-electric/30"
          />
        </div>
      </div>

      {/* Honeypot field hidden from human users */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="mt-4">
        <label htmlFor="contact-message" className="block text-xs font-semibold text-white/70">
          Message
        </label>
        <textarea
          id="contact-message"
          rows={3}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell me about your project or role..."
          className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-electric focus:ring-2 focus:ring-electric/30"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={sending}
          data-magnetic
          className="rounded-full bg-electric px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-electric/25 hover:bg-electric/90 disabled:opacity-60"
        >
          {sending ? "Sending..." : "Send message →"}
        </button>
        {status ? (
          <p
            role="status"
            className={`text-sm font-medium ${
              status.kind === "success" ? "text-emerald-400" : "text-red-400"
            }`}
          >
            {status.text}
          </p>
        ) : null}
      </div>
    </form>
  );
}
