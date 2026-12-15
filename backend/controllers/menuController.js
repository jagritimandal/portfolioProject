import {
  createMenuItem,
  editMenuItem,
  getMenuItem,
  listMenuItems,
  listPublicPrimaryMenuItems,
  removeMenuItem,
} from '../services/menuService.js'

export async function getMenus(_request, response) {
  response.json(await listMenuItems())
}

export async function getPublicPrimaryMenus(_request, response) {
  response.json(await listPublicPrimaryMenuItems())
}

export async function getMenuById(request, response) {
  response.json(await getMenuItem(request.params.id))
}

export async function createMenuRecord(request, response) {
  response.status(201).json(await createMenuItem(request.body))
}

export async function updateMenuRecord(request, response) {
  response.json(await editMenuItem(request.params.id, request.body))
}

export async function deleteMenuRecord(request, response) {
  await removeMenuItem(request.params.id)
  response.status(204).end()
}
