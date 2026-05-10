import express from 'express';
import * as taskController from '../controllers/taskController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/roleMiddleware.js';
import { roleRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Totes les rutes de tasques requereixen estar autenticat amb un token vàlid
router.use(authenticate);

// Rutes de lectura (Llistar i consultar)
router.get('/', roleRateLimiter, taskController.getTasks);
router.get('/:id', requirePermission('tasks:read'), taskController.getTaskById);

// Rutes d'escriptura (Crear, modificar i esborrar)
router.post('/', requirePermission('tasks:create'), taskController.createTask);
router.put('/:id', requirePermission('tasks:update'), taskController.updateTask);
router.delete('/:id', requirePermission('tasks:delete'), taskController.deleteTask);

export default router;