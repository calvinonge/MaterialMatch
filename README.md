# MaterialMatch

A Singapore marketplace for surplus wood, fabric and paper. Artists, students and designers can find pieces that fit their projects, reserve a lot and collect it from a local workshop. Suppliers can photograph stock, publish listings and manage pickups from a phone.

[Quick start](#quick-start) · [Try a pickup](#try-a-pickup) · [Screenshots](docs/verification.md#screenshots) · [Clerk setup](docs/clerk.md) · [Test report](docs/verification.md)

![MaterialMatch storefront with Singapore workshop listings, material filters, prices and pickup dates](docs/screenshots/storefront.png)

## Quick start

Use **Node.js 24** and npm in a Bash-compatible shell. The demo includes 15 fictional suppliers, 45 listings and three buyer accounts. **No Clerk keys are required.**

```sh
git clone https://github.com/kennyong-del/MaterialMatch.git
cd MaterialMatch
npm ci
npm run demo
```

Open [the marketplace](http://localhost:3000/). The demo command migrates SQLite, creates any missing sample listings and starts Next.js on port 3000. Run it again to restart without resetting saved items, stock or pickups.

> **Keep the demo on a trusted network.** The development server listens on all interfaces. Anyone who can reach it can select a demo identity. Use only fictional details and sample photos.

| Open locally | What to try |
| --- | --- |
| [How it works](http://localhost:3000/about) | Explore the craft gallery, switch between buyer and supplier guides, then choose a material. |
| [Browse all materials](http://localhost:3000/browse) | Search by material, price, size, pickup area or date. Copy the URL to share your filters. |
| [Birch plywood](http://localhost:3000/material/birch) | Compare the individual panels and inspect the chipped corner in photo 2. |
| [My pickups](http://localhost:3000/pickups) | Track a request as the buyer. |
| [Workspace](http://localhost:3000/sell) | Sign in as a supplier to manage listings, approvals and handovers. |

## Try a pickup

A design student needs **two plywood panels at least 600 × 400 × 18 mm**. Use one regular browser window and one private window. Two ordinary tabs share a sign-in cookie.

1. **Buyer** — In the regular window, [open the matching inventory](http://localhost:3000/browse?category=Wood&length=600&width=400&thickness=18&count=2). Two of the three pieces in the Birch plywood lot fit. The full lot costs **S$24**, including the smaller offcut.
2. **Buyer** — Open the listing, press the heart and choose **Buyer**. Pick a collection window, select **Request pickup**, review the total and choose **Confirm request**.
3. **Supplier** — In the private window, choose **Supplier · Ply & Pin Workshop** and open **Workspace**. The lot shows zero available and one held. Select **Accept**. The buyer can now see private directions in **My pickups**.
4. **Supplier** — Simulate the exchange with **Confirm handover → Record collection**. The buyer sees **Collected**, the workshop sees **Sold**, and the lot leaves available stock. Payment is arranged directly at pickup. MaterialMatch does not process or verify funds.

The two windows refresh on focus and every seven seconds. Reload either window for an immediate update.

### Start with a new listing

In the supplier window, choose **List materials**. Upload the [lot photo](public/stock/birch.webp) and [corner close-up](public/stock/birch-detail.webp). Give the listing a distinctive title, describe the chip and add two size rows.

| Count | Length | Width | Thickness |
| ---: | ---: | ---: | ---: |
| 2 | 620 mm | 420 mm | 18 mm |
| 1 | 300 mm | 250 mm | 18 mm |

Price the entire lot at S$24, choose a future pickup window, preview and publish. Search for that title in the buyer window.

To repeat the demo, duplicate the sold listing or [start with a fresh data directory](docs/backend.md#local-data). Sample pickup windows span the two weeks after first seeding.

## Public examples and local demo

In Clerk mode, the storefront shows real listings first and a labeled collection of 45 samples below them. Visitors can search 15 examples per category, explore the fictional workshops and preview a pickup. Signed-in users can bookmark samples. Examples never create supplier accounts, hold real stock or contribute to sales metrics. Set `MATERIALMATCH_SAMPLES=false` to hide them.

Deploy with Node 24, `npm ci && npm run build` and `npm start`. Configure [Clerk login](docs/clerk.md), and keep `MATERIALMATCH_DATA_DIR` on a persistent disk. The API runs migrations on first access. The public samples ship with the site and need no seed command.

For the full local simulation, `npm run demo` creates an isolated set of reservable demo materials. Use **Buyer · Sample pickup history** to see example saves and pending, accepted and cancelled requests. **Buyer** and **Second buyer** start with empty histories.

## How the marketplace works

- **Fit** — Wood dimensions apply to individual pieces. Rotation is opt-in. Fabric must meet a continuous length. Paper filters cover dimensions, weight and sheet count.
- **Pricing** — A mixed lot sells together. Identical packs sell in whole quantities. Two packs of Ivory A3 cardstock cost S$18. Three separate cotton cuts cost S$36.
- **Reservations** — A request holds stock until the earlier of 24 hours or the pickup start. Acceptance keeps the units reserved. A release returns stock once, and a handover consumes it once.
- **Storage** — Next.js App Router, TypeScript, React and Tailwind power the interface. SQLite and uploaded photos live in `.data/` by default. Device-local drafts are separate for each signed-in account.
- **Authentication** — Buyers and suppliers share an identity. The application checks ownership on the server. Production rejects demo identities and blocks marketplace access without Clerk keys.

See the [data model, storage and pilot metrics](docs/backend.md) for operational details. Run `npm run metrics` to inspect first requests, collected order value and repeat suppliers.

## Verification

Stop the dev server before running the browser suite from the same checkout. Playwright uses a fresh temporary database and port 3001. It looks for Chrome at `/usr/bin/google-chrome` by default. Set `CHROME_PATH` to use another Chrome installation.

```sh
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run build
npm run test:production
```

The production check expects a build without Clerk credentials. It verifies that the marketplace API and demo sign-in are blocked. Live password and email-code authentication still needs an owner's Clerk application and [manual verification](docs/clerk.md).

## Design and credits

[![Small scraps. Big dreams. Gallery of driftwood sculpture, origami and craft photography](docs/screenshots/craft-gallery.png)](docs/screenshots/about.png)

- [Mobbin design decisions](docs/design-decisions.md) and [21st.dev component sources and notices](docs/ui-sources.md)
- [Storefront and craft photography](docs/story-photos.md), [material samples](docs/stock.md) and [generated demo imagery](docs/photos.md)
- [Mobile storefront](docs/screenshots/mobile.png), [supplier editor](docs/screenshots/supplier-editor.png) and [completed pickup](docs/screenshots/buyer-collected.png)
