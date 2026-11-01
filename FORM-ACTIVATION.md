# Activate NOVA's real Send Request form

The updated Contact and Free Estimate pages post project details and optional photos to FormSubmit over HTTPS. They do not open an email app. The email destination is info@novahomeconstruction.ca. FormSubmit handles its CAPTCHA and form processing, then returns the visitor to the website's thank-you page. Only a successful provider return reaches that page; the browser does not claim inbox delivery merely because Send was clicked.

## One-time owner setup

1. Open the updated preview at https://nova-home-construction.abolmirzai1357.chatgpt.site/free-estimate/ . Use your own business details and a message clearly saying “NOVA form activation test—not a customer enquiry.” Click Send Request and complete any provider security check.
2. Check info@novahomeconstruction.ca and its spam folder for FormSubmit's activation email. Confirm the destination using the provider's email. Do not share private mailbox credentials or confirmation links in chat.
3. Submit another clearly labeled test. Confirm the email arrives with the correct name, phone, location, service, message and reply address. If you use photos, test a non-sensitive image too. Success at the provider is not proof of inbox arrival; check the actual mailbox.
4. Upload the combined website update and test the form at https://novahomeconstruction.ca/free-estimate/ after GitHub Pages deploys. Confirm the thank-you page and attachments work from the domain too. Keep phone and email contact available.

## Current verification limits

Automated desktop/phone tests validate required fields, the consent checkbox, allowed photo types and client-side size limits, correct multipart POST fields, duplicate-submit prevention and the return page, using a simulated provider. They do not send a real customer enquiry. The optional old Cloudflare backend tests are not tests of FormSubmit.

The owner authorized a setup request. FormSubmit rejected that automated request from the execution environment with HTTP 403 / error 1010. No activation email or inbox delivery was confirmed. A normal browser setup test is still required; if the provider also rejects that, contact its support or configure a different verified form endpoint. Do not claim delivery is working before the mailbox test succeeds.

## Data handling and controls

The form requires name, email, phone, service, description and consent. Optional: location, preferred date, budget and up to five JPG/PNG/WebP files. Separate documented attachment fields are used. Browser limits are 3 MB per file and 6 MB total; they are usability checks, not a server-security boundary. FormSubmit documents a 10 MB combined upload limit and provider-side spam/security controls. CAPTCHA remains enabled and a server-recognized honeypot is included. No private API key is embedded in the site.

FormSubmit states that submission records may be retained for 30 days and files are not retained in its submission archive. Provider/mailbox processing may occur outside Canada. Updated privacy and cookie provider descriptions are included. Legal policy drafts still need owner/legal review; no new legal approval is claimed. Optional Cloudflare/Resend server source remains excluded from the public bundle and is not used by this form.

Sources: https://formsubmit.co/documentation , https://formsubmit.co/help , https://formsubmit.co/privacy.pdf
