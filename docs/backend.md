# Marketplace data and operations

## Local data

Run `npm run db:migrate` and `npm run db:seed` from the repository root. The first applies SQL files in filename order and records them in `migrations`. The second creates missing fictional records. Repeating the commands preserves edits, saves, completed pickups and stock levels. The seed script refuses production mode. Development sign-in supplies three buyer identities and fifteen workshop identities. Buyer saves and reservations use those subjects directly. No password or email is seeded.

Use Node 24 with a persistent, writable local directory. `MATERIALMATCH_DATA_DIR` defaults to `.data`. It contains `market.sqlite`, SQLite's journal files, the development cookie signing key when demo sign-in is used, and a `photos` directory. Keep it out of version control and outside the static website. Run only one environment against each directory. Keep production and demo storage separate.

For an independent fresh pilot with new dates, stop the dev server and use an unused directory in one shell.

```sh
export MATERIALMATCH_DATA_DIR="$(mktemp -d)"
npm run db:migrate
npm run db:seed
npm run dev
```

New seed windows use the market timezone and start over the following two weeks. Set the city, currency and timezone in `lib/market.ts` before seeding. Prices assume a two-decimal currency. Changing currency requires repricing the stock. Length, width and thickness are in millimetres, paper weight in gsm and timestamps in UTC. The browser displays pickup times in the configured market timezone.

## Public samples

Clerk mode includes a separate catalog of examples from `server/catalog.ts`. Each example has a `sample-` ID and a `sample: true` marker. The four illustrative collection times roll forward at Singapore midnight. An example’s price and stock are for preview only. The API rejects requests to reserve examples, and they have no matching supplier, inventory or order rows. Bookmarks use the per-buyer `sample_saves` table. Setting `MATERIALMATCH_SAMPLES=false` hides samples and their bookmarks without deleting any data.

In local demo mode, the same catalog is copied into a development database with ordinary stock IDs and simulated workshop owners. The seed command also prepares a third demo buyer with four saves and three examples of pickup states. Demo mode and its sign-in endpoint remain unavailable in production.

## Ownership, availability and handover

`app/api/[...market]/route.ts` uses the server identity on every request. `GET /api/state` returns public listing data plus only the caller's profile, saved IDs, buying history and selling queue. The seller receives a short pickup reference in place of a Clerk buyer ID. Private instructions appear for the supplier and for the buyer while their pickup is accepted. Account and owner fields in mutation bodies grant no permissions.

Each request reads the server clock inside a SQLite write transaction. An expiry sweep runs before reading stock or acting on holds. There is no timer process to keep running. Idle expired rows are reconciled on the next marketplace operation. The inventory view subtracts quantities in pending and accepted requests from physical stock. Released requests stop counting in that view. Releasing a request never changes publication settings or windows.

| Event | Guard | Inventory effect |
| --- | --- | --- |
| Request | Other buyer, published stock, current version and price, available quantity, future listed window | Hold units until the earlier of the window start and 24 hours from submission |
| Accept | Supplier with a live pending request | Retain hold until a terminal action |
| Decline or expire | Supplier declines a live pending request, or its deadline passes | Release hold |
| Cancel | Buyer, pending or accepted, before window start | Release hold |
| Record no-show | Supplier, accepted, at or after window end | Release hold |
| Confirm handover | Supplier, accepted, goods have changed hands | End hold and decrement physical stock together |

A unique buyer and request key makes exact submission retries safe. Reusing that key with different terms fails. A status transition to its existing state has no further effect. Pickup rows snapshot material details, sale unit, quantity, price, currency, location, private instructions and window. A stock edit cannot remove a reserved window, change reserved dimensions or unit, or reduce stock below holds. Collection increments the listing version so older edits cannot restore sold units.

## Photo storage and hosting

The server checks file size, decoded format and pixel count, rotates and re-encodes the photo as WebP without metadata, then writes it under a random name. JPEG, PNG and WebP inputs are limited to 8 MiB and 40 megapixels. A draft photo requires the uploader's identity. Only a listing owner can publish their own uploads. An image in a public listing can be viewed publicly. A buyer can also read the images preserved in their pickup snapshot. Removing an image from a draft or listing does not delete historical files. Take care to keep private details out of visible text and pixels.

For a single hosted Node instance, mount durable local storage at the data directory, deploy the SQL migrations alongside the server, and back up the database and photo directory together. A deployment with ephemeral disks will lose files. Before scaling to multiple instances, move relational state to a shared database with transactional row locks on each affected listing. Replace the disk reads and writes in `server/photos.ts` with a private object store, retaining the generated object names, metadata stripping and authenticated read checks. Copy existing objects with their identifiers intact. Add upload quotas, retention rules and a cleanup job for abandoned draft uploads before inviting public traffic.

## Pilot metrics

Run `npm run metrics` using the same data directory. It prints JSON from the reservation history without exposing addresses or buyer identities.

- `firstRequests` includes every listing, its publication time and earliest submission. A null first request means no one has requested that listing yet. Declined, cancelled and expired requests still show expressed interest.
- `handovers` groups completed pickups by currency. Divide `valueMinor` by 100 for Singapore dollars. It reports the agreed value of collected orders. The platform cannot verify money changing hands.
- `repeatSuppliers` lists businesses with two or more completed pickups. Multiple submissions for one reservation count once.

## Possible future business models

No fees, billing or promoted ranking are active. Any later commission could create a supplier ledger entry keyed by the collected pickup ID, using the agreed value and the supplier's then-applicable contract. With offline payment, the platform would invoice the supplier separately and reconcile the invoice with transfers or a billing service. Premium placement could use time-limited promotion records in browse results, clearly marked as sponsored and subject to the same fit and availability filters. Recurring subscriptions could attach billing entitlements to the supplier account, with renewal and cancellation kept separate from buying and existing pickups.
