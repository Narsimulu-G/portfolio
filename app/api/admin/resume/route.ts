import { Binary } from "mongodb";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { getAdminPortfolioContent, saveSectionContent } from "@/lib/content";
import { getDb } from "@/lib/db";

const MAX_PDF_BYTES = 5 * 1024 * 1024;

function sanitizeFilename(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/^_+/, "");
  if (!cleaned) return "Resume.pdf";
  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const db = await getDb();
  if (!db) {
    return NextResponse.json(
      { error: "Database is not configured or unreachable." },
      { status: 503 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "PDF file is required." }, { status: 400 });
  }

  if (file.type !== "application/pdf") {
    return NextResponse.json({ error: "Only PDF files are allowed." }, { status: 400 });
  }

  if (file.size <= 0 || file.size > MAX_PDF_BYTES) {
    return NextResponse.json({ error: "PDF must be 5 MB or smaller." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (buffer.length < 5 || buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
    return NextResponse.json({ error: "File contents are not a valid PDF." }, { status: 400 });
  }

  const filename = sanitizeFilename(file.name);
  await db.collection<{ _id: string }>("files").updateOne(
    { _id: "resume" },
    {
      $set: {
        filename,
        contentType: "application/pdf",
        size: buffer.length,
        data: new Binary(buffer),
        updatedAt: new Date(),
      },
    },
    { upsert: true },
  );

  const url = `/api/resume?v=${Date.now()}`;
  const current = await getAdminPortfolioContent();
  await saveSectionContent("hero", {
    ...current.hero,
    resumeUrl: url,
  });

  return NextResponse.json(
    { ok: true, url, filename, size: buffer.length },
    { status: 201 },
  );
}

export async function DELETE() {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const db = await getDb();
  if (!db) {
    return NextResponse.json(
      { error: "Database is not configured or unreachable." },
      { status: 503 },
    );
  }

  await db.collection<{ _id: string }>("files").deleteOne({ _id: "resume" });
  const defaultUrl = "/Gathpa_Narsimulu_Resume.pdf";
  const current = await getAdminPortfolioContent();
  await saveSectionContent("hero", {
    ...current.hero,
    resumeUrl: defaultUrl,
  });

  return NextResponse.json({ ok: true, url: defaultUrl });
}
