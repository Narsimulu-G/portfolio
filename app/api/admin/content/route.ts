import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { getAdminPortfolioContent } from "@/lib/content";

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const content = await getAdminPortfolioContent();
  return NextResponse.json({ content });
}
