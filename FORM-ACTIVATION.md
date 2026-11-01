# Current enquiry form: stays on the NOVA page

The default form uses FormSubmit's documented JSON AJAX endpoint. It does not submit a native browser form, open a mail app, or redirect to a third-party CAPTCHA or thank-you page. The submit handler prevents navigation, rejects redirects in fetch, and shows known success/error messages inline. Provider activation responses are shown as a delivery-not-ready error rather than a false success. Only an accepted response resets fields. Destination inbox delivery still requires a real mailbox test.

## Current limits — do not claim these are activated

- There is no live on-page CAPTCHA widget yet. FormSubmit's AJAX spam controls and a honeypot are used; this is not a replacement for a verified on-page challenge.
- AJAX file uploads are not documented sufficiently by FormSubmit to promise delivery. The default mode sends text details; the page offers a direct email link for photos. It never silently discards selected uploads. Photo controls are enabled only in the verified backend mode below.
- The previous automated activation attempt was rejected by the provider from this execution environment. No inbox-delivery claim was made. If the inbox has not been activated, complete the provider's activation email and submit a clearly labelled test in your own browser.

## Finish the on-page robot check and photo uploads

1. Create/sign in to your Cloudflare account at https://dash.cloudflare.com/ and create a Turnstile widget. Add the real website hostnames. The site key is public; the secret belongs only in server secrets, never in GitHub, a ZIP, page code or chat.
2. Use the existing backend/README.md to deploy the secure enquiry Worker with its D1 rate-limit store, Turnstile secret and a verified sending service/domain. The original Worker validates tokens server-side, upload signatures, rate limits and allowed origins. It is not activated by the frontend changes alone.
3. Set NOVA_FORM.workerEndpoint to that deployed HTTPS URL and NOVA_FORM.sitekey to the public site key. Add that exact backend origin to connect-src on Contact and Free Estimate. Include the private preview hostname in the backend's allowed origins only if you want to test there. No wildcard origin or private key is needed in the browser.
4. With both configured, estimate.js renders the real Turnstile widget in #captcha, requires a token before submission, sends it to the Worker, and enables the original five-photo controls. Language changes reset the challenge. Every token must be verified by the server; merely displaying a widget is not security.
5. Test invalid/expired tokens, provider failures, upload limits, duplicate clicks and actual email receipt with a non-sensitive photo. The browser should stay on the same page in every case. Existing mocked backend and browser tests do not prove live CAPTCHA verification or inbox delivery.

No paid accounts, billing, domain verification or account settings have been created or changed automatically.

Sources: https://formsubmit.co/ajax-documentation , https://formsubmit.co/documentation , https://developers.cloudflare.com/turnstile/get-started/ , https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
