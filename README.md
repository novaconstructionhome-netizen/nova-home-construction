# NOVA Home Construction

Production source for https://novahomeconstruction.ca/, served by GitHub Pages from this repository. Preserve `CNAME` and the clean URL folders such as `contact/index.html` and `services/kitchen-renovations/index.html`.

## Current experience

The homepage has a full-screen, native-scroll construction sequence: bare framing, plumbing/electrical rough-in, enclosed walls, cabinetry, finishes, then cleanup and furnished handover. Room layers are revealed spatially, with no image dissolves. Stage-specific tool groups and work lights occupy different, deterministic floor positions and move out during cleanup. The photographs are generated architectural concepts, clearly labelled, and are separate from the original NOVA project galleries.

Counters below the sequence animate to the owner's supplied 150+ projects, the existing 8+ years of experience, 100% commitment to quality and two project categories. No invented customer reviews are displayed.

Rounded estimate links have a local steel-strand pointer interaction. The hit target stays fixed. Touch/reduced-motion visitors receive stable controls without the pointer effect. Reduced motion also shows the completed kitchen without the long pinned sequence.

English/Canadian French, the existing service content, original project photographs, legal pages, and the procedural 404 experience are preserved. Fonts are now self-hosted in `assets/fonts/`, with their OFL licenses.

## Contact and estimates

- +1 (825) 288-4475
- +1 (825) 288-1421
- info@novahomeconstruction.ca
- Calgary, Alberta, Canada
- Official Instagram and Facebook links are retained in the contact cards and footer.

No private API keys are required for the default form. It validates the visitor's details and consent, prepares a plain-text request on the page, and offers **Open email app** and **Copy project details**. The visitor reviews and sends the email themselves, attaching any photos manually. It does not claim automatic delivery or an inbox receipt. Fields and photos are not uploaded to a server by this default flow.

The optional Worker remains disabled because `NOVA_FORM.endpoint` and `sitekey` are empty. Its source, tests and setup notes live under `backend/`, excluded from the public website. See `backend/README.md` before intentionally enabling it.

## Files and checks

- `atelier.css` / `atelier.js`: homepage room layers, chapter controls and equipment.
- `experience.css` / `experience.js`: shared controls, responsive fixes and pointer interaction.
- `estimate.js`: transparent email-preparation fallback and optional configured-backend path.
- `translations.js` / `i18n.js`: central language state and safe text translations.
- `_config.yml`: GitHub Pages/Jekyll exclusions for backend source, metadata and audit files.
- `ops/build_public.py`: creates an allowlisted static deployment bundle in ignored `public-build/`.
- `SECURITY-REVIEW.md`: scoped findings and hosting/account limitations.

Run:

```sh
python3 ops/check_site.py
python3 ops/security_audit.py
node backend/worker.test.js
python3 ops/build_public.py
```

No dependency installation or app build is required. To preview, run `python3 -m http.server 8000` in the source folder. GitHub Actions runs source/link/history checks and the optional backend tests with read-only repository permissions.

Browser validation is recorded in `device-verification.json`. It uses headless Chromium at representative desktop, tablet, phone and landscape sizes; it is not physical-device or Safari/Firefox certification. Backend provider calls are mocked. Real email delivery, account two-factor settings, registrar access controls and provider-level traffic protection are not claimed as tested.

## Publishing status

The prepared source can be committed to the existing repository without changing its custom domain or Pages source. During this task, the connected GitHub integration returned HTTP 403, “Resource not accessible by integration,” when creating a branch. Actual publication to the .ca domain is blocked until write access is available or the owner commits the prepared package. Do not send private access tokens or credentials in chat.
