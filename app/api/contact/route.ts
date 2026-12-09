import { NextResponse, type NextRequest } from "next/server";
import { getDb, getMessagesCollection } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { contactMessageInputSchema } from "@/lib/schemas";

const CONTACT_WINDOW_MS = 15 * 60 * 1000;
const MAX_MESSAGES_PER_WINDOW = 5;

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const limit = checkRateLimit(`contact:${ip}`, MAX_MESSAGES_PER_WINDOW, CONTACT_WINDOW_MS);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = contactMessageInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check your details." },
      { status: 400 },
    );
  }

  // Honeypot triggered: pretend success without storing spam
  if (parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const db = await getDb();
  if (!db) {
    return NextResponse.json(
      { error: "Message storage is currently unavailable. Please email directly." },
      { status: 503 },
    );
  }

  await getMessagesCollection(db).insertOne({
    name: parsed.data.name,
    email: parsed.data.email,
    message: parsed.data.message,
    read: false,
    createdAt: new Date(),
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
