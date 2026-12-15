import { countVisitor, readVisitorTotals } from '../services/visitorService.js'

export async function recordVisitor(request, response) {
  const result = await countVisitor(request.body?.visitorId, request.get('user-agent') || '')
  response.status(202).json({ accepted: true, counted: !result.ignored })
}

export async function getVisitorCount(_request, response) {
  response.json(await readVisitorTotals())
}
