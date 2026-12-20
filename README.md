# CAHD · Website and editorial workspace

English-first Next.js 16 App Router application with embedded Sanity Studio. The public website reads approved, published content with GROQ. Sanity handles staff authentication, editing and publishing. MySQL holds private records separately. This release targets a Node server and replaces the earlier static export and separate Studio deployment.

**Upgrading an earlier installation?** Read [RESTORATION.md](RESTORATION.md) before importing content. It includes the page comparison and existing-dataset migration procedure.

## Updating an existing production site

Keep the current Sanity project and dataset. No seed, restore or content migration is needed. In Studio open Content → News and events and select the existing article. Check the English story and permissions, enable **Cleared for the public website** in Write or Review & publish, then click **Publish**. Check /en/news and the article URL after refreshing. The home page shows three stories, with featured stories first. Leave unverified sample stories in draft. A public dataset can expose published documents through the Sanity API even when hidden on the website.

### Automatic Arabic translation

1. Create a [Weglot](https://dashboard.weglot.com/) JavaScript project for www.infocahd.org with English as the original and Arabic as the destination. Use JavaScript integration with this custom switcher.
2. Add the public project key as `NEXT_PUBLIC_WEGLOT_API_KEY` in Vercel and .env.local. Rebuild after changing it. With no key the public website stays English and the switch is hidden.
3. Test AR on the header, a news article, paginated lists, search, a form and a full reload. Switch back with EN. Old /ar links open the English path and request Arabic. Review terminology and translation quotas in Weglot. Legacy Arabic fields remain stored and hidden.
4. The plugin loads on demand on public pages. Review third-party data processing and disclose it in the privacy notice before launch. Translations and Arabic search use Weglot. Private form values must stay excluded. Studio, downloaded PDFs, external checkout, map tiles and text embedded in images are outside the plugin.

## 1. Run the local demo

Use Node 24 LTS and npm. From the folder containing package.json run the following.

```sh
npm ci
npm run dev
```

Visit [English](http://localhost:3000/en), [Our team](http://localhost:3000/en/team), [News](http://localhost:3000/en/news) or [Staff sign in](http://localhost:3000/en/sign-in). Screenshots are in preview/.

With both public Sanity settings empty, queries run against local sample data. The five illustrative staff profiles and three sample stories are fictional and excluded from seeding. The demo is marked noindex. Studio shows a setup notice until you configure Sanity. Forms report service availability and need their corresponding environment variables. Never use demo mode for a public launch.

## 2. Connect the editorial workspace

1. Back up an existing project and dataset before migration. Test in a fresh private staging dataset first. Keep the existing document type names where migrating older CAHD content.
2. Create .env.local. Set NEXT_PUBLIC_SANITY_PROJECT_ID and NEXT_PUBLIC_SANITY_DATASET. Set CAHD_SITE_URL to the canonical origin without a trailing slash. Use http://localhost:3000 for local work.
3. For a private dataset set SANITY_READ_TOKEN to a server-only viewer token with the minimum required access. The former SANITY_READ_TOKEN name is retained. The two former SANITY_PROJECT_ID and SANITY_DATASET settings now have a NEXT_PUBLIC_ prefix. Never expose a token using that prefix.
4. In the Sanity project settings, allow the exact local and production origins with credentials for embedded Studio. Invite editors by email and grant only the roles needed to create, update, publish and delete. Test the role with a separate account. Those with dataset permissions can access unpublished data. Keep personnel files, reports of harm and private contact details out of the CMS.
5. Review data/content.ts and data/seed.ts with CAHD staff. The seed includes English page text, seven programmes, office information and a reference to the bundled profile PDF. It creates cleared, published content. Verify contact numbers, rights to every file in public/, and publication permission before launch. Make corrections before importing.
6. On a trusted workstation temporarily set SANITY_SEED_TOKEN to a write token and run `npm run seed`. The script skips matching type and slug pairs and uses deterministic IDs with createIfNotExists. Revoke the temporary token and remove it from the environment. Do not reseed after intentional deletions. Staff portraits and demo blog posts are never imported.
7. Restart Next.js after changing public environment settings. Visit /studio or select Sign in in the header. The earlier /admin path redirects to /studio. Authentication uses Sanity’s login flow. No local admin password or Clerk account is required.

## 3. Publish and manage content

Open Overview for counts, recently edited documents and creation shortcuts. Open Content to search, filter or open existing records. Save edits as drafts, check the English text, enable Cleared for the public website under Review & publish and choose Publish. Clearing approval on a draft alone leaves the previous published version visible. Publish the change or unpublish the document. Use the document menu for deletion. Resolve references before deleting linked staff. A draft or deletion can take up to a cache refresh to appear on the site.

| Editing task | Studio collection and public result |
| --- | --- |
| Employee | Our team. Add full display name, professional title, position, department, short and long biographies, approved portrait, English image description, qualification, institution and year for each education entry. Generate a unique slug. Find the profile through About → Our team → profile. |
| News | News and events. Enter headline, summary, slug, category, date, featured flag, tags and either a team author or text byline. Write the article in English using headings, lists, quotations, HTTPS links and inline photos. Legacy plain text remains a fallback. News supports keyword and tag search, pagination, permalinks and related reading. Dates are display metadata. Use Sanity publishing controls for release timing. |
| Home | Website pages → home. Change the headline, introduction, banner and sections. Optional Homepage slides follow the first banner in display order. The homepage shows up to twelve additional slides and three items per featured collection. |
| Other pages | Website pages. Keep the seed slugs stable. Additional one-segment page slugs appear in the footer. Page sections are editable and reorderable. The public route structure, navigation groups, interface translations, brand mark and layout are code-managed. |
| Projects and impact | Enter objectives, activities, beneficiaries and verified results. The website query omits internal evidence. Use a private dataset and avoid sensitive source material. |
| Resources | PDF library, Photo and video gallery, Confirmed partners, Careers and volunteering, Programme areas, Organisation and governance, Accountability and policies. Each record links to its own page. Use approved official URLs and images. |
| Contact | Contact and social channels controls footer contacts and contact links. Set the office coordinates and second phone number on the office record. Edit address panels in Website pages → contact as well. |

Changing a slug changes the public URL. Add a redirect for indexed content. Do not delete a built-in landing document unless you also intend to remove its route and corresponding navigation. Demo data does not fill missing live pages.

## 4. Configure delivery

News and search query published content on every request. Other collections use 60-second revalidation. A signed webhook supports faster refreshes. Configure a POST webhook for published document creates, updates and deletions at /api/webhooks/sanity with the same secret as SANITY_REVALIDATE_SECRET. Exclude drafts and versions. Use a minimal payload including the affected ID. The sitemap refreshes every five minutes.

Run `npm run types` after editing schema or GROQ. Generated schema.json and sanity.types.ts are included. Optional GraphQL consumers can use sanity/consumer.graphql. Sign into the Sanity CLI with the intended project, run `npm run graphql` for a dry run, review the schema diff, and use `npx sanity graphql deploy` only when ready to publish an endpoint. Verify consumer field names against the actual deployed schema. Never ship viewer credentials in a public client. The website runs independently of GraphQL.

## 5. Enable private forms and donations

All forms require CAHD_SITE_URL and Upstash Redis REST credentials. Set CAHD_TRUSTED_IP_HEADER only to a client address header that your trusted ingress overwrites. With no header, requests share a conservative quota. Use HTTPS in production. Configure proxy limits on request size, disable body logging and redact payment and newsletter query parameters in access logs.

- Contact, partnership and newsletter use RESEND_API_KEY and a verified CAHD_MAIL_FROM. Set CAHD_CONTACT_INBOX for enquiries. Newsletter enrollment requires explicit consent and a confirmation link. Test delivery, subscription management and unsubscribe handling with the chosen provider.
- Apply scripts/schema.sql to a dedicated MySQL 8 database. Configure DATABASE_URL with restricted credentials and TLS for remote connections. Use a private network. Protect backups and schedule retention reviews.
- Set CAHD_SAFEGUARDING_INBOX for reference-only notifications. Generate an RSA key pair on a trusted, encrypted offline workstation. Run `openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:3072 -out private.pem` then `openssl pkey -in private.pem -pubout -out public.pem`. Store only the public PEM in COMPLAINT_PUBLIC_KEY, with escaped line breaks. Keep private.pem off the website and out of source control. Securely back up the private key before collecting any reports. The application encrypts each submission using AES-256-GCM with an RSA-OAEP wrapped key.
- An authorized safeguarding officer can export only the requested complaints.envelope JSON object through a restricted database account and pipe it to `node scripts/read-report.mjs /secure/private.pem` on an authorized workstation. Avoid shared terminals and logs. Monitor the restricted queue independently of email. Configure escalation, response time and deletion procedures before enabling this form. CMS editors have no application route to read reports.
- Set STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET. Register /api/webhooks/stripe for checkout.session.completed and checkout.session.async_payment_succeeded. The signed handler records paid CAHD donations once per Stripe checkout ID. Test first with Stripe test credentials, cancellation, repeated webhook delivery and an interrupted return. Use Stripe for refunds and reconciliation.
- For optional GA4 set NEXT_PUBLIC_GA_ID. Disable automatic history page views and enhanced form interactions in GA4. Check the consent flow and sensitive-page exclusions in the deployed browser. Analytics is off by default.

## 6. Verify and deploy

```sh
npm run lint
npm run check
npm test
npm run build
npm start
```

Use one Node-compatible deployment for public pages, route handlers and embedded Studio. Supply public settings during build and private credentials on the server. Verify the correct dataset, canonical origin, role permissions, email delivery and payment webhooks in staging. The initial sitemap build needs access to the configured dataset.

The local test suite checks English content, team details, search and approval filters, safe native submissions, payload limits and encryption. Before launch, create a temporary employee and news post in staging. Publish both, verify the author link and the Arabic toggle, edit, unpublish and delete the post before deleting the employee. Verify the old URL stops returning content after the cache refresh. Repeat with a read-only user to verify access restrictions.

## Implementation map

- app/[lang] contains server-rendered pages, language-aware metadata and public styles.
- components contains interactive navigation, carousel, forms, analytics consent and reusable content views.
- sanity.config.tsx and sanity/ contain Studio, the dashboard, content models and optional consumer queries.
- lib/query.ts and lib/content.ts hold the GROQ projection, cache policy, approved-content filtering and runtime validation.
- app/api contains server form validation, payment sessions and signed webhooks.
- scripts contains database setup, safe seed import and restricted offline decryption.
