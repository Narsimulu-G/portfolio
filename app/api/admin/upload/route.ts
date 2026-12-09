import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth";
import { deleteCloudinaryAsset, isCloudinaryConfigured, uploadImageBuffer } from "@/lib/cloudinary";
import { getAdminPortfolioContent, saveSectionContent } from "@/lib/content";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

function hasValidImageSignature(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === "image/png") {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mime === "image/webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      { error: "Cloudinary is not configured on the server." },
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
    return NextResponse.json({ error: "Image file is required." }, { status: 400 });
  }

  if (!ALLOWED_MIME.has(file.type)) {
    return NextResponse.json(
      { error: "Only JPG, PNG, and WebP images are allowed." },
      { status: 400 },
    );
  }

  if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "Image must be 5 MB or smaller." },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidImageSignature(buffer, file.type)) {
    return NextResponse.json(
      { error: "File contents do not match a valid JPG, PNG, or WebP image." },
      { status: 400 },
    );
  }

  try {
    const uploaded = await uploadImageBuffer(buffer);
    const current = await getAdminPortfolioContent();
    const record = {
      ...uploaded,
      createdAt: new Date().toISOString(),
    };
    const nextMedia = {
      items: [record, ...current.media.items.filter((m) => m.public_id !== record.public_id)],
    };
    await saveSectionContent("media", nextMedia);
    return NextResponse.json({ ok: true, asset: record }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Image upload failed." }, { status: 502 });
  }
}

const deleteSchema = z.object({
  public_id: z
    .string()
    .trim()
    .min(1)
    .max(300)
    .refine((v) => !v.includes(".."), "Invalid public_id"),
});

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = deleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Valid public_id is required." }, { status: 400 });
  }

  try {
    await deleteCloudinaryAsset(parsed.data.public_id);
    const current = await getAdminPortfolioContent();
    const nextMedia = {
      items: current.media.items.filter((m) => m.public_id !== parsed.data.public_id),
    };
    await saveSectionContent("media", nextMedia);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete asset." }, { status: 502 });
  }
}
