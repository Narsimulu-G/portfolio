"use client";

import type { ReactNode } from "react";

export interface ToastItem {
  id: number;
  kind: "success" | "error";
  message: string;
}

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}) {
  if (!toasts.length) return null;
  return (
    <div className="fixed bottom-4 right-4 z-[90] flex max-w-sm flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-medium shadow-xl ${
            t.kind === "success"
              ? "border-emerald-200 bg-white text-emerald-800"
              : "border-red-200 bg-white text-red-700"
          }`}
        >
          <span>{t.message}</span>
          <button
            type="button"
            onClick={() => onDismiss(t.id)}
            aria-label="Dismiss notification"
            className="text-xs font-bold text-slate-400 hover:text-ink"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  danger = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[95] grid place-items-center bg-night/60 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-ink/10 bg-white p-6 shadow-2xl">
        <h3 className="text-lg font-extrabold text-ink">{title}</h3>
        <p className="mt-2 text-sm text-slate-600">{message}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-ink/15 px-4 py-2 text-sm font-semibold text-ink hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-full px-5 py-2 text-sm font-bold text-white ${
              danger ? "bg-red-600 hover:bg-red-700" : "bg-electric hover:bg-electric/90"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function SectionHeader({
  title,
  subtitle,
  dirty,
  saving,
  onSave,
  onReset,
}: {
  title: string;
  subtitle: string;
  dirty: boolean;
  saving: boolean;
  onSave?: () => void;
  onReset?: () => void;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-ink/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2.5">
          <h2 className="text-2xl font-extrabold tracking-tight text-ink">{title}</h2>
          {dirty ? (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-amber-800">
              Unsaved
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
      </div>
      {(onSave || onReset) ? (
        <div className="flex flex-wrap items-center gap-2">
          {onReset ? (
            <button
              type="button"
              disabled={saving}
              onClick={onReset}
              className="rounded-full border border-ink/15 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:border-ink/30 hover:text-ink disabled:opacity-50"
            >
              Reset to defaults
            </button>
          ) : null}
          {onSave ? (
            <button
              type="button"
              disabled={saving}
              onClick={onSave}
              className="rounded-full bg-electric px-5 py-2 text-sm font-bold text-white shadow-md shadow-electric/25 hover:bg-electric/90 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-xs font-bold uppercase tracking-wider text-slate-600">
        {label}
      </span>
      {children}
      {hint ? <span className="block text-xs text-slate-500">{hint}</span> : null}
    </label>
  );
}

export const inputCls =
  "w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2 text-sm text-ink outline-none transition focus:border-electric focus:ring-2 focus:ring-electric/20";

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2.5 text-sm font-semibold text-ink"
    >
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-electric" : "bg-slate-300"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 translate-y-0.5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-0.5"
          }`}
        />
      </span>
      <span>{label}</span>
    </button>
  );
}
