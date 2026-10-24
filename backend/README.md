# Optional estimate backend — not activated

This source is excluded from the public Pages build. The default website uses a prepare-and-open-email flow without private API keys. Only enable this Worker after configuring its private secret bindings, verified mail domain, D1 database and CAPTCHA. The instructions below are retained for that optional future setup.

## Activate estimate emails — required external setup

The form is intentionally disabled until configured. No email delivery has been claimed or tested with real accounts. The public page offers the official phone and email in the meantime.

Use Cloudflare Workers, D1 and Turnstile with Resend. Accounts, DNS verification and service quotas are managed by those providers. Check current quotas/pricing before relying on a free plan.

1. Create/sign in to a Cloudflare account and install Node.js locally. In a terminal inside `backend`, run `npx wrangler login`.
2. Run `npx wrangler d1 create nova-estimate-guard`. Copy the returned database ID into `wrangler.toml`, replacing `REPLACE_WITH_CREATED_DATABASE_ID`.
3. Run `npx wrangler d1 execute nova-estimate-guard --remote --file=schema.sql`.
4. Create a Turnstile widget in Cloudflare. Add `novahomeconstruction.ca`, `www.novahomeconstruction.ca`, and `novaconstructionhome-netizen.github.io` as allowed hostnames. Save the public site key and private secret.
5. Create a Resend account. Add and verify a sending domain such as `requests.novahomeconstruction.ca` using the exact DNS records Resend supplies. You must have DNS access. Create an API key with sending permission. The example sender in `wrangler.toml` must use your verified domain. It is a sender configuration, not an invented customer-facing contact address.
6. Run each command below and enter the requested secret at the prompt. Never place secrets in GitHub, site-config.js or the ZIP:

   ```sh
   npx wrangler secret put RESEND_API_KEY
   npx wrangler secret put TURNSTILE_SECRET
   npx wrangler secret put RATE_SECRET
   ```

   Use a cryptographically random value of at least 32 bytes for RATE_SECRET.
7. Run `npx wrangler deploy`. Copy the returned HTTPS Worker URL.
8. Edit the public `site-config.js`:

   ```js
   window.NOVA_FORM = {
     endpoint: "https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev",
     sitekey: "YOUR_PUBLIC_TURNSTILE_SITE_KEY"
   };
   ```

   Preserve the existing `NOVA_CONTACT` assignment. Upload the edited file to GitHub.
9. Submit a test enquiry in each language, including photos. Confirm it arrives at `info@novahomeconstruction.ca`; check spam, attachments, all field values, and reply-to. Test invalid inputs, failed security verification and a disconnected network. These are activation gates, not tests already completed here.

### Submission behavior and privacy

Required name, email, phone, service and description; optional location/date/budget/photos. Up to five JPEG/PNG/WebP files, 3 MiB each and 6 MiB combined. Browser and server validate separately. The server checks signatures and declared image type, assigns safe filenames, bounds incoming request size, verifies Turnstile hostname/action, restricts origins, applies an atomic six-attempt/hour IP limit and uses a honeypot.

Images are attached to private transactional email, never published to the website or a public image store. Do not submit highly sensitive photographs. Signature checks are not malware scanning or image re-encoding; metadata in submitted originals remains. Provider and mailbox retention policies apply.

D1 stores only HMAC-hashed IP rate counters, request IDs, payload hashes, timestamps and sent flags, not form fields or photos. Records are pruned during subsequent requests after 48 hours (rate counters) and 24 hours (request deduplication). No request-body logging is implemented. Provider idempotency reduces duplicates on retries; field changes generate a new request ID. Success means the email API accepted the request, not proven inbox delivery. Errors retain entered fields. Resend receives customer reply-to and the subject `NEW ESTIMATE REQUEST | NOVA Home Construction | [Customer Name]`.

