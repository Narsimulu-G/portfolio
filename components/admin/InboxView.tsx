"use client";

import { useEffect, useState } from "react";
import type { ContactMessageRecord } from "@/lib/schemas";

export default function InboxView({
  onError,
  onSuccess,
}: {
  onError: (msg: string) => void;
  onSuccess: (msg: string) => void;
}) {
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/messages");
      const data = (await res.json().catch(() => ({}))) as {
        messages?: ContactMessageRecord[];
        error?: string;
      };
      if (!res.ok) {
        onError(data.error || "Failed to load inbox.");
        return;
      }
      setMessages(data.messages ?? []);
    } catch {
      onError("Network error loading inbox.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleRead = async (msg: ContactMessageRecord) => {
    setBusyId(msg.id);
    try {
      const res = await fetch(`/api/admin/messages/${msg.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ read: !msg.read }),
      });
      if (!res.ok) {
        onError("Failed to update message.");
        return;
      }
      setMessages((prev) =>
        prev.map((item) => (item.id === msg.id ? { ...item, read: !msg.read } : item)),
      );
    } catch {
      onError("Network error updating message.");
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/messages/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        onError("Failed to delete message.");
        return;
      }
      setMessages((prev) => prev.filter((item) => item.id !== id));
      onSuccess("Message deleted.");
    } catch {
      onError("Network error deleting message.");
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-500">Loading messages...</p>;
  }

  if (messages.length === 0) {
    return (
      <div className="rounded-2xl border border-ink/10 bg-slate-50 p-8 text-center text-sm text-slate-500">
        No contact messages yet. Messages submitted from the footer form will appear here.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`rounded-2xl border p-5 transition ${
            msg.read ? "border-ink/10 bg-white" : "border-electric/30 bg-electric/[0.03]"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-ink">{msg.name}</span>
                {!msg.read ? (
                  <span className="rounded-full bg-electric px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
                    New
                  </span>
                ) : null}
              </div>
              <a
                href={`mailto:${msg.email}`}
                className="font-mono text-xs text-electric hover:underline"
              >
                {msg.email}
              </a>
              <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                {new Date(msg.createdAt).toLocaleString()}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={busyId === msg.id}
                onClick={() => void toggleRead(msg)}
                className="rounded-full border border-ink/15 bg-white px-3 py-1 text-xs font-bold text-ink hover:bg-slate-100 disabled:opacity-50"
              >
                {msg.read ? "Mark unread" : "Mark read"}
              </button>
              <button
                type="button"
                disabled={busyId === msg.id}
                onClick={() => void remove(msg.id)}
                className="rounded-full border border-red-200 bg-white px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>

          <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">{msg.message}</p>
        </div>
      ))}
    </div>
  );
}
