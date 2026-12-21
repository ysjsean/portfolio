# Sean Young’s portfolio

A Next.js portfolio for software engineering projects, work experience and volunteering. Public pages are prebuilt. A local editor manages drafts and photos. The contact form can send email through Resend.

## Start here

Use Node.js 24 and npm. From the repository root, run the following commands in PowerShell.

```powershell
npm ci
npm run dev
```

Open the [portfolio](http://127.0.0.1:3000) or the [local editor](http://127.0.0.1:3000/admin). No cloud account or environment file is required to browse the site. Turbopack compiles routes on demand and the app warms up public pages in the background.

**Keep the development server on loopback.** The local editor has no login. Do not expose it through a public tunnel. Production uses Supabase sign-in at /admin and blocks local file APIs.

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
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Required in Vercel Production and Preview. Both are publishable.                                               |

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

## Manual local release

A local checkout uses fallback illustrations until media is restored. These manual steps use local files. Vercel Git builds use the Supabase workflow below.

1. Run `npm run prepare:hosting` from the repository root. The script uses the local live snapshot when present, otherwise the seed. It stops if required assets are missing.
2. Open the new `.archive/hosting-…` directory printed by the command. Review the public text, photos, résumé and video. Everything in its `public/` directory can be downloaded by visitors.
3. Deploy only that prepared directory as a Next.js project. It includes the published content and media and omits the editor routes, drafts and local environment files. Use `npm ci` and `npm run build` on the host. For a self-hosted Node server, run `npm start` after building.
4. Verify the site URL, `/robots.txt`, `/sitemap.xml`, media and contact form. Check that /admin shows sign-in and that /api/local and /api/media return 404.

Repeat after publishing content changes. The root production preview uses the seed, so use the prepared directory to check the exact release when a local live snapshot exists.

## Optional Supabase workspace

Keep the local editor and cloud editor separate. Only the authenticated cloud editor is available online.
Use a dedicated project. Put the project URL and publishable key in the two Supabase variables in .env.local, then restart development. Never use a secret or service-role key here.

1. In Supabase Authentication, turn off new user sign-ups and create your own confirmed email/password user under Users. Copy its UUID.
2. Run [schema.sql](supabase/schema.sql) once in SQL Editor on the new project. Run the final commented insert separately with your verified user UUID. Only approved editors can read drafts or edit the workspace.
3. Run `npm run cloud:check` to inspect local content without uploading. Run `npm run cloud:import` once in an interactive terminal. Enter your editor email and password when prompted. Import keeps the local draft separate from the visible snapshot. It refuses to overwrite existing cloud entries. Interrupted uploads can be retried.
4. Open [the cloud editor](http://127.0.0.1:3000/admin/cloud) with the development server running. Sessions stay in memory. Save before refreshing or signing out. Signed previews last one hour. Save and sign in again to renew them. The original local editor does not sync.
5. With production publishing disabled, Publish snapshot updates the cloud copy only. Run `npm run cloud:export` to create a new .archive/hosting-* folder with the visible entries and verified images. The export includes the cloud video and résumé alongside the tracked artwork. Review that folder before deploying it. Normal prepare:hosting continues to use local content.

Existing photos retain their original bytes. New uploads are resized to at most 1600 pixels and encoded as WebP. Identical files share a storage key. Removing a photo from an entry leaves the object in private storage. Keep independent backups of your files and drafts.

## Deploy on GitHub push

Connect the Vercel project to the GitHub repository with main as the production branch. Use the Next.js preset, Node.js 24 and the repository root. Set the project build command to `npm run build:cloud` so earlier Git commits without the cloud build cannot deploy a partial site. Standalone bundles override it with `npm run build` after preparing their assets. Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in Vercel for Production and Preview. Never put an editor password or service key in Vercel.

1. After the initial import, run [publishing.sql](supabase/publishing.sql) in Supabase SQL Editor. This makes the live row and files it references readable with the publishable key. Hidden entries, drafts, unreferenced objects and editor membership remain private.
2. From the computer holding the originals, run `npm run cloud:files` and sign in as an approved editor. This uploads the résumé PDF, numbered preview PNGs and Tetris video. It verifies each file before updating the live manifest. Repeat when replacing these files. Old objects remain in private storage.
3. Run `npm run cloud:verify` for a read-only download and checksum check. Push code to main for production. Other branches can produce Vercel previews using the same published content.
4. Vercel runs `npm run build:cloud` via vercel.json. In the disposable checkout it downloads the published snapshot, verifies referenced assets and writes static copies before Next.js builds. A missing or corrupt asset fails the build so the previous deployment stays available. Visitors never fetch data from Supabase.
5. Check Vercel Deployments after a push. Publishing a snapshot in Supabase alone does not push a Git commit. Use the editor button below for immediate content updates.

## Edit online

Visit /admin on the production domain. The login page is unlisted and excluded from indexing. Sign in with a Supabase account on the editors allowlist. Drafts and storage use the signed-in session and database access policies. Save before reloading since the session is in memory.

In Vercel project settings, create a Git deploy hook for main. Store the URL as PORTFOLIO_DEPLOY_HOOK in Production only and redeploy. Treat it as a secret. Save draft keeps changes private. Publish to Vercel saves a live snapshot and asks the server to queue a rebuild. The server checks editor membership and the live revision before contacting Vercel. Without the hook, Publish snapshot saves the content for the next Git build. The local file editor remains development-only.

## Publish from the local cloud editor

The editor can send a production release to a linked Vercel project. This is an optional way to publish content between Git pushes. Configure SITE_URL, RESEND_API_KEY and RESEND_FROM on Vercel as needed.

Run these commands from the repository root. The first installs the pinned CLI under the ignored .local directory. Authenticate in the browser and choose the intended Vercel account and project when linking. Linking does not deploy.

```powershell
npm run publisher:setup
npm run publisher:login
npm run publisher:link
Get-Content .vercel/project.json
```

Check the project name and copy its projectId into PORTFOLIO_VERCEL_PROJECT_ID in .env.local. Restart the dev server. Leave that setting blank to disable deployment. This setting only belongs on the local editor machine.

Open /admin/cloud and sign in. Save draft never triggers a build. Publish to Vercel asks for confirmation, saves the live snapshot, downloads and verifies the published media under the editor session and adds the tracked artwork. The temporary package excludes editor routes, local APIs, environment files and drafts. It includes the current working copy of your public site code, including uncommitted edits. Review your working tree before publishing.

The editor reports submission separately from the Vercel build result. Follow the build in Vercel Deployments. If submission fails, the cloud snapshot may already be saved. Check Deployments before retrying. A failed build leaves the previous deployment available. Run `node --test scripts/publish.test.mjs` for offline checks.
