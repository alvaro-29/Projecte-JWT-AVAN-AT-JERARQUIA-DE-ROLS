import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
// import RedisStore from 'rate-limit-redis';
// import redisClient from '../config/redis.js';

const ROLE_LIMITS = {
  SUPER_ADMIN: 100,
  ADMIN: 100,
  MANAGER: 100,
  USER: 100,
  VIEWER: 50,
  ANONYMOUS: 30
};

export const roleRateLimiter = rateLimit({
  windowMs: 60 * 1000, 
  limit: async (req, res) => {
    if (!req.user) return ROLE_LIMITS.ANONYMOUS;
    const roleName = req.user.role?.name || req.user.role || 'VIEWER';
    return ROLE_LIMITS[roleName.toUpperCase()] || ROLE_LIMITS.VIEWER;
  },
  
  // APLICAT EL CORRECTOR D'IPV6 NATIU
  keyGenerator: (req, res) => {
    if (req.user) {
      return `ratelimit:user:${req.user.userId}`;
    }
    // Utilitza la funció segura de la llibreria per als usuaris anònims
    return ipKeyGenerator(req, res);
  },

  message: { 
    error: 'Massa peticions. Heu superat el límit permès pel vostre rol en un minut.',
    code: 'TOO_MANY_REQUESTS'
  },
  standardHeaders: true, 
  legacyHeaders: true,

  /*
  // Assignem Redis com a motor d'emmagatzematge per sincronitzar instàncies
  store: new RedisStore({
    // Adaptador per enviar les comandes a través d'ioredis
    sendCommand: (...args) => redisClient.call(...args),
  }),
  */
});