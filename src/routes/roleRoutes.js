import express from 'express';
import * as roleController from '../controllers/roleController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Totes les rutes de rols requereixen estar autenticat
router.use(authenticate);

// Inspecció de rols (disponible per usuaris amb permisos de visualització o gestió)
router.get('/', roleController.getAllRoles);
router.get('/:id', roleController.getRoleById);
router.get('/:id/hierarchy', roleController.getHierarchy);
router.get('/:id/permissions', roleController.getInheritedPermissions);

// Només els administradors poden crear rols nous
router.post('/', requirePermission('roles:manage'), roleController.createNewRole);

// Rutes d'actualització i eliminació
router.put('/:id', roleController.updateRole);
router.delete('/:id', roleController.deleteRole);

export default router;