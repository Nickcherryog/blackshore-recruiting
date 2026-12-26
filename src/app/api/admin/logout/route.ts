import { clearSessionCookie } from "@/lib/auth";
import { isSameOriginMutation, privateJson } from "@/lib/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) {
    return privateJson({ error: "Forbidden" }, 403);
  }
  return privateJson({ ok: true }, 200, { "set-cookie": clearSessionCookie(request) });
}
