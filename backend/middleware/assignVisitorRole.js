export function assignVisitorRole(request, _response, next) {
  request.role = 'visitor'
  request.permissions = ['portfolio:read', 'inquiry:create', 'visitors:count']
  next()
}
