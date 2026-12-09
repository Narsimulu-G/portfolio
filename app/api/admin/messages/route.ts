import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { getDb, getMessagesCollection } from "@/lib/db";
import type { ContactMessageRecord } from "@/lib/schemas";

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const db = await getDb();
  if (!db) {
    return NextResponse.json({ messages: [], dbConnected: false });
  }

  const docs = await getMessagesCollection(db)
    .find({})
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();

  const messages: ContactMessageRecord[] = docs.map((doc) => ({
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    message: doc.message,
    read: Boolean(doc.read),
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : String(doc.createdAt),
  }));

  return NextResponse.json({ messages, dbConnected: true });
}
