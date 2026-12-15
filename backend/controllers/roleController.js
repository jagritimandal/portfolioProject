import {
  createRole,
  editRole,
  getRole,
  listPermissions,
  listRoles,
  removeRole,
} from '../services/roleService.js'

export async function getRoles(_request, response) {
  response.json(await listRoles())
}

export async function getRoleById(request, response) {
  response.json(await getRole(request.params.id))
}

export async function getAvailablePermissions(_request, response) {
  response.json(await listPermissions())
}

export async function createRoleRecord(request, response) {
  response.status(201).json(await createRole(request.body))
}

export async function updateRoleRecord(request, response) {
  response.json(await editRole(request.params.id, request.body))
}

export async function deleteRoleRecord(request, response) {
  await removeRole(request.params.id)
  response.status(204).end()
}
