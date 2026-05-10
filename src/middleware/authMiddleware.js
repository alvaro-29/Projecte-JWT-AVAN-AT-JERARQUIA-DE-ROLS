import { verifyAccessToken } from '../services/jwtService.js';
import TokenBlacklist from '../models/TokenBlacklist.js';

/**
 * Middleware per validar l'Access Token en rutes protegides
 */
export const authenticate = async (req, res, next) => {
  try {
    // 1. Extraure el token de la capçalera 'Authorization: Bearer <token>'
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Accés denegat. Token no proporcionat.' });
    }

    const token = authHeader.split(' ')[1];

    // 2. Comprovar si el token està a la llista negra (revocat per logout)
    const isBlacklisted = await TokenBlacklist.findOne({ token });
    if (isBlacklisted) {
      return res.status(401).json({ error: 'Token revocat o expirat. Inicieu sessió.' });
    }

    // 3. Verificar la signatura i caducitat del token
    const decoded = verifyAccessToken(token);

    // 4. Adjuntar les dades de l'usuari a la petició (req.user) per al següent middleware
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: 'Token expired', 
        code: 'TOKEN_EXPIRED' 
      });
    }
    return res.status(401).json({ error: 'Token invàlid' });
  }
};