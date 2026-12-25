import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { sql } from "./db";
import { hashIp, isSameOriginMutation, privateJson } from "./request";

const COOKIE_NAME = "nc_admin_session";
const SESSION_DAYS = 7;
const published = (process.env.CURSOR_APP_ID?.trim() ?? "") !== "";

type SessionPayload = {
  exp: number;
};

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) {
    timingSafeEqual(left, left);
    return false;
  }
  return timingSafeEqual(left, right);
}

async function kvGet(key: string): Promise<string | null> {
  const rows = await sql<{ value: string }>("select value from app_kv where key = $1", [key]);
  return rows[0]?.value ?? null;
}

export async function getSessionSecret(): Promise<string> {
  const existing = await kvGet("session_secret");
  if (existing) return existing;
  const secret = randomBytes(32).toString("hex");
  await sql(
    `insert into app_kv (key, value) values ($1, $2)
     on conflict (key) do nothing`,
    ["session_secret", secret],
  );
  return (await kvGet("session_secret")) ?? secret;
}

export async function getIpSecret(): Promise<string> {
  const existing = await kvGet("ip_hash_secret");
  if (existing) return existing;
  const secret = randomBytes(32).toString("hex");
  await sql(
    `insert into app_kv (key, value) values ($1, $2)
     on conflict (key) do nothing`,
    ["ip_hash_secret", secret],
  );
  return (await kvGet("ip_hash_secret")) ?? secret;
}

async function localAdminToken(): Promise<string> {
  const path = ".local-admin-token";
  try {
    const existing = (await readFile(path, "utf8")).trim();
    if (existing) return existing;
  } catch {
    // Create a local-only token for development on this machine.
  }
  const token = randomBytes(24).toString("base64url");
  await mkdir(".", { recursive: true });
  await writeFile(path, `${token}\n`, { mode: 0o600 });
  console.info("Local admin token written to .local-admin-token");
  return token;
}

export async function getAdminToken(): Promise<string | null> {
  const fromEnv = process.env.RECRUITING_ADMIN_TOKEN?.trim() ?? "";
  if (fromEnv !== "") return fromEnv;
  if (published) return null;
  return localAdminToken();
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export async function createSessionCookie(request: Request): Promise<string> {
  const secret = await getSessionSecret();
  const exp = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ exp } satisfies SessionPayload)).toString("base64url");
  const value = `${payload}.${sign(payload, secret)}`;
  const secure = isSecureRequest(request);
  const parts = [
    `${COOKIE_NAME}=${value}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_DAYS * 24 * 60 * 60}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookie(request: Request): string {
  const secure = isSecureRequest(request);
  const parts = [`${COOKIE_NAME}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

function isSecureRequest(request: Request): boolean {
  const proto = request.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0]?.trim() === "https";
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

function readCookie(request: Request, name: string): string | null {
  const header = request.headers.get("cookie");
  if (!header) return null;
  for (const part of header.split(";")) {
    const [rawKey, ...rest] = part.trim().split("=");
    if (rawKey === name) return rest.join("=");
  }
  return null;
}

export async function isAdminRequest(request: Request): Promise<boolean> {
  const cookie = readCookie(request, COOKIE_NAME);
  if (!cookie) return false;
  const [payload, signature] = cookie.split(".");
  if (!payload || !signature) return false;
  const secret = await getSessionSecret();
  const expected = sign(payload, secret);
  if (!safeEqual(signature, expected)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as SessionPayload;
    return typeof parsed.exp === "number" && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export async function requireAdmin(request: Request): Promise<Response | null> {
  if (request.method !== "GET" && request.method !== "HEAD" && !isSameOriginMutation(request)) {
    return privateJson({ error: "Forbidden" }, 403);
  }
  if (!(await isAdminRequest(request))) {
    return privateJson({ error: "Unauthorized" }, 401);
  }
  return null;
}

export async function verifyAdminToken(candidate: string): Promise<boolean> {
  const expected = await getAdminToken();
  if (!expected) return false;
  return safeEqual(candidate, expected);
}

export async function tooManyLoginAttempts(ip: string): Promise<boolean> {
  const secret = await getIpSecret();
  const ipHash = hashIp(ip, secret);
  const rows = await sql<{ count: string }>(
    `select count(*)::text as count
     from admin_login_attempts
     where ip_hash = $1 and created_at > now() - interval '15 minutes'`,
    [ipHash],
  );
  return Number(rows[0]?.count ?? "0") >= 10;
}

export async function recordLoginAttempt(ip: string): Promise<void> {
  const secret = await getIpSecret();
  await sql("insert into admin_login_attempts (ip_hash) values ($1)", [hashIp(ip, secret)]);
}

export async function tooManyApplyAttempts(ip: string): Promise<boolean> {
  const secret = await getIpSecret();
  const ipHash = hashIp(ip, secret);
  const rows = await sql<{ count: string }>(
    `select count(*)::text as count
     from apply_attempts
     where ip_hash = $1 and created_at > now() - interval '1 hour'`,
    [ipHash],
  );
  return Number(rows[0]?.count ?? "0") >= 8;
}

export async function recordApplyAttempt(ip: string): Promise<void> {
  const secret = await getIpSecret();
  await sql("insert into apply_attempts (ip_hash) values ($1)", [hashIp(ip, secret)]);
}

