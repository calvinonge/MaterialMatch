import { connect } from '../server/database'
import { metrics } from '../server/metrics'

const db = connect()
console.log(JSON.stringify(metrics(db), null, 2))
db.close()
