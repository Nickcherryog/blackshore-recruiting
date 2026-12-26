import { notifyApplicantCreated } from "@/lib/applicant-webhook";
import { insertApplication } from "@/lib/applications";
import { recordApplyAttempt, tooManyApplyAttempts } from "@/lib/auth";
import { clientIp, json, readJsonBody } from "@/lib/request";
import { parseApplyBody } from "@/lib/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const ip = clientIp(request);
    if (await tooManyApplyAttempts(ip)) {
      return json({ error: "Too many applications from this network. Try again later." }, 429);
    }

    let body: unknown;
    try {
      body = await readJsonBody(request);
    } catch (error) {
      if (error instanceof Error && error.message === "payload_too_large") {
        return json({ error: "Application is too large." }, 413);
      }
      return json({ error: "Could not read the application." }, 400);
    }

    const parsed = parseApplyBody(body);
    if (!parsed.ok) {
      return json({ error: "Check the highlighted fields.", fields: parsed.errors }, 400);
    }

    await recordApplyAttempt(ip);

    if (parsed.honeypot) {
      return json({ ok: true }, 201);
    }

    const headerReferrer = request.headers.get("referer");
    if (!parsed.data.referrer && headerReferrer) {
      parsed.data.referrer = headerReferrer.slice(0, 300);
    }

    const saved = await insertApplication(parsed.data);
    await notifyApplicantCreated({
      ...parsed.data,
      id: saved.id,
      submittedAt: saved.createdAt,
    });
    return json({ ok: true }, 201);
  } catch {
    return json({ error: "Could not save the application. Try again." }, 500);
  }
}
