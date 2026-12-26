import { sql } from "./db";
import type { ApplyInput } from "./validate";
import { csvCell, escapeLike } from "./validate";
import { labelFor, BACKGROUNDS, LICENSE_STATUSES, PIPELINE_STATUSES } from "./constants";

export type ApplicationRow = {
  id: string;
  created_at: string | Date;
  updated_at: string | Date;
  full_name: string;
  phone: string;
  email: string;
  social_handle: string | null;
  background: string;
  license_status: string;
  why_join: string | null;
  status: string;
  admin_notes: string;
  src: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  referrer: string | null;
  landing_query: string | null;
};

export async function insertApplication(
  data: ApplyInput,
): Promise<{ id: string; createdAt: string }> {
  const rows = await sql<{ id: string; created_at: string | Date }>(
    `insert into applications (
      full_name, phone, email, social_handle, background, license_status, why_join,
      src, utm_source, utm_medium, utm_campaign, utm_content, utm_term, referrer, landing_query
    ) values (
      $1, $2, $3, $4, $5, $6, $7,
      $8, $9, $10, $11, $12, $13, $14, $15
    ) returning id, created_at`,
    [
      data.fullName,
      data.phone,
      data.email,
      data.socialHandle,
      data.background,
      data.licenseStatus,
      data.whyJoin,
      data.src,
      data.utmSource,
      data.utmMedium,
      data.utmCampaign,
      data.utmContent,
      data.utmTerm,
      data.referrer,
      data.landingQuery,
    ],
  );
  return { id: rows[0].id, createdAt: toIso(rows[0].created_at) };
}

export async function listApplications(filters: {
  q: string;
  status: string;
  source: string;
}): Promise<{ applications: ApplicationRow[]; sources: string[] }> {
  const q = filters.q.trim();
  const like = q === "" ? "" : `%${escapeLike(q)}%`;
  const applications = await sql<ApplicationRow>(
    `select *
     from applications
     where ($1 = '' or status = $1)
       and (
         $2 = ''
         or coalesce(src, '') = $2
         or coalesce(utm_source, '') = $2
       )
       and (
         $3 = ''
         or full_name ilike $4 escape '\\'
         or email ilike $4 escape '\\'
         or phone ilike $4 escape '\\'
         or coalesce(social_handle, '') ilike $4 escape '\\'
         or coalesce(admin_notes, '') ilike $4 escape '\\'
         or coalesce(why_join, '') ilike $4 escape '\\'
       )
     order by created_at desc
     limit 500`,
    [filters.status, filters.source, q, like],
  );

  const sourceRows = await sql<{ source: string }>(
    `select distinct source from (
       select src as source from applications where src is not null and src <> ''
       union
       select utm_source as source from applications where utm_source is not null and utm_source <> ''
     ) sources
     order by source asc`,
  );

  return {
    applications,
    sources: sourceRows.map((row) => row.source),
  };
}

export async function deleteApplication(id: string): Promise<boolean> {
  const rows = await sql<{ id: string }>("delete from applications where id = $1 returning id", [id]);
  return Boolean(rows[0]);
}

export async function updateApplication(
  id: string,
  patch: { status?: string; adminNotes?: string },
): Promise<ApplicationRow | null> {
  const rows = await sql<ApplicationRow>(
    `update applications
     set status = coalesce($2, status),
         admin_notes = coalesce($3, admin_notes),
         updated_at = now()
     where id = $1
     returning *`,
    [id, patch.status ?? null, patch.adminNotes ?? null],
  );
  return rows[0] ?? null;
}

export async function exportApplicationsCsv(): Promise<string> {
  const rows = await sql<ApplicationRow>(
    "select * from applications order by created_at desc",
  );
  const header = [
    "submitted_at",
    "status",
    "full_name",
    "phone",
    "email",
    "social_handle",
    "background",
    "license_status",
    "why_join",
    "admin_notes",
    "src",
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
    "referrer",
    "landing_query",
  ];
  const lines = [header.map((cell) => csvCell(cell)).join(",")];
  for (const row of rows) {
    lines.push(
      [
        csvCell(toIso(row.created_at)),
        csvCell(labelFor(PIPELINE_STATUSES, row.status)),
        csvCell(row.full_name),
        csvCell(row.phone),
        csvCell(row.email),
        csvCell(row.social_handle),
        csvCell(labelFor(BACKGROUNDS, row.background)),
        csvCell(labelFor(LICENSE_STATUSES, row.license_status)),
        csvCell(row.why_join),
        csvCell(row.admin_notes),
        csvCell(row.src),
        csvCell(row.utm_source),
        csvCell(row.utm_medium),
        csvCell(row.utm_campaign),
        csvCell(row.utm_content),
        csvCell(row.utm_term),
        csvCell(row.referrer),
        csvCell(row.landing_query),
      ].join(","),
    );
  }
  return `${lines.join("\n")}\n`;
}

function toIso(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

export function serializeApplication(row: ApplicationRow) {
  return {
    id: row.id,
    createdAt: toIso(row.created_at),
    updatedAt: toIso(row.updated_at),
    fullName: row.full_name,
    phone: row.phone,
    email: row.email,
    socialHandle: row.social_handle,
    background: row.background,
    licenseStatus: row.license_status,
    whyJoin: row.why_join,
    status: row.status,
    adminNotes: row.admin_notes,
    src: row.src,
    utmSource: row.utm_source,
    utmMedium: row.utm_medium,
    utmCampaign: row.utm_campaign,
    utmContent: row.utm_content,
    utmTerm: row.utm_term,
    referrer: row.referrer,
    landingQuery: row.landing_query,
  };
}
