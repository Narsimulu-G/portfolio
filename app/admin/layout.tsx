import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin | Gathpa Narsimulu",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-ink antialiased">
      {children}
    </div>
  );
}
