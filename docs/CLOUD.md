# BriefReady 3.0 · My projects

Guest analysis remains local. Opening My projects requests provider availability. Signing in sends credentials to Supabase and persists the session in this tab. Sign out before leaving a shared device.

1. Analyze a request, then open My projects. Sign in, enter a title and select Save to cloud.
2. Open the saved version, edit the review and return to My projects to save changes. Autosave is opt-in per open project after 1.2 seconds of inactivity. Check the saved version before leaving. New analysis disconnects the previous project.
3. Search, rename, duplicate, archive or unarchive a project. History restores one of the ten preceding versions as a separate draft. A conflicting version blocks overwriting. Save a copy to retain both.
4. Set a display name, avatar and sorting preference. Download JSON from Privacy and account. Deleting a project removes its history. Account deletion requires a fresh login within ten minutes and typing DELETE.

Saving includes the analyzed request, source passages, edits, checklist and questions. Original text flagged by the sensitive-data detector is blocked. Inspect edits and titles yourself before saving. Avoid confidential material. Unsaved input, Studio chat, model files and research are excluded. Clear Session only clears local work. Data exports remain on your device. Suspended storage blocks access to projects until reactivated.

## Deployment

No environment variables are needed for guest analysis. The browser configuration lives in `src/cloud/config.ts`. The production connection policy lives in `index.html`. Use only a publishable key in browser code.

The migration in supabase/migrations is already applied to the configured free project. For another deployment apply it once and change the endpoint, publishable key and CSP. Never ship privileged keys.

Set the Supabase Auth Site URL and allowed redirect URL to https://soumadip-engage.github.io/BriefReady/ including the trailing slash. Keep email verification enabled. Open email links in the same browser profile for PKCE. For a new tab, configure email templates to use {{ .SiteURL }}?token_hash={{ .TokenHash }}&type=recovery for reset and type=email for confirmation. Test delivery with an authorized mailbox.

For Google and GitHub, configure each provider with callback https://wxaqcegcoudonyszngjz.supabase.co/auth/v1/callback and enter its client ID and secret only in Supabase Auth. Buttons remain unavailable while disabled.

Administrators see counts and account IDs and can suspend or reactivate storage. No account receives automatic admin rights. The owner can verify the intended UUID in Auth Users and use the SQL editor to grant access.

```sql
insert into br_internal.access(user_id,admin)
select id,true from auth.users
where id='REPLACE_WITH_VERIFIED_UUID'::uuid and email_confirmed_at is not null
on conflict(user_id) do update set admin=true where not br_internal.access.suspended;
```

## Validation

Run npm run check and npm run test:e2e. The mobile auth test mocks provider availability. Separate checks against Supabase used temporary accounts for password login, administrator restrictions, isolation, stale writes, history, suspension and reactivation. Chromium exercised save, reopen, update, duplicate, archive, unarchive, profile editing, JSON download and sign-out. Provider consent and mailbox delivery need separate verification. The submission PDF documents version 3.

During sign-in and recovery, temporary PKCE verifier data can be shared through localStorage. The app ignores entries older than one hour on read. Restricted storage falls back to the original tab. Account sessions stay in sessionStorage.
