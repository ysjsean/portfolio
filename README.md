# Sean Young’s portfolio

A Next.js portfolio for software engineering projects, work experience and volunteering. Public pages are prebuilt. A local editor manages drafts and photos. The contact form can send email through Resend.

## Start here

Use Node.js 24 and npm. From the repository root, run the following commands in PowerShell.

```powershell
npm ci
npm run dev
```

Open the [portfolio](http://127.0.0.1:3000) or the [local editor](http://127.0.0.1:3000/admin). No cloud account or environment file is required to browse the site. Turbopack compiles routes on demand and the app warms up public pages in the background.

**Keep the development server on loopback.** The local editor has no login. Do not expose it through a public tunnel. Production blocks the editor and its local APIs.

| Command                   | Purpose                                                                                          |
| ------------------------- | ------------------------------------------------------------------------------------------------ |
| `npm run dev`             | Edit and preview local changes on port 3000                                                      |
| `npm run check`           | Type-check without emitting files                                                                |
| `npm run preview`         | Build and serve a [production preview](http://127.0.0.1:3100) using the repository seed          |
| `npm run prepare:hosting` | Create a separate deployment folder with the latest locally published content and required media |
| `npm run build`           | Generate the production build                                                                    |
| `npm start`               | Serve an existing production build                                                               |

## Environment

If you need local settings, create the file once. This command preserves an existing file.

```powershell
if (-not (Test-Path -LiteralPath .env.local)) {
  Copy-Item -LiteralPath .env.example -Destination .env.local
}
```

Edit `.env.local` at the project root and restart the development server. Keep `.env.example` empty of credentials. Set production values in the hosting provider’s environment settings before building. Rebuild after changing the site URL or email configuration.

| Variable                                                           | When to set it                                                                                                                                |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `SITE_URL`                                                         | Set the canonical HTTPS origin for production, without a path. Vercel production can fall back to its production domain. Leave blank locally. |
| `RESEND_API_KEY`                                                   | Server-only secret for direct email delivery. Never prefix it with `NEXT_PUBLIC_`.                                                            |
| `RESEND_FROM`                                                      | Verified sender address for production. Development can use Resend’s test sender when a key is configured.                                    |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Optional for cloud editing. Both are browser-visible.                                               |

Without a configured sender and key in production, the contact form opens an email draft. The recipient is defined in `src/lib/contact.ts`. Public pages require no database or storage connection. Next.js and Vercel supply their own runtime flags.

## Editing and backups

1. Save a draft in the editor to write `.local/draft.json`. Uploads are stored in `.local/media/`.
2. Select **Include when publishing** for entries you want on the site. Add alt text for each image. The first image is the cover.
3. **Publish locally** writes visible entries to `.local/live.json`. The development site reads this snapshot, falling back to `src/data/seed.json` when there is no snapshot.
4. Back up `.local/` and the original media in `public/` privately. Removing an image from an entry leaves its file on disk.

## What goes into Git

Commit the application, lockfile, blank environment template, seed, project fallback illustrations and branding. Review the seed and contact details before sharing the repository. They contain personal information.

Git ignores credentials, local drafts, build output, deployment bundles, project screenshots, personal photos, the résumé and video. Only the listed branding and fallback artwork in `public/` are included in Git. Back up the screenshots along with other local media. Review the file list before committing.

```powershell
git status --short --untracked-files=all
git check-ignore -v .env.local .local/draft.json .archive/ .vercel/project.json
git diff --cached --name-only
```

Ignore rules do not remove files already committed. If a credential is ever committed, revoke or rotate it immediately.

## Prepare a release

**A fresh Git checkout lacks the private media.** It uses fallback illustrations for projects without screenshots. To reproduce the full site, restore the private backups or prepare the release on the computer that holds them. A direct Git deployment will omit ignored assets.

1. Run `npm run prepare:hosting` from the repository root. The script uses the local live snapshot when present, otherwise the seed. It stops if required assets are missing.
2. Open the new `.archive/hosting-…` directory printed by the command. Review the public text, photos, résumé and video. Everything in its `public/` directory can be downloaded by visitors.
3. Deploy only that prepared directory as a Next.js project. It includes the published content and media and omits the editor routes, drafts and local environment files. Use `npm ci` and `npm run build` on the host. For a self-hosted Node server, run `npm start` after building.
4. Verify the site URL, `/robots.txt`, `/sitemap.xml`, media and contact form. Confirm `/admin`, `/api/local` and `/api/media` return 404 in production.

Repeat after publishing content changes. The root production preview uses the seed, so use the prepared directory to check the exact release when a local live snapshot exists.

## Optional Supabase workspace

Keep the local editor and cloud editor separate. The public deployment excludes both.
Use a dedicated project. Put the project URL and publishable key in the two Supabase variables in .env.local, then restart development. Never use a secret or service-role key here.

1. In Supabase Authentication, turn off new user sign-ups and create your own confirmed email/password user under Users. Copy its UUID.
2. Run [schema.sql](supabase/schema.sql) once in SQL Editor on the new project. Run the final commented insert separately with your verified user UUID. Only allowlisted users can read or edit the workspace.
3. Run `npm run cloud:check` to inspect local content without uploading. Run `npm run cloud:import` once in an interactive terminal. Enter your editor email and password when prompted. Import keeps the local draft separate from the visible snapshot. It refuses to overwrite existing cloud entries. Interrupted uploads can be retried.
4. Open [the cloud editor](http://127.0.0.1:3000/admin/cloud) with the development server running. Sessions stay in memory. Save before refreshing or signing out. Signed previews last one hour. Save and sign in again to renew them. The original local editor does not sync.
5. Publish snapshot updates the cloud copy only. Run `npm run cloud:export` to create a new .archive/hosting-* folder with the visible entries and verified images. This still needs your local video, static illustrations, logo, social preview and résumé. Review that folder before deploying it. Normal prepare:hosting continues to use local content.

Existing photos retain their original bytes. New uploads are resized to at most 1600 pixels and encoded as WebP. Identical files share a storage key. Removing a photo from an entry leaves the object in private storage. Keep independent backups of your files and drafts.
