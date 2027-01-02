import { connect } from '../server/database'
import { seed, seedActivity } from '../server/seed'

const db = connect()
seed(db)
seedActivity(db)
console.log('Seeded fictional pilot businesses and stock. Existing listings preserved.')
db.close()
