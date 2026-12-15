import express from 'express'
import { database, initializeDatabase } from './db.js'
import { syncOwnerCredential } from './models/accessModel.js'
import { errorHandler } from './middleware/errorHandler.js'
import { apiCatalog } from './routes/apiCatalog.js'
import apiRoutes from './routes/apiRoutes.js'

const app = express()
const port = Number(process.env.PORT) || 3001

app.disable('x-powered-by')
app.use(express.json({ limit: '16kb' }))
app.use('/api', apiRoutes)
app.use(errorHandler)

try {
  await initializeDatabase()
  await syncOwnerCredential(process.env.ADMIN_API_TOKEN)
  if (!process.env.ADMIN_API_TOKEN || process.env.ADMIN_API_TOKEN.length < 32 || process.env.ADMIN_API_TOKEN.startsWith('replace-with-')) {
    console.warn('Owner API disabled: set a long random ADMIN_API_TOKEN in backend/.env.')
  }
  console.log(`MySQL connected: ${process.env.DB_NAME || 'portfolio_db'}`)
  app.listen(port, () => {
    console.log(`Portfolio API listening on http://localhost:${port}`)
    console.log('Available API routes:')
    for (const [method, route] of apiCatalog) {
      console.log(`  ${method.padEnd(6)} http://localhost:${port}${route}`)
    }
    console.log('Admin routes require an owner bearer token.')
  })
} catch (error) {
  console.error('Could not initialize MySQL database:', error.message)
  await database.end()
  process.exitCode = 1
}
