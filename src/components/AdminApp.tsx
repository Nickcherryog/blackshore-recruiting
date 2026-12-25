"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  BACKGROUNDS,
  LICENSE_STATUSES,
  PIPELINE_STATUSES,
  labelFor,
} from "@/lib/constants";

type Application = {
  id: string;
  createdAt: string;
  fullName: string;
  phone: string;
  email: string;
  socialHandle: string | null;
  background: string;
  licenseStatus: string;
  whyJoin: string | null;
  status: string;
  adminNotes: string;
  src: string | null;
  utmSource: string | null;
  utmCampaign: string | null;
  referrer: string | null;
};

export function AdminApp() {
  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [token, setToken] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginPending, setLoginPending] = useState(false);

  const [applications, setApplications] = useState<Application[]>([]);
  const [sources, setSources] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [source, setSource] = useState("");
  const [loadError, setLoadError] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (status) params.set("status", status);
    if (source) params.set("source", source);
    const encoded = params.toString();
    return encoded ? `?${encoded}` : "";
  }, [q, status, source]);

  const load = useCallback(async () => {
    setLoadError("");
    const response = await fetch(`/api/admin/applications${query}`, { cache: "no-store" });
    if (response.status === 401) {
      setAuthenticated(false);
      setApplications([]);
      return;
    }
    if (!response.ok) {
      setLoadError("Could not load applicants.");
      return;
    }
    const data = (await response.json()) as { applications: Application[]; sources: string[] };
    setApplications(data.applications);
    setSources(data.sources);
    setAuthenticated(true);
  }, [query]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const session = await fetch("/api/admin/session", { cache: "no-store" });
      const data = (await session.json().catch(() => ({ authenticated: false }))) as {
        authenticated?: boolean;
      };
      if (cancelled) return;
      if (data.authenticated) {
        setAuthenticated(true);
        await load();
      }
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  async function onLogin(event: FormEvent) {
    event.preventDefault();
    setLoginPending(true);
    setLoginError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setLoginError(data.error ?? "Could not sign in.");
        return;
      }
      setToken("");
      setAuthenticated(true);
      await load();
    } catch {
      setLoginError("Could not sign in. Try again.");
    } finally {
      setLoginPending(false);
    }
  }

  async function removeApplicant(id: string) {
    if (!window.confirm("Remove this applicant from the pipeline?")) return;
    const response = await fetch(`/api/admin/applications/${id}`, { method: "DELETE" });
    if (response.status === 401) {
      setAuthenticated(false);
      return;
    }
    if (!response.ok) {
      setLoadError("Could not remove that applicant.");
      return;
    }
    setApplications((current) => current.filter((item) => item.id !== id));
  }

  async function onLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setApplications([]);
  }

  async function patchApplicant(id: string, body: { status?: string; adminNotes?: string }) {
    setSavingId(id);
    try {
      const response = await fetch(`/api/admin/applications/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      if (response.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!response.ok) {
        setLoadError("Could not save that change.");
        return;
      }
      const data = (await response.json()) as { application: Application };
      setApplications((current) =>
        current.map((item) => (item.id === id ? { ...item, ...data.application } : item)),
      );
    } finally {
      setSavingId(null);
    }
  }

  if (!ready) {
    return (
      <div className="admin-shell">
        <p className="admin-muted">Checking access…</p>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="admin-shell login-shell">
        <form className="login-card" onSubmit={onLogin}>
          <img
            className="admin-logo"
            src="/images/blackshore-logo-framed-crop.png"
            alt="Blackshore Financial"
          />
          <p className="eyebrow">Blackshore Financial · Admin</p>
          <h1>Admin pipeline</h1>
          <p>
            Led by Nick Cherry · @nickcherryofficial. Enter the admin access token to view
            applicants. This page is locked until then.
          </p>
          <label>
            Access token
            <input
              type="password"
              name="token"
              autoComplete="current-password"
              value={token}
              onChange={(event) => setToken(event.target.value)}
              required
            />
          </label>
          {loginError ? <p className="form-error">{loginError}</p> : null}
          <button className="btn btn-primary" type="submit" disabled={loginPending}>
            {loginPending ? "Checking…" : "Unlock pipeline"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <header className="admin-top">
        <div>
          <p className="eyebrow">Blackshore Financial · Led by Nick Cherry</p>
          <h1>Applicant pipeline</h1>
        </div>
        <div className="admin-actions">
          <a className="btn btn-ghost" href="/api/admin/export">
            Export CSV
          </a>
          <button className="btn btn-ghost" type="button" onClick={onLogout}>
            Log out
          </button>
        </div>
      </header>

      <div className="admin-filters">
        <label>
          Search
          <input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Name, phone, email, handle, notes"
          />
        </label>
        <label>
          Status
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">All statuses</option>
            {PIPELINE_STATUSES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Source
          <select value={source} onChange={(event) => setSource(event.target.value)}>
            <option value="">All sources</option>
            {sources.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <button className="btn btn-primary" type="button" onClick={() => void load()}>
          Refresh
        </button>
      </div>

      {loadError ? <p className="form-error">{loadError}</p> : null}
      <p className="admin-muted">
        {applications.length} applicant{applications.length === 1 ? "" : "s"} · newest first
      </p>

      <div className="admin-list">
        {applications.length === 0 ? (
          <p className="admin-empty">No applications match these filters yet.</p>
        ) : (
          applications.map((applicant) => (
            <article className="applicant" key={applicant.id}>
              <div className="applicant-head">
                <div>
                  <h2>{applicant.fullName}</h2>
                  <p>
                    <a href={`tel:${applicant.phone}`}>{applicant.phone}</a>
                    {" · "}
                    <a href={`mailto:${applicant.email}`}>{applicant.email}</a>
                    {applicant.socialHandle ? ` · ${applicant.socialHandle}` : ""}
                  </p>
                </div>
                <label>
                  Status
                  <select
                    value={applicant.status}
                    disabled={savingId === applicant.id}
                    onChange={(event) =>
                      void patchApplicant(applicant.id, { status: event.target.value })
                    }
                  >
                    {PIPELINE_STATUSES.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <dl className="applicant-meta">
                <div>
                  <dt>Submitted</dt>
                  <dd>{new Date(applicant.createdAt).toLocaleString()}</dd>
                </div>
                <div>
                  <dt>Background</dt>
                  <dd>{labelFor(BACKGROUNDS, applicant.background)}</dd>
                </div>
                <div>
                  <dt>License</dt>
                  <dd>{labelFor(LICENSE_STATUSES, applicant.licenseStatus)}</dd>
                </div>
                <div>
                  <dt>Source</dt>
                  <dd>{applicant.src || applicant.utmSource || "direct / unknown"}</dd>
                </div>
                <div>
                  <dt>Campaign</dt>
                  <dd>{applicant.utmCampaign || "—"}</dd>
                </div>
                <div>
                  <dt>Referrer</dt>
                  <dd>{applicant.referrer || "—"}</dd>
                </div>
              </dl>
              {applicant.whyJoin ? <p className="why">{applicant.whyJoin}</p> : null}
              <label className="notes">
                Notes
                <textarea
                  defaultValue={applicant.adminNotes}
                  rows={2}
                  onBlur={(event) => {
                    if (event.target.value !== applicant.adminNotes) {
                      void patchApplicant(applicant.id, { adminNotes: event.target.value });
                    }
                  }}
                />
              </label>
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => void removeApplicant(applicant.id)}
              >
                Remove
              </button>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
