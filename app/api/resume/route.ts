import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Binary } from "mongodb";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

interface ResumeFileDoc {
  _id: string;
  filename?: string;
  contentType?: string;
  data?: Binary;
}

export async function GET() {
  try {
    const db = await getDb();
    if (db) {
      const doc = await db.collection<ResumeFileDoc>("files").findOne({ _id: "resume" });
      if (doc?.data) {
        const bytes = doc.data.buffer;
        const filename = doc.filename || "Gathpa_Narsimulu_Resume.pdf";
        return new NextResponse(new Uint8Array(bytes), {
          status: 200,
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="${filename}"`,
            "Cache-Control": "public, max-age=60, must-revalidate",
          },
        });
      }
    }
  } catch {
    // Fall back to bundled static PDF
  }

  try {
    const staticPath = path.join(process.cwd(), "public", "Gathpa_Narsimulu_Resume.pdf");
    const pdfBuffer = await readFile(staticPath);
    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="Gathpa_Narsimulu_Resume.pdf"',
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json({ error: "Résumé not found." }, { status: 404 });
  }
}
