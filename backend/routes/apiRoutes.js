import { Router } from 'express'
import * as contentController from '../controllers/contentController.js'
import { getHealth } from '../controllers/healthController.js'
import * as authController from '../controllers/authController.js'
import * as menuController from '../controllers/menuController.js'
import * as roleController from '../controllers/roleController.js'
import * as submissionController from '../controllers/submissionController.js'
import * as visitorController from '../controllers/visitorController.js'
import * as userController from '../controllers/userController.js'
import * as securityController from '../controllers/securityController.js'
import { assignVisitorRole } from '../middleware/assignVisitorRole.js'
import { requirePermission } from '../middleware/requirePermission.js'
import { requireUserSession } from '../middleware/requireUserSession.js'
import { limitSignupAttempts } from '../middleware/signupRateLimit.js'
import { limitPublicSubmissions } from '../middleware/submissionRateLimit.js'

const router = Router()

router.get('/health', getHealth)

// Super-admin authentication.
router.post('/auth/setup', authController.setupSuperAdmin)
router.post('/auth/register', limitSignupAttempts, authController.registerVisitor)
router.post('/auth/login', authController.login)
router.post('/auth/google', authController.loginWithGoogle)
router.get('/auth/session', requireUserSession, authController.getSession)
router.post('/auth/password', requireUserSession, authController.changePassword)
router.post('/auth/logout', authController.logout)

// Public visitor access: portfolio reads and inquiry submissions.
router.get('/profile', assignVisitorRole, contentController.getProfile)
router.get('/skills', assignVisitorRole, contentController.getSkills)
router.get('/experience', assignVisitorRole, contentController.getExperience)
router.get('/projects', assignVisitorRole, contentController.getProjects)
router.get('/projects/:id', assignVisitorRole, contentController.getProjectById)
router.get('/services', assignVisitorRole, contentController.getServices)
router.get('/resume', assignVisitorRole, contentController.getResume)
router.get('/menus', menuController.getPublicPrimaryMenus)
router.post('/contact', limitPublicSubmissions, assignVisitorRole, submissionController.createContact)
router.post('/meeting-requests', limitPublicSubmissions, assignVisitorRole, submissionController.createMeetingRequest)
router.post('/visits', assignVisitorRole, visitorController.recordVisitor)
router.get('/visits/count', assignVisitorRole, visitorController.getVisitorCount)

// Owner role: private reads and content management.
router.get('/admin/session', requirePermission('content:manage'), (request, response) => {
  response.json({ role: request.role })
})
router.get('/admin/submissions/:type', requirePermission('submissions:read'), submissionController.getAdminSubmissions)
router.post('/admin/submissions/:type/:id/retry-email', requirePermission('submissions:read'), submissionController.retryAdminSubmissionEmails)
router.get('/admin/content/:type', requirePermission('content:manage'), contentController.getAdminContent)
router.post('/admin/content/:type', requirePermission('content:manage'), contentController.updateAdminContent)

router.get('/admin/menus', requirePermission('menus:manage'), menuController.getMenus)
router.get('/admin/menus/:id', requirePermission('menus:manage'), menuController.getMenuById)
router.post('/admin/menus', requirePermission('menus:manage'), menuController.createMenuRecord)
router.post('/admin/menus/:id/update', requirePermission('menus:manage'), menuController.updateMenuRecord)
router.post('/admin/menus/:id/delete', requirePermission('menus:manage'), menuController.deleteMenuRecord)

router.get('/admin/roles/permissions', requirePermission('roles:manage'), roleController.getAvailablePermissions)
router.get('/admin/roles', requirePermission('roles:manage'), roleController.getRoles)
router.get('/admin/roles/:id', requirePermission('roles:manage'), roleController.getRoleById)
router.post('/admin/roles', requirePermission('roles:manage'), roleController.createRoleRecord)
router.post('/admin/roles/:id/update', requirePermission('roles:manage'), roleController.updateRoleRecord)
router.post('/admin/roles/:id/delete', requirePermission('roles:manage'), roleController.deleteRoleRecord)

router.get('/admin/users/assignable-roles', requirePermission('users:manage'), userController.getAssignableRoles)
router.get('/admin/users', requirePermission('users:manage'), userController.getUsers)
router.post('/admin/users', requirePermission('users:manage'), userController.createUser)

// Project security management: risk register, incident tracking, and audit trail.
router.get('/admin/security/risks', requirePermission('security:manage'), securityController.getRisks)
router.post('/admin/security/risks', requirePermission('security:manage'), securityController.addRisk)
router.post('/admin/security/risks/:id/update', requirePermission('security:manage'), securityController.editRisk)
router.get('/admin/security/incidents', requirePermission('security:manage'), securityController.getIncidents)
router.post('/admin/security/incidents', requirePermission('security:manage'), securityController.addIncident)
router.post('/admin/security/incidents/:id/update', requirePermission('security:manage'), securityController.editIncident)
router.get('/admin/security/audit', requirePermission('security:manage'), securityController.getAuditEvents)

export default router
