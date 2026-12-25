export const BACKGROUNDS = [
  { value: "college_athlete", label: "College / Former Athlete" },
  { value: "currently_sales", label: "Currently in Sales" },
  { value: "break_into_sales", label: "Looking to Break Into Sales" },
  { value: "licensed_agent", label: "Already Licensed Insurance Agent" },
  { value: "other", label: "Other" },
] as const;

export const LICENSE_STATUSES = [
  { value: "not_licensed", label: "Not licensed yet" },
  { value: "in_progress", label: "In progress" },
  { value: "licensed", label: "Currently licensed" },
] as const;

export const PIPELINE_STATUSES = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "interviewing", label: "Interviewing" },
  { value: "joined", label: "Joined" },
  { value: "passed", label: "Passed" },
] as const;

export type BackgroundValue = (typeof BACKGROUNDS)[number]["value"];
export type LicenseValue = (typeof LICENSE_STATUSES)[number]["value"];
export type PipelineStatus = (typeof PIPELINE_STATUSES)[number]["value"];

export const BACKGROUND_VALUES = BACKGROUNDS.map((item) => item.value);
export const LICENSE_VALUES = LICENSE_STATUSES.map((item) => item.value);
export const PIPELINE_VALUES = PIPELINE_STATUSES.map((item) => item.value);

export function labelFor(
  list: readonly { value: string; label: string }[],
  value: string | null | undefined,
): string {
  return list.find((item) => item.value === value)?.label ?? value ?? "—";
}
