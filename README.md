# Blackshore Financial recruiting

Public recruiting landing page and applicant tracker for Blackshore Financial L.L.C., led by Nick Cherry (`@nickcherryofficial`).

## What it does

- `/` is a public landing page with a short application form. Visitors do not sign in.
- `POST /api/apply` stores applications in Postgres (PGlite locally). After a real submission is saved, the app can POST an instant webhook alert.
- `/admin` is the applicant pipeline: search, filter, status, notes, and CSV export. It stays locked until the admin access token is entered.

## Tracking links

Put a source tag on each bio link so you can see which platform sent the applicant:

- Instagram: `/?src=ig-main`
- YouTube: `/?src=yt-nick`
- TikTok: `/?src=tiktok`

`utm_source`, `utm_campaign`, and the browser referrer are stored too.

## Local development

```bash
npm install
npm run dev
```

The landing page is at [http://localhost:3000](http://localhost:3000). Local admin access uses the token in `.local-admin-token` (created on first admin request, never committed).

## Production

The published app uses Postgres via `DATABASE_URL`. Admin access uses the `RECRUITING_ADMIN_TOKEN` secret. `/admin` and every applicant read/update/export API reject unauthenticated requests.

Instant applicant alerts use two environment variables:

- `APPLICANT_WEBHOOK_SECRET` is required to enable instant alerts. When it is set, each successful non-honeypot application POSTs JSON to the webhook with `Authorization: Bearer <secret>` and `X-Webhook-Event: application.created`. A webhook failure is logged and does not change the applicant's 201 response.
- `APPLICANT_WEBHOOK_URL` is an optional override for the webhook destination. If it is unset, alerts go to the default Cursor automation webhook.
