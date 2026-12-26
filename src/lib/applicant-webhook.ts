import type { ApplyInput } from "./validate";

const DEFAULT_WEBHOOK_URL =
  "https://api2.cursor.sh/automations/webhook/41811436-6f02-595d-9235-149803190950";
const ADMIN_URL = "https://blackshore-recruiting.apps.grok.bot/admin";

export type ApplicantWebhookPayload = ApplyInput & {
  id: string;
  submittedAt: string;
};

function webhookUrl(): string | null {
  const raw = process.env.APPLICANT_WEBHOOK_URL?.trim() || DEFAULT_WEBHOOK_URL;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

export async function notifyApplicantCreated(application: ApplicantWebhookPayload): Promise<void> {
  const secret = process.env.APPLICANT_WEBHOOK_SECRET?.trim() ?? "";
  if (secret === "") return;

  const url = webhookUrl();
  if (!url) {
    console.error("Applicant webhook failed: APPLICANT_WEBHOOK_URL is not a valid http(s) URL");
    return;
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${secret}`,
        "X-Webhook-Event": "application.created",
      },
      body: JSON.stringify({
        id: application.id,
        fullName: application.fullName,
        phone: application.phone,
        email: application.email,
        socialHandle: application.socialHandle,
        instagram: application.socialHandle,
        background: application.background,
        salesExperience: application.background,
        licenseStatus: application.licenseStatus,
        whyJoin: application.whyJoin,
        motivation: application.whyJoin,
        src: application.src,
        source: application.src,
        utmSource: application.utmSource,
        utmMedium: application.utmMedium,
        utmCampaign: application.utmCampaign,
        utmContent: application.utmContent,
        utmTerm: application.utmTerm,
        referrer: application.referrer,
        landingQuery: application.landingQuery,
        submittedAt: application.submittedAt,
        adminUrl: ADMIN_URL,
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.error(`Applicant webhook failed with status ${response.status}`);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown error";
    console.error(`Applicant webhook failed: ${message}`);
  }
}
