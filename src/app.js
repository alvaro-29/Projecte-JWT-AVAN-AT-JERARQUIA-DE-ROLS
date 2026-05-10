import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';

// Importar serveis (Necessari per al cron job)
import * as delegationService from './services/delegationService.js';

// Importar middlewares propis
import { roleRateLimiter } from './middleware/rateLimiter.js';
import { auditRequest } from './middleware/auditMiddleware.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

// Importar TOTES les rutes
import authRoutes from './routes/authRoutes.js';
import roleRoutes from './routes/roleRoutes.js';
import delegationRoutes from './routes/delegationRoutes.js';
import auditRoutes from './routes/auditRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import permissionRoutes from './routes/permissionRoutes.js';
import userRoutes from './routes/userRoutes.js';

dotenv.config();

const app = express();

// ====================================================================
// 1. CRON JOB: Executar la neteja de permisos caducats cada hora
// ====================================================================
setInterval(delegationService.processExpiredDelegations, 3600000);


// ====================================================================
// 2. MIDDLEWARES DE SEGURETAT I CONFIGURACIÓ BÀSICA
// ====================================================================
app.use(helmet());
app.use(cors({
  origin: '*', 
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(roleRateLimiter);
app.use(auditRequest('api:access', 'system'));


// ====================================================================
// 3. CONNEXIÓ A LA BASE DE DADES (MONGODB)
// ====================================================================
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jwt_roles_db')
  .then(() => console.log('📦 Connectat correctament a MongoDB'))
  .catch((err) => console.error('❌ Error en connectar a MongoDB:', err));


// ====================================================================
// 4. REGISTRE DE TOTES LES RUTES (ENDPOINTS)
// ====================================================================
app.use('/api/auth', authRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/delegations', delegationRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/permissions', permissionRoutes);
app.use('/api/users', userRoutes);


// ====================================================================
// 5. GESTIÓ D'ERRORS
// ====================================================================
app.use(notFoundHandler);
app.use(errorHandler);


// ====================================================================
// 6. INICI DEL SERVIDOR
// ====================================================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor funcionant al port ${PORT}`);
  console.log(`🔒 Entorn: ${process.env.NODE_ENV}`);
});

export default app;