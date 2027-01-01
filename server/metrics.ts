import type { DatabaseSync } from 'node:sqlite'

export function metrics(db: DatabaseSync) {
  return {
    firstRequests: db
      .prepare(
        `
      SELECT l.id AS listing, l.created AS publishedAt, min(p.created) AS firstRequestAt
      FROM listings l LEFT JOIN pickups p ON p.listing=l.id
      GROUP BY l.id ORDER BY l.created DESC
    `
      )
      .all(),
    handovers: db
      .prepare(
        `
      SELECT currency, count(*) AS completedPickups, sum(quantity*price) AS valueMinor
      FROM pickups WHERE status='collected' GROUP BY currency
    `
      )
      .all(),
    repeatSuppliers: db
      .prepare(
        `
      SELECT s.name, count(*) AS completedPickups
      FROM pickups p JOIN listings l ON l.id=p.listing JOIN suppliers s ON s.owner=l.owner
      WHERE p.status='collected' GROUP BY l.owner HAVING count(*) >= 2
    `
      )
      .all(),
  }
}
