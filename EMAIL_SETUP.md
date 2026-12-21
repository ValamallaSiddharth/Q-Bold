# Q-Bold runtime setup

## Local development

Run `npm.cmd install`, then `npm.cmd run dev` on Windows. The server binds to `127.0.0.1:3000` only. Local development uses Node SQLite and persists accounts, sessions and inquiries in `.qbold/local.sqlite`. Keep `.qbold` to retain records across restarts. The production build retains the Cloudflare QBOLD_DB binding. `npm.cmd run db:migrate-local` imports previous local Cloudflare records without deleting the originals. Existing hardcoded demo logins are intentionally removed; register a new account or provision an administrator.

Run `npm.cmd test`, `npm.cmd run typecheck`, `npm.cmd run lint`, and `npm.cmd run build` for validation. The automated tests use an isolated SQLite database and mocked email delivery; they never send real messages.

## Administrator

Set QBOLD_ADMIN_EMAIL and QBOLD_ADMIN_PASSWORD in your shell, then run `npm.cmd run admin:create`. Passwords must contain 12-128 characters. The command creates a new admin and refuses to overwrite an existing email. It removes its temporary SQL file after execution. Never commit credentials. For the deployed database, set QBOLD_D1_DATABASE_ID and explicitly run `npm.cmd run admin:create -- --remote` after configuring Cloudflare access.

## Email and Google

Create an ignored `.dev.vars` or `.env.development.local` file for local settings, or use Cloudflare Worker secrets for the current production build:

```
RESEND_API_KEY=your-resend-key
MAIL_FROM=Q-Bold <hello@your-verified-domain>
ADMIN_EMAIL=your-real-team-inbox
GOOGLE_CLIENT_ID=your-google-web-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

Verify the sending domain in Resend. Use real account email addresses for replies. Inquiries and project briefs remain saved when notifications fail. Password reset requires email configuration; links expire after 30 minutes, are single-use, and revoke existing sessions. Admin replies are marked sent only after the provider accepts them.

Create a Google OAuth web client and register the exact callback `http://127.0.0.1:3000/api/auth/google` locally, and `https://YOUR-DOMAIN/api/auth/google` in production. The server uses authorization code flow, state validation and PKCE. Existing password accounts are not silently linked by email; use password login/reset for those accounts.

## Production

Create a Cloudflare D1 database and bind it as QBOLD_DB. Set QBOLD_D1_DATABASE_ID during the build to its actual UUID; the placeholder ID is only for local development. Set APP_ORIGIN to the exact HTTPS origin with no trailing slash and configure the secrets above on the Worker. A build alone does not provision a remote database or secrets. The schema is initialized automatically on first use. Deploy only after verifying the binding and origin in the target environment.

Update `constants/site.ts` with your real public email and social URLs. Until provided, the footer links to the working project brief instead of displaying placeholders. Add only approved, genuine client testimonials to `data/testimonials.ts`; the empty section remains hidden.

## References

- [Cloudflare D1 with Vinext](https://developers.cloudflare.com/d1/examples/d1-and-vinext/)
- [Google server-side OpenID Connect flow](https://developers.google.com/identity/openid-connect/openid-connect)

## Agreed launch plan

The site is local-only for now. No production domain has been purchased. Supabase is planned for the live backend in the next phase; migrate the current account/session/inquiry layer before publishing. The Cloudflare/D1 production instructions above describe the current implementation, not a deployment performed in this task. Real Instagram and YouTube links are configured. Public email and genuine testimonials remain owner-supplied content.

## Vercel deployment

Use `.env.vercel.example` as the deployment variable checklist. Add the values in Vercel under Project Settings → Environment Variables for Production, Preview, and Development as appropriate. Keep `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_DB_URL` server-only. Set `APP_ORIGIN` to the exact deployed Vercel origin. A Vercel deployment cannot be created from this workspace until a Vercel account or linked Git repository is authorized.

## Supabase connection

The official `@supabase/supabase-js` client is installed. The initial schema is in `supabase/migrations/20261218_qbold_initial.sql`. Copy `.env.supabase.example` to a private environment file and fill in the project values from Supabase. Install the Supabase CLI, set `SUPABASE_PROJECT_REF`, then run `npm.cmd run supabase:link` followed by `npm.cmd run supabase:push`. Do not expose or commit the service-role key. The current local runtime remains available until the Supabase project credentials are supplied and the data migration is approved.

## Dependency maintenance

The framework and build dependencies were updated together. `rolldown` is pinned to 1.5.0, inside Vite 8.4.4's supported range, because Windows Application Control blocks the 1.5.1 native module on this machine. `fflate` is overridden to the patched 0.8 series for the SVG rendering dependency. Recheck these pins when upgrading. Original unused components are archived under ignored `work/unused-components`; original PNG assets are retained alongside optimized WebP assets.

Windows also blocks the current Cloudflare workerd executables. The local Vite configuration therefore uses Node and the `lib/localBindings.ts` SQLite adapter; it does not disable any operating-system security policy.
