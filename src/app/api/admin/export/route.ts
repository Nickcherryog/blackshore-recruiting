import { exportApplicationsCsv } from "@/lib/applications";
import { requireAdmin } from "@/lib/auth";
import { privateJson } from "@/lib/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const csv = await exportApplicationsCsv();
  return new Response(csv, {
    status: 200,
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": 'attachment; filename="applicants.csv"',
      "cache-control": "private, no-store",
    },
  });
}

export async function POST() {
  return privateJson({ error: "Method not allowed" }, 405);
}
