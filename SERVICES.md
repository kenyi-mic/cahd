# Donation and correspondence services

Deploy the Next.js application on a server that supports route handlers. All service credentials below belong in the server host’s secret store. Configure a private Stripe account and staff mailboxes controlled by CAHD. The public site uses availability endpoints so visitors can see which services are accepting submissions.

| Variable | Used by | Value |
| --- | --- | --- |
| CAHD_SITE_URL | All forms | Canonical HTTPS origin. For development, use http://localhost:3000. |
| UPSTASH_REDIS_REST_URL | All forms | REST endpoint of a dedicated private Upstash Redis database. |
| UPSTASH_REDIS_REST_TOKEN | All forms | Redis REST token with EVAL, GET, SET, INCR and EXPIRE access. |
| CAHD_TRUSTED_IP_HEADER | Rate limiting | Optional address header that the host overwrites, such as cf-connecting-ip behind Cloudflare. Leave unset when ingress cannot guarantee this. The site then uses a shared quota per form. |
| STRIPE_SECRET_KEY | Donations | Stripe secret key. Start in test mode. |
| RESEND_API_KEY | Contact, feedback, newsletter | Resend token permitting email delivery and, for newsletter signups, contact creation. |
| CAHD_MAIL_FROM | Contact, feedback, newsletter | Address on a verified sending domain. |
| CAHD_CONTACT_INBOX | Contact | Monitored general enquiries mailbox. |
| CAHD_SAFEGUARDING_INBOX | Feedback and complaints | Restricted mailbox managed by personnel authorized to handle sensitive reports. |

## Donations

The Donate page accepts a one-time donation in USD from $1 through $10,000. The server validates the amount, rate-limits requests and creates a Stripe Checkout Session. Stripe collects the donor’s card details on its own page. The return page retrieves payment status from Stripe before displaying a confirmation. Stripe Dashboard is the system of record for payments and refunds. Enable successful-payment receipts in the Stripe account if desired. This implementation does not issue tax receipts or perform fulfilment.

CAHD should confirm the account holder’s country eligibility and complete Stripe onboarding before using a live key. See [Stripe global availability](https://stripe.com/global).

## Staff workflow

Contact messages go to the general enquiries mailbox as plain text. Replies use the visitor’s email address. Safeguarding submissions go only to the configured safeguarding mailbox and support anonymous reporting. Restrict mailbox and email provider log access, and set a retention period according to CAHD policy. Staff should verify both delivery destinations with non-sensitive test submissions.

A newsletter request sends a confirmation email. The visitor opens the link and presses the confirmation button to create a contact in Resend. Confirmation links expire after 24 hours. Staff can manage the contacts and newsletter broadcasts in Resend. Use a CAHD-dedicated Resend account and its unsubscribe handling when sending broadcasts.

Set the verified custom origin before testing. A service outage produces an error response. Unavailable providers do not produce success or payment confirmation messages. Forms can also be embedded in a static frontend by reverse-proxying the same-origin /api/donate and /api/submit paths to the deployed Next.js service. The return page must be reachable at /donate/.

## Acceptance checks

1. With test-mode Stripe credentials, choose $25, complete a test checkout, then verify the amount and currency in Stripe Dashboard. Test cancellation and an invalid amount.
2. Confirm a test enquiry reaches the general mailbox and a test anonymous report reaches only the safeguarding mailbox.
3. Request a newsletter registration and confirm it through the emailed link. Verify the contact in Resend.
4. Test both languages, check rate-limited retries, and remove a test credential to confirm the unavailable state.
