import express from 'express';
import * as permissionController from '../controllers/permissionController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Totes les rutes requereixen token d'accés vàlid
router.use(authenticate);

// Rutes de consulta
router.get('/', permissionController.getPermissions);
router.get('/:id', permissionController.getPermissionById);

// Rutes de gestió (Només administradors amb permís de gestionar rols/permisos)
router.post('/', requirePermission('roles:manage'), permissionController.createPermission);
router.put('/:id', requirePermission('roles:manage'), permissionController.updatePermission);
router.delete('/:id', requirePermission('roles:manage'), permissionController.deletePermission);

export default router;