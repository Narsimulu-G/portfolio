import { NextResponse, type NextRequest } from "next/server";
import {
  createSessionToken,
  requireAdminSession,
  resetAdminPasswordToEnv,
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
  updateAdminPassword,
  verifyAdminPassword,
} from "@/lib/auth";
import { changePasswordSchema } from "@/lib/schemas";

export async function POST(request: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Please check your inputs." },
      { status: 400 },
    );
  }

  const validCurrent = await verifyAdminPassword(parsed.data.currentPassword);
  if (!validCurrent) {
    return NextResponse.json({ error: "Current password is incorrect." }, { status: 401 });
  }

  const updated = await updateAdminPassword(parsed.data.newPassword);
  if (!updated.ok) {
    return NextResponse.json({ error: updated.error }, { status: 503 });
  }

  const token = await createSessionToken(updated.sessionVersion);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, token, sessionCookieOptions());
  return response;
}

export async function DELETE() {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const reset = await resetAdminPasswordToEnv();
  if (!reset.ok) {
    return NextResponse.json({ error: reset.error }, { status: 503 });
  }

  const token = await createSessionToken(reset.sessionVersion);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, token, sessionCookieOptions());
  return response;
}
