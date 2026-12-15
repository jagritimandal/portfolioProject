import { HttpError } from '../services/httpError.js'

export function errorHandler(error, _request, response, _next) {
  if (error instanceof HttpError) {
    return response.status(error.status).json({ error: error.message })
  }
  if (error instanceof SyntaxError && 'body' in error) {
    return response.status(400).json({ error: 'Invalid JSON body.' })
  }
  console.error('Unhandled API error:', error.message)
  response.status(500).json({ error: 'Internal server error.' })
}
