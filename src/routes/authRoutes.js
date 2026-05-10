import express from 'express';
import * as authController from '../controllers/authController.js';
import { validateRegister } from '../utils/validators.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// Rutes públiques d'autenticació
router.post('/register', validateRegister, authController.register);
router.post('/login', authController.login);
router.post('/refresh', authController.refresh);

router.post('/logout', authenticate, authController.logout);

router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password/:token', authController.resetPassword);

export default router;