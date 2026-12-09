"use client";
/* eslint-disable @next/next/no-img-element */
import { useRef, useState, type DragEvent } from "react";
import type { MediaRecord } from "@/lib/schemas";
import { inputCls } from "./ui";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024;

interface MediaValue {
  url: string;
  public_id: string;
}

export default function MediaUploader({
  label,
  value,
  onChange,
  onUploaded,
  onDeleted,
  onError,
  allowClear = false,
}: {
  label: string;
  value?: MediaValue;
  onChange: (next: MediaValue | undefined) => void;
  onUploaded?: (asset: MediaRecord) => void;
  onDeleted?: (publicId: string) => void;
  onError: (msg: string) => void;
  allowClear?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);

  const uploadFile = async (file: File) => {
    if (!ALLOWED_TYPES.has(file.type)) {
      onError("Only JPG, PNG, and WebP images are allowed.");
      return;
    }
    if (file.size > MAX_BYTES) {
      onError("Image must be 5 MB or smaller.");
      return;
    }

    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        asset?: MediaRecord;
      };
      if (!res.ok || !data.asset) {
        onError(data.error || "Upload failed.");
        return;
      }
      onChange({ url: data.asset.url, public_id: data.asset.public_id ?? "" });
      onUploaded?.(data.asset);
    } catch {
      onError("Network error during upload.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    const publicId = value?.public_id?.trim();
    if (publicId) {
      setBusy(true);
      try {
        const res = await fetch("/api/admin/upload", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ public_id: publicId }),
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as { error?: string };
          onError(data.error || "Failed to remove Cloudinary asset.");
          return;
        }
        onDeleted?.(publicId);
      } catch {
        onError("Network error while deleting asset.");
        return;
      } finally {
        setBusy(false);
      }
    }
    onChange(allowClear ? undefined : { url: "", public_id: "" });
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void uploadFile(file);
  };

  return (
    <div className="space-y-2">
      <span className="block text-xs font-bold uppercase tracking-wider text-slate-600">
        {label}
      </span>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex flex-col gap-3 rounded-2xl border-2 border-dashed p-4 transition sm:flex-row sm:items-center ${
          dragging ? "border-electric bg-electric/5" : "border-ink/15 bg-slate-50/70"
        }`}
      >
        {value?.url ? (
          <img
            src={value.url}
            alt={label}
            className="h-20 w-20 shrink-0 rounded-xl border border-ink/10 bg-white object-cover"
          />
        ) : (
          <div className="grid h-20 w-20 shrink-0 place-items-center rounded-xl border border-ink/10 bg-white font-mono text-[10px] text-slate-400">
            NO IMG
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-2">
          <input
            type="text"
            value={value?.url ?? ""}
            onChange={(e) =>
              onChange({
                url: e.target.value,
                public_id: value?.public_id ?? "",
              })
            }
            placeholder="https://... or /images/..."
            className={inputCls}
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void uploadFile(file);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="rounded-full bg-ink px-3.5 py-1.5 text-xs font-bold text-white hover:bg-electric disabled:opacity-50"
            >
              {busy ? "Working..." : value?.url ? "Replace image" : "Upload image"}
            </button>
            {(value?.url && (allowClear || value?.public_id)) ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleDelete()}
                className="rounded-full border border-red-200 bg-white px-3.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                {value.public_id ? "Delete asset" : "Clear"}
              </button>
            ) : null}
            <span className="text-[11px] text-slate-500">
              Drag &amp; drop JPG, PNG, WebP (max 5 MB)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
