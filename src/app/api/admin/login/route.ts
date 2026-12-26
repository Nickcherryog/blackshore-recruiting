import {
  createSessionCookie,
  recordLoginAttempt,
  tooManyLoginAttempts,
  verifyAdminToken,
} from "@/lib/auth";
import { clientIp, isSameOriginMutation, privateJson, readJsonBody } from "@/lib/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return privateJson({ error: "Forbidden" }, 403);
  }

  const ip = clientIp(request);
  if (await tooManyLoginAttempts(ip)) {
    return privateJson({ error: "Too many attempts. Try again later." }, 429);
  }

  let body: unknown;
  try {
    body = await readJsonBody(request, 2000);
  } catch {
    return privateJson({ error: "Could not read the login request." }, 400);
  }

  const token =
    body && typeof body === "object" && typeof (body as { token?: unknown }).token === "string"
      ? (body as { token: string }).token.trim()
      : "";

  const ok = token !== "" && (await verifyAdminToken(token));
  if (!ok) {
    await recordLoginAttempt(ip);
    return privateJson({ error: "That access token is not valid." }, 401);
  }

  const cookie = await createSessionCookie(request);
  return privateJson({ ok: true }, 200, { "set-cookie": cookie });
}
