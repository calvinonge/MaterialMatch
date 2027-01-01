import { connect } from '../server/database'

const db = connect()
console.log('Applied migrations', db.prepare('SELECT file FROM migrations ORDER BY file').all())
db.close()
