import { connect } from '../server/database'
import { seed } from '../server/seed'

const db = connect()
seed(db)
console.log('Seeded fictional pilot businesses and stock. Existing listings preserved.')
db.close()
