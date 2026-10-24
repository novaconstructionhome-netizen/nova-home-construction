# Security checklist status

This is a scoped code, build and read-only live-site review. It is not a complete penetration test or a guarantee against intrusion or downtime. Changes are deployed to the private preview; the actual .ca deployment requires GitHub write access, currently rejected by the integration.

| Requested protection | Result and limitation |
| --- | --- |
| Remove unused packages | No frontend npm dependencies. Retained the used Three.js 404 renderer; no unrelated packages added. |
| Check Git for secrets | Recognized-token/private-key scan covers Git history and working files; latest scan found none. This is a pattern scan. |
| Rate limiting | Optional Worker has six requests/hour with HMAC IP identifiers and Turnstile. It is not enabled; traffic/DDoS controls require hosting access. |
| Check user access | Preview remains owner-private. GitHub, registrar and mailbox account membership was not accessible for audit. |
| Hash passwords properly | No website passwords, customer accounts or password database exist. Account providers manage their own credentials. |
| Hide API keys | No private keys in the published bundle. Optional provider keys belong only in server-side secrets; backend remains unconfigured. |
| Authentication | No login or admin system is exposed by this static website. Private-preview access remains enforced by the platform. |
| Update dependencies | OSV query for vendored three 0.186.0 returned no advisory IDs. No unnecessary version upgrade introduced. This is not proof against unknown vulnerabilities. |
| Sanitize forms | Validated fields, bounded input, encoded mailto values and text-only output; no submission data is interpreted as HTML. |
| XSS protection | CSP disallows eval, inline scripts and objects on ordinary content pages; redirect scripts have exact hashes. Existing inline layout styles are allowed. |
| Debug mode | No development server or debug backend is part of the public bundle. Source maps and audit files are excluded. |
| Full security audit | Source/build review, known-secret scan, dependency advisory query, mocked backend tests and browser checks completed. Full provider/infrastructure testing remains outside accessible scope. |
| Environment variables | Environment files, hidden files and private-key formats are excluded. No production provider secrets were supplied or configured. |
| Exposed files | Verified prepared bundle contains no backend, Git files, audit JSON, source maps or operational scripts. Live .ca: /.env and /.git/config return 404, but /backend/worker.js currently serves JavaScript source. Deployment fix is prepared but not live on .ca. |
| Admin routes | No website admin routes exist. GitHub and hosting administration require their provider access controls. |
| API endpoints | No public estimate API configured. Optional Worker validates request method, type, size, inputs, CAPTCHA and uploads; all six mocked tests pass. |
| CORS | Optional Worker uses exact-origin allowlisting. No wildcard credentialed CORS was added. |
| Security headers | Meta CSP/referrer policy protect supported browser behavior. Live .ca lacks the checked HSTS, HTTP CSP, nosniff, X-Frame-Options and Referrer-Policy response headers. Host/edge configuration is required; meta tags cannot substitute for all of these. |
| Database access | No active database. Optional D1 code uses parameterized SQL and is not deployed. |
| Availability and account protection | Provider DDoS protection, WAF rules, domain lock, passkeys/2FA, branch rules, mailbox security and backup recovery require provider/account access; not verified or changed. |

Reviews were copied exactly from the live website's English/French translation data. The source explicitly labels them as sample reviews. That disclosure is preserved; they are not claimed to be genuine customer endorsements.
