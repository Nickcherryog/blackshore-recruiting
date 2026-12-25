import {
  BACKGROUND_VALUES,
  LICENSE_VALUES,
  PIPELINE_VALUES,
  type BackgroundValue,
  type LicenseValue,
  type PipelineStatus,
} from "./constants";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HANDLE_RE = /^@?[A-Za-z0-9._]{1,40}$/;

export type ApplyInput = {
  fullName: string;
  phone: string;
  email: string;
  socialHandle: string | null;
  background: BackgroundValue;
  licenseStatus: LicenseValue;
  whyJoin: string | null;
  src: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmContent: string | null;
  utmTerm: string | null;
  referrer: string | null;
  landingQuery: string | null;
};

export type FieldErrors = Record<string, string>;

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function clip(value: string, max: number): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);
}

function optionalClip(value: unknown, max: number): string | null {
  const clipped = clip(asString(value), max);
  return clipped === "" ? null : clipped;
}

export function normalizePhone(raw: string): string | null {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return null;
  return trimmed.startsWith("+") ? `+${digits}` : digits;
}

export function parseApplyBody(body: unknown):
  | { ok: true; data: ApplyInput; honeypot: boolean }
  | { ok: false; errors: FieldErrors } {
  if (!body || typeof body !== "object") {
    return { ok: false, errors: { form: "Submit the application as JSON." } };
  }
  const input = body as Record<string, unknown>;
  const honeypot = clip(asString(input.company), 200) !== "";
  const errors: FieldErrors = {};

  const fullName = clip(asString(input.fullName), 80);
  if (fullName.length < 2) errors.fullName = "Enter your full name.";

  const phoneRaw = clip(asString(input.phone), 32);
  const phone = normalizePhone(phoneRaw);
  if (!phone) errors.phone = "Enter a valid phone number.";

  const email = clip(asString(input.email), 120).toLowerCase();
  if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email address.";

  const socialRaw = clip(asString(input.socialHandle), 41);
  let socialHandle: string | null = null;
  if (socialRaw !== "") {
    if (!HANDLE_RE.test(socialRaw)) {
      errors.socialHandle = "Use a handle like @yourname.";
    } else {
      socialHandle = socialRaw.startsWith("@") ? socialRaw : `@${socialRaw}`;
    }
  }

  const background = clip(asString(input.background), 40);
  if (!BACKGROUND_VALUES.includes(background as BackgroundValue)) {
    errors.background = "Select your background.";
  }

  const licenseStatus = clip(asString(input.licenseStatus), 40);
  if (!LICENSE_VALUES.includes(licenseStatus as LicenseValue)) {
    errors.licenseStatus = "Select your license status.";
  }

  const whyJoin = optionalClip(input.whyJoin, 800);

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    honeypot,
    data: {
      fullName,
      phone: phone as string,
      email,
      socialHandle,
      background: background as BackgroundValue,
      licenseStatus: licenseStatus as LicenseValue,
      whyJoin,
      src: optionalClip(input.src, 80),
      utmSource: optionalClip(input.utmSource, 80),
      utmMedium: optionalClip(input.utmMedium, 80),
      utmCampaign: optionalClip(input.utmCampaign, 80),
      utmContent: optionalClip(input.utmContent, 80),
      utmTerm: optionalClip(input.utmTerm, 80),
      referrer: optionalClip(input.referrer, 300),
      landingQuery: optionalClip(input.landingQuery, 300),
    },
  };
}

export function parsePipelineStatus(value: unknown): PipelineStatus | null {
  const status = clip(asString(value), 40);
  return PIPELINE_VALUES.includes(status as PipelineStatus) ? (status as PipelineStatus) : null;
}

export function parseAdminNotes(value: unknown): string | null {
  if (typeof value !== "string") return null;
  return clip(value, 2000);
}

export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

export function csvCell(value: string | null | undefined): string {
  const raw = value ?? "";
  const guarded = /^[=+\-]/.test(raw) || /^@(?:sum|cmd|excel)/i.test(raw) ? `'${raw}` : raw;
  return `"${guarded.replace(/"/g, '""')}"`;
}
