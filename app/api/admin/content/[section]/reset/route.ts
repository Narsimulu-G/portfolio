import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { resetSectionToDefault } from "@/lib/content";
import { SECTION_SCHEMAS, type SectionKey } from "@/lib/schemas";

function isSectionKey(value: string): value is SectionKey {
  return Object.prototype.hasOwnProperty.call(SECTION_SCHEMAS, value);
}

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ section: string }> },
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { section } = await context.params;
  if (!isSectionKey(section)) {
    return NextResponse.json({ error: "Unknown section." }, { status: 404 });
  }

  const result = await resetSectionToDefault(section);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 503 });
  }

  return NextResponse.json({ ok: true, data: result.data });
}
