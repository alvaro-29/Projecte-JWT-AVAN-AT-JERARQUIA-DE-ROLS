import AuditLog from '../models/AuditLog.js';

/**
 * Registra una acció detallada al log d'auditoria (versió avançada)
 * @param {string} userId - ID de l'usuari
 * @param {string} action - Nom de l'acció (ex: 'tasks:update')
 * @param {string} resource - Identificador del recurs afectat
 * @param {string} resourceType - Tipus de recurs ('task', 'user', etc.)
 * @param {string} status - 'success' o 'failure'
 * @param {object} changes - Objecte amb els canvis antics i nous { old: {}, new: {} }
 * @param {object} req - Objecte de la petició HTTP (opcional, per treure IP i User-Agent)
 */
export const logAction = async (userId, action, resource, resourceType, status, changes = {}, req = null) => {
  try {
    let ipAddress = '127.0.0.1';
    let userAgent = 'System/Backend';
    let duration = 5;

    // Si passem la petició, extraiem les dades reals del client
    if (req) {
      ipAddress = req.ip || req.connection.remoteAddress;
      userAgent = req.get('user-agent') || 'Unknown';
      // Si hem marcat l'inici de la petició prèviament, calculem la diferència
      if (req.startTime) {
        duration = Date.now() - req.startTime;
      }
    }

    await AuditLog.create({
      userId,
      action,
      resource,
      resourceType,
      status,
      changes,
      ipAddress,
      userAgent,
      timestamp: new Date(),
      duration
    });
  } catch (error) {
    console.error('❌ Error en registrar l\'auditoria:', error);
  }
};