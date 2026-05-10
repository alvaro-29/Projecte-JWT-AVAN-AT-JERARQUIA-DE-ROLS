import express from 'express';
import * as delegationController from '../controllers/delegationController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requirePermission } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Totes les rutes requereixen autenticació
router.use(authenticate);

// Llistar i consultar delegacions
router.get('/', delegationController.getAllDelegations);
router.get('/:id', delegationController.getDelegationById);
router.get('/user/:userId', delegationController.getUserDelegations);

// Només els usuaris amb permís de gestionar usuaris o assignar tasques poden delegar
// Ajusta el permís requerit segons les teves regles de negoci
router.post('/', requirePermission('tasks:assign'), delegationController.createDelegation);
router.delete('/:id', requirePermission('tasks:assign'), delegationController.revoke);

export default router;