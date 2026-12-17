import bcrypt from "bcryptjs";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDb } from "./db";

export const SESSION_COOKIE_NAME = "portfolio_admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

interface AdminAuthConfigDoc {
  _id: string;
  passwordHash?: string;
  sessionVersion?: number;
  updatedAt?: Date;
}

function getSecretBytes(): Uint8Array | null {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret || secret.length < 16) return null;
  return new TextEncoder().encode(secret);
}

async function getStoredAuthConfig(): Promise<AdminAuthConfigDoc | null> {
  try {
    const db = await getDb();
    if (!db) return null;
    return await db.collection<AdminAuthConfigDoc>("admin_config").findOne({ _id: "auth" });
  } catch {
    return null;
  }
}

export function isAuthConfigured(): boolean {
  return Boolean(getSecretBytes() && (process.env.ADMIN_PASSWORD_HASH?.trim() || process.env.MONGODB_URI?.trim()));
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  if (!password) return false;
  const stored = await getStoredAuthConfig();
  const hash = stored?.passwordHash?.trim() || process.env.ADMIN_PASSWORD_HASH?.trim();
  if (!hash) return false;
  try {
    return await bcrypt.compare(password, hash);
  } catch {
    return false;
  }
}

export async function getCurrentSessionVersion(): Promise<number> {
  const stored = await getStoredAuthConfig();
  return typeof stored?.sessionVersion === "number" ? stored.sessionVersion : 1;
}

export async function createSessionToken(version?: number): Promise<string> {
  const secret = getSecretBytes();
  if (!secret) {
    throw new Error("SESSION_SECRET is missing or too short");
  }
  const ver = version ?? (await getCurrentSessionVersion());
  return new SignJWT({ role: "owner", ver })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(secret);
}

export async function verifySessionToken(
  token: string | undefined,
  options?: { checkVersion?: boolean },
): Promise<boolean> {
  if (!token) return false;
  const secret = getSecretBytes();
  if (!secret) return false;
  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
    });
    if (payload.role !== "owner") return false;
    if (options?.checkVersion) {
      const currentVer = await getCurrentSessionVersion();
      const tokenVer = typeof payload.ver === "number" ? payload.ver : 1;
      if (tokenVer !== currentVer) return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function getAdminSession(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token, { checkVersion: true });
}

export async function requireAdminSession(): Promise<
  { ok: true } | { ok: false; response: NextResponse }
> {
  const ok = await getAdminSession();
  if (!ok) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { ok: true };
}

export async function updateAdminPassword(
  newPassword: string,
): Promise<{ ok: true; sessionVersion: number } | { ok: false; error: string }> {
  const db = await getDb();
  if (!db) {
    return { ok: false, error: "Database is not configured or unreachable." };
  }
  const passwordHash = await bcrypt.hash(newPassword, 12);
  const currentVer = await getCurrentSessionVersion();
  const nextVer = currentVer + 1;

  await db.collection<AdminAuthConfigDoc>("admin_config").updateOne(
    { _id: "auth" },
    { $set: { passwordHash, sessionVersion: nextVer, updatedAt: new Date() } },
    { upsert: true },
  );

  return { ok: true, sessionVersion: nextVer };
}

export async function resetAdminPasswordToEnv(): Promise<
  { ok: true; sessionVersion: number } | { ok: false; error: string }
> {
  const envHash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (!envHash) {
    return { ok: false, error: "ADMIN_PASSWORD_HASH is not configured in environment." };
  }
  const db = await getDb();
  if (!db) {
    return { ok: false, error: "Database is not configured or unreachable." };
  }
  const currentVer = await getCurrentSessionVersion();
  const nextVer = currentVer + 1;

  await db.collection<AdminAuthConfigDoc>("admin_config").updateOne(
    { _id: "auth" },
    {
      $unset: { passwordHash: "" },
      $set: { sessionVersion: nextVer, updatedAt: new Date() },
    },
    { upsert: true },
  );

  return { ok: true, sessionVersion: nextVer };
}

export function sessionCookieOptions(maxAge = SESSION_TTL_SECONDS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge,
  };
}
