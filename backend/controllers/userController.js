import { createEmployeeAccount, listAssignableRoles, listUsers } from '../services/userService.js'

export async function getUsers(_request, response) {
  response.json(await listUsers())
}

export async function createUser(request, response) {
  response.status(201).json(await createEmployeeAccount(request.body, request.permissions))
}

export async function getAssignableRoles(request, response) {
  response.json(await listAssignableRoles(request.permissions))
}
