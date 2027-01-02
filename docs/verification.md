# Verification

## Email sign-in and sample materials · 2 January 2027

Local checks used Node 24, Chromium and isolated SQLite databases. Lint, type checking, 19 tests, 11 browser tests, the production build and the production check without Clerk keys passed. The tests check that anonymous visitors can browse 15 photographed examples per category, sample bookmarks are private, and pickup previews never reserve stock. The existing demo flow still covers a real inventory change in the isolated database.

A separate browser check simulated the Clerk SDK. It exercised password errors, a delayed session, an initially anonymous API response, email code retries, a new sign-up with a required password and a second factor. A pending save ran once. A pending pickup opened for review and made no request. Live Clerk authentication still needs the [deployment checks](clerk.md#verify-with-test-accounts).

## Original demo · 1 January 2027

Run in the existing Linux ParaDev workspace on 1 January 2027 with Node 24 and Chrome. All buyer and supplier changes in the tests used isolated databases. The port 3000 preview was checked separately with 15 active listings and five fictional suppliers.

| Check | Observed result |
| --- | --- |
| Clean npm install | Completed from the lockfile |
| Cloud setup | Applied migrations and seeded twice. The database checksum was unchanged after the second run |
| ESLint and TypeScript | Passed |
| Backend tests | 8 passed, including independent processes competing for the final lot |
| UI source tests | 4 passed for the source register, icon rendering, shared controls and imports |
| Playwright | 10 passed in Chrome, covering buyer, supplier, storefront, guide, failure and accessibility scenarios |
| Production | Build passed. Starting with demo mode requested and Clerk keys absent blocked both the marketplace API and demo identity endpoint with HTTP 503 |
| Live Clerk | Not run. Requires the owner's credentials and dashboard configuration |

## Demonstrated inventory change

A supplier used a 390-pixel viewport to recover from an invalid upload, remove and add a photo, save and restore a draft and publish a mixed plywood lot. A second browser session filtered for two 600 × 400 × 18 mm pieces, saved the listing, reviewed S$24 and requested the whole lot. The buyer could read the private instructions only after approval. The workshop confirmed handover. Both sessions reloaded the same sold record.

| Stage | Physical stock | Held | Available |
| --- | ---: | ---: | ---: |
| Published | 1 | 0 | 1 |
| Pending | 1 | 1 | 0 |
| Accepted | 1 | 1 | 0 |
| Collected | 0 | 0 | 0 |

The suite also covered the narrow boards, three continuous cuts, two of four A3 packs and final A4 bundle. It checked duplicate submission, retry, stale terms, invalid edits, expiry boundaries, cancellation, decline, no-show, paused stock, ownership, public responses and removal of image metadata. Browser tests checked navigation, sharing, scroll restoration, sign-in intent, onboarded sellers, stock editing, paused duplicates, relisting and sign-out.

Automated axe checks found no violations on the tested screens under the selected WCAG A and AA rules. The suite exercised reduced motion, keyboard focus and restoration, loading, empty results, a failed load and retry, a denied edit and a 320-pixel viewport. This covers the tested states in Chromium. Physical devices, other browser engines, live identity challenges and production hosting remain unverified.

## Storefront and guide

The browser suite switched through all four features, followed the guide and category links, changed audience, opened supplier sign-in, checked six wood listings and returned to all fifteen listings. A 320 × 640 check requires the first material photo to be at least 45% visible without scrolling. A separate Chrome review covered header spacing, link destinations and return scrolling. The motion and carousel source records were independently compared with the 21st.dev demos.

## Craft gallery

Compared the desktop implementation beside the supplied 21st.dev reference. The gallery uses the same 1200 px maximum content width, alternating 700 and 220 px cards, 450 px row height and 10 px gutters. The branded heading includes an extra sentence on reuse. Chrome tests exercised the 94, 71.4 and 55.1 second cycles at desktop, tablet and phone widths. Each strip travels 30 px per second in the opposite direction from the other. Tests also covered pausing and resuming, keyboard access to both static strips with reduced motion, twelve accessible images, the stock link and hiding the feature during search. The source check scans the new section JSX.

## Screenshots

[Desktop gallery](screenshots/craft-gallery.png) · [Phone gallery](screenshots/craft-mobile.png)

[Storefront](screenshots/storefront.png) · [Workshop feature](screenshots/workshop-feature.png) · [How it works](screenshots/about.png) · [Mobile guide](screenshots/about-mobile.png) · [All materials](screenshots/all-materials.png)

[Desktop browse](screenshots/browse.png) · [Mobile browse](screenshots/mobile.png) · [Seeded plywood](screenshots/birch.png)

[Supplier editor](screenshots/supplier-editor.png) · [Buyer inspecting a defect](screenshots/buyer-detail.png) · [Pending request](screenshots/buyer-request.png)

[Supplier approval](screenshots/supplier-accepted.png) · [Buyer instructions](screenshots/buyer-accepted.png)

[Supplier after handover](screenshots/supplier-collected.png) · [Buyer after handover](screenshots/buyer-collected.png)
