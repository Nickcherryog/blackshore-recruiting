import { deleteApplication, serializeApplication, updateApplication } from "@/lib/applications";
import { requireAdmin } from "@/lib/auth";
import { privateJson, readJsonBody } from "@/lib/request";
import { parseAdminNotes, parsePipelineStatus } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { id } = await context.params;
  if (!UUID_RE.test(id)) {
    return privateJson({ error: "Unknown applicant." }, 404);
  }

  let body: unknown;
  try {
    body = await readJsonBody(request, 4000);
  } catch {
    return privateJson({ error: "Could not read the update." }, 400);
  }
  if (!body || typeof body !== "object") {
    return privateJson({ error: "Could not read the update." }, 400);
  }

  const input = body as { status?: unknown; adminNotes?: unknown };
  const patch: { status?: string; adminNotes?: string } = {};

  if (input.status !== undefined) {
    const status = parsePipelineStatus(input.status);
    if (!status) return privateJson({ error: "Invalid status." }, 400);
    patch.status = status;
  }
  if (input.adminNotes !== undefined) {
    const notes = parseAdminNotes(input.adminNotes);
    if (notes === null) return privateJson({ error: "Invalid notes." }, 400);
    patch.adminNotes = notes;
  }
  if (patch.status === undefined && patch.adminNotes === undefined) {
    return privateJson({ error: "Nothing to update." }, 400);
  }

  const updated = await updateApplication(id, patch);
  if (!updated) return privateJson({ error: "Unknown applicant." }, 404);
  return privateJson({ application: serializeApplication(updated) });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const { id } = await context.params;
  if (!UUID_RE.test(id)) {
    return privateJson({ error: "Unknown applicant." }, 404);
  }
  const deleted = await deleteApplication(id);
  if (!deleted) return privateJson({ error: "Unknown applicant." }, 404);
  return privateJson({ ok: true });
}
