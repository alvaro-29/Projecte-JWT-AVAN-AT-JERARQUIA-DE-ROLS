import express from 'express';
import * as userController from '../controllers/userController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Autenticació obligatòria
router.use(authenticate);

// Consultes permeses per a administradors o managers (users:view)
router.get('/', requirePermission('users:view'), userController.getUsers);
router.get('/:id', requirePermission('users:view'), userController.getUserById);
router.get('/:id/permissions', requirePermission('users:view'), userController.getUserPermissions);

// Modificacions només per a administradors (users:manage)
router.put('/:id', requirePermission('users:manage'), userController.updateUser);
router.delete('/:id', requirePermission('users:manage'), userController.deleteUser);

export default router;