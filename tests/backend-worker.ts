import { connect } from '../server/database'
import { MarketError } from '../server/errors'
import { market } from '../server/market'

// Independent process and SQLite connection. The parent releases both buyers
// together once each has loaded the same listing version.
const [, , directory, user, time] = process.argv
const db = connect(directory)
const clock = () => Number(time)
const listing = market(db, user, ['state'], undefined, clock).listings.find((l) => l.id === 'cover')!
process.once('message', () => {
  try {
    market(
      db,
      user,
      ['pickups'],
      {
        listingId: listing.id,
        quantity: 1,
        version: listing.version,
        price: listing.price,
        window: listing.windows[0],
        requestId: 'last-lot',
      },
      clock
    )
    process.send!(200)
  } catch (error) {
    if (!(error instanceof MarketError)) throw error
    process.send!(error.status)
  } finally {
    db.close()
    process.disconnect!()
  }
})
process.send!('ready')
