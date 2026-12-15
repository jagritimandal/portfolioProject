import { getContent, getProject, replaceContent } from '../services/contentService.js'

export const getProfile = async (_request, response) => response.json(await getContent('profile'))
export const getSkills = async (_request, response) => response.json(await getContent('skills'))
export const getExperience = async (_request, response) => response.json(await getContent('experience'))
export const getProjects = async (_request, response) => response.json(await getContent('projects'))
export const getServices = async (_request, response) => response.json(await getContent('services'))
export const getResume = async (_request, response) => response.json(await getContent('resume'))

export async function getProjectById(request, response) {
  const project = await getProject(request.params.id)
  if (!project) return response.status(404).json({ error: 'Project not found.' })
  response.json(project)
}

export async function getAdminContent(request, response) {
  response.json(await getContent(request.params.type))
}

export async function updateAdminContent(request, response) {
  const data = await replaceContent(request.params.type, request.body)
  response.json({ role: request.role, data })
}
