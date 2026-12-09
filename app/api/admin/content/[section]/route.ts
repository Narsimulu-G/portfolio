import { NextResponse, type NextRequest } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { saveSectionContent } from "@/lib/content";
import { SECTION_SCHEMAS, type PortfolioContent, type SectionKey } from "@/lib/schemas";

function isSectionKey(value: string): value is SectionKey {
  return Object.prototype.hasOwnProperty.call(SECTION_SCHEMAS, value);
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ section: string }> },
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { section } = await context.params;
  if (!isSectionKey(section)) {
    return NextResponse.json({ error: "Unknown section." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = SECTION_SCHEMAS[section].safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 },
    );
  }

  const saved = await saveSectionContent(
    section,
    parsed.data as PortfolioContent[typeof section],
  );
  if (!saved.ok) {
    return NextResponse.json({ error: saved.error }, { status: 503 });
  }

  return NextResponse.json({ ok: true, data: parsed.data });
}
