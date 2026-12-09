"use client";

import { useState, type ReactNode } from "react";

export default function SortableList<T extends { id: string; order: number }>({
  items,
  onReorder,
  renderItem,
}: {
  items: T[];
  onReorder: (next: T[]) => void;
  renderItem: (item: T, index: number, controls: ReactNode) => ReactNode;
}) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    const copy = items.slice();
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    onReorder(copy.map((item, idx) => ({ ...item, order: idx })));
  };

  return (
    <div className="space-y-4">
      {items.map((item, index) => (
        <div
          key={item.id}
          draggable
          onDragStart={() => setDragIndex(index)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => {
            if (dragIndex !== null) move(dragIndex, index);
            setDragIndex(null);
          }}
          onDragEnd={() => setDragIndex(null)}
          className={`transition ${dragIndex === index ? "opacity-60" : ""}`}
        >
          {renderItem(
            item,
            index,
            <div className="flex items-center gap-1">
              <span
                title="Drag to reorder"
                className="cursor-grab rounded-lg border border-ink/10 bg-slate-50 px-2 py-1 font-mono text-xs text-slate-500 select-none"
              >
                ⋮⋮
              </span>
              <button
                type="button"
                disabled={index === 0}
                onClick={() => move(index, index - 1)}
                aria-label="Move up"
                className="rounded-lg border border-ink/10 bg-white px-2 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-30"
              >
                ↑
              </button>
              <button
                type="button"
                disabled={index === items.length - 1}
                onClick={() => move(index, index + 1)}
                aria-label="Move down"
                className="rounded-lg border border-ink/10 bg-white px-2 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-30"
              >
                ↓
              </button>
            </div>,
          )}
        </div>
      ))}
    </div>
  );
}
