# Security review — 23 October 2026

This is a scoped source-code and browser review, not a penetration test or a guarantee against compromise or downtime. Publishing these changes to novahomeconstruction.ca requires GitHub write access; the connected integration currently rejects writes with HTTP 403.

## Checks and changes

- Scanned 338 historical text blobs, plus the working tree, for recognizable private-key blocks, GitHub tokens, AWS access IDs, OpenAI secrets, Slack tokens and Resend tokens. No matches found. Pattern scanning does not prove the absence of every possible secret.
- Added `.gitignore` rules for local environments, private keys, Wrangler secrets, dependencies and generated output. No secrets are added to frontend code. Public email addresses and any future Turnstile site key are public configuration, not private credentials.
- Added GitHub Pages/Jekyll exclusions for backend source, operational scripts, project-photo metadata and audit records. `python ops/build_public.py` creates an independently allowlisted static bundle with no backend, environment files or audit JSON. These exclusions must be verified on the live Pages deployment after publication.
- Kept CSP protections and strengthened `base-uri` to `none` on ordinary content pages. The 404 page deliberately retains same-origin `base-uri` because its root base URL is necessary for missing-route asset resolution. Browser checks cover CSP enforcement on the content pages. Script execution does not require `unsafe-inline` or `unsafe-eval`; inline CSS remains allowed for the existing layout and scroll animation.
- Self-hosted the six used font faces with their OFL licenses, removing runtime Google Fonts stylesheet/font origins from the content security policy. Compatibility redirects now allow only their exact hashed inline scripts.
- External new-tab links have `noopener noreferrer`. User form fields are validated and displayed as text in read-only textareas, not interpreted as HTML. Mailto subject/body values are encoded and the recipient is fixed.
- The public estimate endpoint is unconfigured. The form prepares copyable details on the page and offers a separate, explicit link to the visitor's email app. It does not claim to send mail, transmit photos, or confirm inbox delivery. Selected photos must be attached manually by the visitor. Browser fields are not saved to localStorage; language preference is the only localStorage value.
- The optional Worker retains exact-origin CORS, Turnstile validation, HMAC-hashed IP rate counters, a six-attempt/hour limit, upload size/signature checks, parameterized D1 statements and deduplication. Added body/media checks, structurally valid request IDs, a CAPTCHA-token length bound, correct 413 responses for oversized streams, and explicit allowed-method responses. Provider tests use mocks; no real email or CAPTCHA validation is claimed.
- The frontend adds no npm dependencies. The existing locally vendored Three.js revision 186 is used by the original procedural 404 animation and was retained. No arbitrary remote model/scene input is loaded by this website. This is not a full third-party dependency advisory audit.
- Checked 66 images for GPS EXIF records; none found. New generated tool/room WebP assets contain no copied camera metadata.
- Added a least-privilege GitHub Actions check workflow with a pinned checkout revision and no persisted checkout credentials. It checks local references, inline handlers, recognized secrets and backend behavior.

## Boundaries and account-level work

The website has no customer login, password store, admin dashboard, payments or active public API. Adding password hashing or authentication to a static marketing website would not protect the GitHub or domain accounts. The optional D1/Resend backend is not deployed or enabled by this update.

GitHub Pages does not accept arbitrary custom response headers from `_headers`. Meta CSP cannot set HSTS, X-Frame-Options, or CSP frame-ancestors. Those response-header and traffic controls require the hosting provider or an authorized edge proxy. No fake header file is included.

GitHub account passkeys/2FA, registrar protection, branch protection, repository secret scanning, backups, provider-level rate/DDoS protection and production mailbox access remain account-level responsibilities. They were not changed or verified here. File-signature checks are not malware scanning or image re-encoding. If any real credential is discovered later, revoke/rotate it; deleting it from Git does not invalidate it.

No stress testing, destructive scanning, real customer submission, inbox-delivery test or account-settings change was performed.

## Latest verification

Repeated the recognized-secret scan of Git history and working files: zero findings across 338 historical text blobs. All 40 HTML files pass local-reference and inline-handler checks. All six optional-backend tests pass, including request limits, rate limits, origin rejection and injection input rejection. The backend remains disabled; these are local mocked checks, not a production penetration test. Homepage paper grain, lighting, printed logos and taped seams are rendered once into a cached sheet; scrolling reuses this cache. Canvas rendering remains event-driven and pauses offscreen. Scene caches now preserve the full 1536px source detail on phones, with bounded display pixel density.

Final browser verification: six viewport layouts, all 22 pages with single-line contact links in English and French, nine paper strips plus the bathroom floor patch, reverse scrolling, sample-content pause control and reduced-motion mode passed. Isolated headless Chromium frame intervals were 23.2ms median desktop and 16.7ms phone under normal emulation; 4x CPU throttling measured 121.8ms desktop and 30.8ms phone. These are software-rendered local measurements, not physical-device guarantees or proof of an across-the-board speed improvement.

## Live-site follow-up and exact review copy

Confirmed all 15 comments are dynamically generated by the original site from review.0–review.14 translation keys. Copied English and French text exactly, retaining the original sample-review notice. Desktop and phone checks passed for both languages and pause controls.

The latest scan covers 344 historical text blobs with no recognizable secret findings. Public bundle audit checks 151 files and all 40 HTML security policies. Hidden files and credential filenames are excluded; all audit JSON is also excluded by GitHub Pages configuration. CI now builds and checks the public bundle. OSV reports no advisory IDs for the verified vendored Three.js revision 186 (npm 0.186.0), which is not a guarantee against unknown vulnerabilities.

Read-only requests to the actual .ca site found /.env and /.git/config return 404, but /backend/worker.js serves source JavaScript. The prepared deployment excludes it. The checked HTTP response security headers are absent and require host/edge configuration. No credentials were printed or found in the recognized-secret scans. These findings do not establish an active compromise. See SECURITY-CHECKLIST.md for every requested checklist item and its scope.
