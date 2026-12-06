# CAHD Editorial

## Publish a page or update

1. Open the website’s **Staff workspace** at `/admin` and sign in with your invited Clerk account.
2. Choose **Open content studio**. The first time you open Studio, sign in with your invited Sanity account. The two accounts have separate access controls.
3. Choose a section in **Content library**. Select an existing entry or create a new one. Fill in the English and Arabic titles and introductions, generate the address ending, select a category, and enter the content date.
4. Add a publication-ready PDF, consented photograph, or approved partner logo where applicable. Describe photos in both languages. The media library is for public assets. Keep complaint details, internal case files, signed consent forms, and unapproved reports out of Studio.
5. Use **Review & publish** to clear a reviewed entry. Click **Publish**. The public API exposes only published entries with clearance. To remove an entry, unpublish it or clear the approval switch and publish the change.
6. Choose **Entries awaiting review** to find items that need review. After publishing, check the public English and Arabic versions.

## Set up CAHD-owned services

Use Node 24 and npm. Configure a Sanity project and a **private** dataset. Invite staff to the project with the minimum roles appropriate to their duties. The clearance switch is a content workflow, not a substitute for Sanity roles. Restrict publish permissions to authorized staff when your plan supports granular roles. Add your Studio origin to the project's CORS list with credentials enabled.

Within this directory:

```sh
cp .env.example .env.local
npm ci
npm run typecheck
npm run build
npm run deploy
```

Set the two public `SANITY_STUDIO_*` identifiers in the environment file before building. The deployment command requires an authenticated Sanity publisher and asks for the Studio hostname. Only the project ID and dataset name belong in Studio. Keep signing keys, read tokens and payment secrets in the website host’s secret store.

For the Next.js server set these environment variables:

| Variable | Purpose |
| --- | --- |
| SANITY_PROJECT_ID | Same project as Studio |
| SANITY_DATASET | Same private dataset as Studio |
| SANITY_READ_TOKEN | Server-only viewer token with read access to the editorial dataset |
| SANITY_STUDIO_URL | Deployed Studio HTTPS address |
| NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY | CAHD's Clerk application publishable key |
| CLERK_SECRET_KEY | Clerk server credential |
| CAHD_EDITOR_USER_IDS | Comma-separated Clerk user IDs permitted into the staff workspace |

Use the Clerk hosted sign-in flow or configure a sign-in page in Clerk. Invite staff in Clerk **and** Sanity. Clerk restricts the website workspace. Sanity enforces editing permissions directly, including access through the Studio URL. For offboarding, revoke both memberships and remove the Clerk ID from the host configuration.

The endpoint `GET /api/content?section=news&lang=ar` returns `{configured,items}`. Use `lang=en` or `lang=ar`. Omit `section` for the newest 500 cleared entries across sections. Available section keys are programmes, projects, impact, news, reports, partners, careers, about, safeguarding, gallery and settings. With no CMS credentials the endpoint returns an empty unconfigured response. Transient upstream failures return HTTP 503. Internal verification notes never appear in its output.

## Back up and restore

Schedule dataset exports in CAHD's restricted backup system using an account with the required permissions:

```sh
npx sanity dataset export production cahd-content.tar.gz
```

Include assets. Store the archive privately with encryption, retention and recovery access appropriate to CAHD. Test restoration to a separate dataset with `npx sanity dataset import cahd-content.tar.gz recovery-test` before relying on the backup. Keep website source and deployment settings under separate version and access controls. This repository does not provision a backup schedule.
