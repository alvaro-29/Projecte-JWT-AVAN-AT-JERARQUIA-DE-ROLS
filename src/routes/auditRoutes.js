import express from 'express';
import * as auditController from '../controllers/auditController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Totes les rutes d'auditoria requereixen autenticació i permisos d'administrador
router.use(authenticate);
router.use(requirePermission('audit:view'));

// Endpoints sol·licitats a la tasca
router.get('/logs', auditController.getLogs);
router.get('/stats', auditController.getStats);
router.get('/stats/user/:userId', auditController.getUserStats);
router.get('/export', auditController.exportLogs);

export default router;