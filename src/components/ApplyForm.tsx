"use client";

import { FormEvent, useEffect, useState } from "react";
import { BACKGROUNDS, LICENSE_STATUSES } from "@/lib/constants";

type FieldErrors = Record<string, string>;

type SourceFields = {
  src: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
  referrer: string;
  landingQuery: string;
};

function readSourceFields(): SourceFields {
  if (typeof window === "undefined") {
    return {
      src: "",
      utmSource: "",
      utmMedium: "",
      utmCampaign: "",
      utmContent: "",
      utmTerm: "",
      referrer: "",
      landingQuery: "",
    };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    src: params.get("src") ?? "",
    utmSource: params.get("utm_source") ?? "",
    utmMedium: params.get("utm_medium") ?? "",
    utmCampaign: params.get("utm_campaign") ?? "",
    utmContent: params.get("utm_content") ?? "",
    utmTerm: params.get("utm_term") ?? "",
    referrer: document.referrer ?? "",
    landingQuery: window.location.search.replace(/^\?/, ""),
  };
}

export function ApplyForm() {
  const [source, setSource] = useState<SourceFields>(readSourceFields);
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [background, setBackground] = useState("");
  const [licenseStatus, setLicenseStatus] = useState("");

  useEffect(() => {
    setSource(readSourceFields());
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setFormError("");
    setErrors({});

    const form = new FormData(event.currentTarget);
    const payload = {
      fullName: String(form.get("fullName") ?? ""),
      phone: String(form.get("phone") ?? ""),
      email: String(form.get("email") ?? ""),
      socialHandle: String(form.get("socialHandle") ?? ""),
      background,
      licenseStatus,
      whyJoin: String(form.get("whyJoin") ?? ""),
      company: String(form.get("company") ?? ""),
      ...source,
    };

    try {
      const response = await fetch("/api/apply", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        fields?: FieldErrors;
      };
      if (!response.ok) {
        setErrors(data.fields ?? {});
        setFormError(data.error ?? "Could not submit. Try again.");
        return;
      }
      setSubmitted(true);
    } catch {
      setFormError("Could not submit. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  if (submitted) {
    return (
      <div className="confirm" role="status">
        <p className="eyebrow">Application received</p>
        <h3>You&apos;re in. The team will take it from here.</h3>
        <p>
          Blackshore Financial will review your application and reach out if there&apos;s a next
          step. Keep your phone on.
        </p>
      </div>
    );
  }

  return (
    <form className="apply-form" onSubmit={onSubmit} noValidate>
      <div className="hp" aria-hidden="true">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <label>
        <span className="label-row">Full name</span>
        <input name="fullName" type="text" autoComplete="name" required maxLength={80} />
        {errors.fullName ? <span className="field-error">{errors.fullName}</span> : null}
      </label>

      <label>
        <span className="label-row">Phone number</span>
        <input name="phone" type="tel" autoComplete="tel" required maxLength={32} inputMode="tel" />
        {errors.phone ? <span className="field-error">{errors.phone}</span> : null}
      </label>

      <label>
        <span className="label-row">Email address</span>
        <input name="email" type="email" autoComplete="email" required maxLength={120} />
        {errors.email ? <span className="field-error">{errors.email}</span> : null}
      </label>

      <label>
        <span className="label-row">
          Instagram or TikTok handle <em>optional</em>
        </span>
        <input
          name="socialHandle"
          type="text"
          autoComplete="username"
          placeholder="@handle"
          maxLength={41}
        />
        {errors.socialHandle ? <span className="field-error">{errors.socialHandle}</span> : null}
      </label>

      <fieldset className="full pill-field">
        <legend>Background</legend>
        <div className="pills">
          {BACKGROUNDS.map((item) => (
            <button
              key={item.value}
              type="button"
              className={`choice${background === item.value ? " is-on" : ""}`}
              aria-pressed={background === item.value}
              onClick={() => setBackground(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
        {errors.background ? <span className="field-error">{errors.background}</span> : null}
      </fieldset>

      <fieldset className="full pill-field">
        <legend>Life insurance license status</legend>
        <div className="pills">
          {LICENSE_STATUSES.map((item) => (
            <button
              key={item.value}
              type="button"
              className={`choice${licenseStatus === item.value ? " is-on" : ""}`}
              aria-pressed={licenseStatus === item.value}
              onClick={() => setLicenseStatus(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
        {errors.licenseStatus ? <span className="field-error">{errors.licenseStatus}</span> : null}
      </fieldset>

      <label className="full">
        <span className="label-row">
          Why do you want to join? <em>optional</em>
        </span>
        <textarea name="whyJoin" rows={4} maxLength={800} />
      </label>

      {formError ? <p className="form-error full">{formError}</p> : null}

      <button className="btn btn-primary full" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Submit application →"}
      </button>
    </form>
  );
}
