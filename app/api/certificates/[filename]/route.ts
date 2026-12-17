import type { Binary } from "mongodb";
import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "@/lib/db";

interface StoredCertDoc {
  _id: string;
  filename?: string;
  contentType?: string;
  data?: Binary;
}

const SAFE_FILENAME = /^cert-[a-zA-Z0-9_-]+\.(pdf|jpg|png)$/;

const CONTENT_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  png: "image/png",
};

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ filename: string }> },
) {
  const { filename } = await context.params;
  if (!SAFE_FILENAME.test(filename)) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const db = await getDb();
  if (!db) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const doc = await db.collection<StoredCertDoc>("files").findOne({ _id: filename });
  if (!doc?.data) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const ext = filename.split(".").pop() || "pdf";
  const contentType = doc.contentType || CONTENT_TYPES[ext] || "application/octet-stream";

  return new NextResponse(new Uint8Array(doc.data.buffer), {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `inline; filename="${filename}"`,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
