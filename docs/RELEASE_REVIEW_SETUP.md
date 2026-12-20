# WAVE Distribution — release review workflow

## What this update adds

- A manager tab shown only to accounts whose `profiles.role` is `admin`.
- Artists can submit a draft release for review.
- Managers can approve a submitted release or request corrections with a note.
- Artists cannot promote their own release to an approved state or write manager notes; database triggers enforce this independently of the UI.
- Status changes are written to `release_status_history`.
- The Vite configuration file has been restored to the standard `vite.config.ts` name.
- `.env.example` documents the two required public Vite environment variable names without containing credentials.

## Apply the database migration

1. Open the existing Supabase project.
2. Open **SQL Editor** and create a new query.
3. Paste and run `supabase/migrations/202612200001_admin_review_workflow.sql`.
4. In Supabase **Authentication → Users**, identify the intended manager account. Copy its user UUID.
5. Run the final commented SQL statement from the migration after replacing the placeholder UUID:

```sql
update public.profiles
set role = 'admin'
where id = 'AUTH_USER_UUID';
```

Do not promote an account until you have verified its UUID. All new profiles remain `artist` by default.

## Existing environment

The deployed Vercel project should keep its existing `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` environment variables. Do not put a Supabase `service_role` key in the browser app or in Vercel variables prefixed with `VITE_`.

## Current limitations

This workflow is internal review only. Approval does not deliver music to Spotify, Apple Music, or other DSPs. A distributor agreement/API, delivery pipeline, audio validation, artwork validation, and external status callbacks are separate integrations still required before commercial distribution.
