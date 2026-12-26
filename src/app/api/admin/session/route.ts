import { isAdminRequest } from "@/lib/auth";
import { privateJson } from "@/lib/request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authenticated = await isAdminRequest(request);
  return privateJson({ authenticated });
}
