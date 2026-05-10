import { logAction } from '../services/auditService.js';

/**
 * Middleware per registrar automàticament l'auditoria d'una petició HTTP
 * @param {string} action - Nom de l'acció (ex: 'tasks:read')
 * @param {string} resourceType - Tipus de recurs (ex: 'task')
 */
export const auditRequest = (action, resourceType) => {
  return async (req, res, next) => {
    // Marquem el temps d'inici directament a la petició
    req.startTime = Date.now();

    // Interceptem l'esdeveniment 'finish' quan la resposta ja s'ha enviat al client
    res.on('finish', async () => {
      try {
        // Només auditem si tenim un usuari identificat
        const userId = req.user ? req.user.userId : null;
        if (!userId) return;

        // Determinem l'estat segons el codi HTTP de resposta
        const status = res.statusCode >= 200 && res.statusCode < 400 ? 'success' : 'failure';

        // Intentem extreure un ID de recurs de la URL o del cos
        const resource = req.params.id || req.body.id || 'recurs_general';

        // Guardem el payload enviat si és una modificació
        const changes = ['POST', 'PUT', 'PATCH'].includes(req.method) ? { payload: req.body } : {};

        // Cridem al servei per desar el log a MongoDB
        await logAction(userId, action, resource, resourceType, status, changes, req);
      } catch (error) {
        console.error('❌ Error al middleware d\'auditoria:', error);
      }
    });

    next();
  };
};