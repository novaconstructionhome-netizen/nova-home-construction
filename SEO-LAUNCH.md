# NOVA search launch

## Implemented

- Unique Calgary service titles and descriptions, with English/French translations.
- Visible homepage explanation of the business, renovation services and Calgary service area; links to service, service-area and estimate pages.
- JSON-LD business, website, page, breadcrumb and service entities on the 21 canonical pages. No invented street address, certification, price, opening hours, customer rating or reviews. Missing street address may limit Google's LocalBusiness rich-result eligibility; only add a real publishable address when approved.
- Canonical URLs and a 21-URL sitemap validated against the actual content pages.
- Explicit OAI-SearchBot crawl permission alongside general search-crawler permission. Allowing this crawler makes content eligible for consideration in ChatGPT search; it cannot guarantee inclusion, citations or continuous placement. Training crawler permission is separate and was not changed.
- Sample-review disclosure preserved and section marked data-nosnippet so its illustrative comments are not presented in Google snippets. No review or aggregate-rating schema added.
- Social sharing metadata and large image-preview permission.
- Translation file URLs now include a content version, avoiding mixed old/new translation caches after updates.
- Automated checks validate canonical URLs, sitemap coverage, crawler rules, unique titles, schema and CSP hashes. Existing security and deployment-isolation checks remain enabled.

## Publishing status

The private ChatGPT preview is owner-only and is not the public search target. Canonicals and sitemap identify https://novahomeconstruction.ca/ as the public site. The prepared files must be uploaded to the user's GitHub Pages repository before these changes affect that domain. The connected GitHub app previously rejects writes; preparing or publishing a private preview does not update the domain.

## Owner actions needed

1. Search Google Maps for NOVA Home Construction, Calgary. If a matching listing exists, use its ownership/claim flow rather than creating a duplicate. Otherwise create a service-area business at https://business.google.com/ using the real business name, phone, website and service area. Complete Google's verification. Hide a home address from customers if it is not a staffed public business location. Do not invent an address.
2. In https://search.google.com/search-console add the novahomeconstruction.ca domain property. Google supplies a DNS TXT record; verification needs the domain owner's DNS access. Once verified and the update is live, submit https://novahomeconstruction.ca/sitemap.xml and inspect/request indexing for the homepage and key services.
3. Set up or import the verified property in https://www.bing.com/webmasters/ and submit the same sitemap. This supports discovery; it does not guarantee inclusion in ChatGPT search.
4. Use a consistent name, telephone and website on real business profiles. Add genuine project photos and factual project descriptions with permission, plus verified customer reviews. Do not buy reviews or present the website samples as genuine testimonials.
5. Track non-branded Calgary service impressions, clicks and enquiries in Search Console. Expect indexing and ranking changes to take time; there is no fixed deadline or guaranteed top-ten position. No paid ads, account creation, verification claims or search-engine submission have been performed automatically here.

Official guidance: https://developers.google.com/search/docs/fundamentals/seo-starter-guide and https://platform.openai.com/docs/bots
