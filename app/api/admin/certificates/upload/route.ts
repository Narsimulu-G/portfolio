import crypto from "node:crypto";
import { Binary } from "mongodb";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { isCloudinaryConfigured, uploadImageBuffer } from "@/lib/cloudinary";
import { getAdminPortfolioContent, saveSectionContent } from "@/lib/content";
import { getDb } from "@/lib/db";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES: Record<string, "jpg" | "png" | "pdf"> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "application/pdf": "pdf",
};

function hasValidSignature(buf: Buffer, kind: "jpg" | "png" | "pdf"): boolean {
  if (kind === "jpg") {
    return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (kind === "png") {
    return (
      buf.length >= 4 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  return buf.length >= 5 && buf.subarray(0, 5).toString("ascii") === "%PDF-";
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Certificate file is required." }, { status: 400 });
  }

  const kind = ALLOWED_TYPES[file.type];
  if (!kind) {
    return NextResponse.json(
      { error: "Only JPG, PNG, and PDF files are allowed." },
      { status: 400 },
    );
  }

  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "Certificate file must be 5 MB or smaller." },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidSignature(buffer, kind)) {
    return NextResponse.json(
      { error: "File contents do not match a valid JPG, PNG, or PDF." },
      { status: 400 },
    );
  }

  // JPG and PNG upload to Cloudinary when configured; PDFs (and image fallback) store in MongoDB
  if ((kind === "jpg" || kind === "png") && isCloudinaryConfigured()) {
    try {
      const uploaded = await uploadImageBuffer(buffer);
      const current = await getAdminPortfolioContent();
      const record = {
        ...uploaded,
        createdAt: new Date().toISOString(),
      };
      await saveSectionContent("media", {
        items: [record, ...current.media.items.filter((m) => m.public_id !== record.public_id)],
      });
      return NextResponse.json(
        { ok: true, url: uploaded.url, public_id: uploaded.public_id, format: uploaded.format, kind },
        { status: 201 },
      );
    } catch {
      return NextResponse.json({ error: "Cloudinary image upload failed." }, { status: 502 });
    }
  }

  const db = await getDb();
  if (!db) {
    return NextResponse.json(
      { error: "Database is not configured or unreachable." },
      { status: 503 },
    );
  }

  const id = `cert-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.${kind}`;
  await db
    .collection<{
      _id: string;
      filename: string;
      contentType: string;
      size: number;
      data: Binary;
      updatedAt: Date;
    }>("files")
    .insertOne({
      _id: id,
      filename: file.name || id,
      contentType: file.type,
      size: buffer.length,
      data: new Binary(buffer),
      updatedAt: new Date(),
    });

  return NextResponse.json(
    { ok: true, url: `/api/certificates/${id}`, kind },
    { status: 201 },
  );
}
