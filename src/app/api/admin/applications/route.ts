import { listApplications, serializeApplication } from "@/lib/applications";
import { requireAdmin } from "@/lib/auth";
import { privateJson } from "@/lib/request";
import { PIPELINE_VALUES, type PipelineStatus } from "@/lib/constants";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").slice(0, 80);
  const statusRaw = (url.searchParams.get("status") ?? "").slice(0, 40);
  const source = (url.searchParams.get("source") ?? "").slice(0, 80);
  const status = PIPELINE_VALUES.includes(statusRaw as PipelineStatus) ? statusRaw : "";

  const result = await listApplications({ q, status, source });
  return privateJson({
    applications: result.applications.map(serializeApplication),
    sources: result.sources,
  });
}
