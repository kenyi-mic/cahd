# CAHD website

The public website uses Next.js 16, TypeScript, React and Tailwind CSS. English and Arabic share the same navigation, content sections and actions. The selected language and colour theme persist in the visitor’s browser.

## Run and deploy

Use Node 24. From this directory run `npm ci` and `npm run dev`. For a standard Next.js host run `npm run build` then `npm start`. Deploy the separate editorial Studio using **studio/README.md**. The staff page is at **/admin/**. The Sites build uses `npm run build:site` to package the same Next-rendered pages, browser bundles and API handlers for Workers. On the Worker host set CAHD_CLERK_SIGN_IN_URL to your Clerk hosted sign-in URL.

## Service configuration

Follow **SERVICES.md** for Stripe, form delivery, confidential reporting and subscriber storage. Follow **studio/README.md** for Sanity, Clerk, staff access and backups. The public website reads cleared documents in the current language. Add verified map, WhatsApp and social links in the contact and social channels section. For optional visitor statistics, supply a Google Analytics measurement ID as NEXT_PUBLIC_GA_ID at build time. Analytics starts after opt-in and is excluded on donation, contact and safeguarding pages.

## Editorial sources

The initial English and Arabic programme text is in data/content.ts and the organizational profile is available under public/files. The web contact email follows the supplied website brief. Photos are generated illustrations. Partner logos, testimonials, quantitative results and gallery items require approved records from CAHD. The separate constitution contains personal signatures and is excluded from public downloads.

The requested domain, mailboxes, merchant account and operational credentials need to be provided by CAHD. The registrar and payment provider control domain availability and merchant eligibility.
