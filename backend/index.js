import express from 'express'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { database, initializeDatabase } from './db.js'
import { syncOwnerCredential } from './models/accessModel.js'
import { errorHandler } from './middleware/errorHandler.js'
import { apiCatalog } from './routes/apiCatalog.js'
import apiRoutes from './routes/apiRoutes.js'

const app = express()
const port = Number(process.env.PORT) || 3001
const frontendDist = fileURLToPath(new URL('../frontend/dist/', import.meta.url))

app.disable('x-powered-by')
app.use(express.json({ limit: '16kb' }))
app.use('/api', apiRoutes)
app.use(express.static(frontendDist, { index: false, maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0 }))
app.use((request, response, next) => {
  if (request.method !== 'GET' || request.path.startsWith('/api/')) return next()
  response.sendFile(join(frontendDist, 'index.html'), (error) => {
    if (error) next(error)
  })
})
app.use(errorHandler)

try {
  await initializeDatabase()
  await syncOwnerCredential(process.env.ADMIN_API_TOKEN)
  if (!process.env.ADMIN_SETUP_TOKEN || process.env.ADMIN_SETUP_TOKEN.length < 32 || process.env.ADMIN_SETUP_TOKEN.startsWith('replace-with-')) {
    console.warn('First administrator setup is disabled: set a long random ADMIN_SETUP_TOKEN in backend/.env before creating the first account.')
  }
  console.log(`MySQL connected: ${process.env.DB_NAME || 'portfolio_db'}`)
  app.listen(port, () => {
    console.log(`Portfolio API listening on http://localhost:${port}`)
    console.log('Available API routes:')
    for (const [method, route] of apiCatalog) {
      console.log(`  ${method.padEnd(6)} http://localhost:${port}${route}`)
    }
    console.log('Admin dashboard sign-in uses administrator credentials and an HTTP-only session cookie.')
  })
} catch (error) {
  console.error('Could not initialize MySQL database:', error.message)
  await database.end()
  process.exitCode = 1
}
