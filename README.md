# WAVE DISTRIBUTION

Artist-facing music release workspace built with React, Vite, TypeScript, and Supabase.

## Existing functionality

- Supabase email/password authentication
- Artist release catalogue
- Multi-track release creation
- Cover and WAV/FLAC uploads to the private `release-files` bucket
- Release and track metadata persistence

## New release review workflow

This version adds an administrator role, a manager review screen, artist submission for review, approve/request-corrections actions, protected status transitions, and release status history. Apply the SQL migration in `supabase/migrations/` before deploying this version. Setup details are in `docs/RELEASE_REVIEW_SETUP.md`.

## Local development

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in the existing Supabase project URL and publishable/anon key.
4. Run `npm run dev`.
5. Run `npm run build` before deployment.

Never place a Supabase `service_role` key in a browser environment or any `VITE_` variable.

## Important product boundary

Manager approval is an internal workflow only. This app does not yet deliver releases to DSPs. External distribution requires a contracted distributor and authorized API access, plus a separate delivery/validation pipeline.
