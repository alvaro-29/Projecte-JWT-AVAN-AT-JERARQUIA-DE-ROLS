import User from '../models/User.js';
import { getRoleHierarchyPermissions } from '../services/roleService.js';

/**
 * Middleware de fàbrica per validar permisos granulars
 * @param {string} requiredPermission - Nom del permís (ex: 'tasks:create')
 */
export const requirePermission = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      const userId = req.user.userId;
      
      // Carregar l'usuari amb el seu rol i els permisos delegats temporalment
      const user = await User.findById(userId)
        .populate({
          path: 'role',
          populate: { path: 'permissions' }
        })
        .populate('permissions'); // Permisos delegats

      if (!user || !user.isActive) {
        return res.status(403).json({ error: 'Compte inactiu o no trobat' });
      }

      // 1. Llista de noms dels permisos delegats directament a l'usuari
      const delegatedPermNames = user.permissions.map(p => p.name);

      // Si el permís ja el té per delegació, permetem l'accés
      if (delegatedPermNames.includes(requiredPermission)) {
        return next();
      }

      // 2. Si no, resolem tota la jerarquia de permisos del seu rol
      const inheritedPermIds = await getRoleHierarchyPermissions(user.role._id);
      
      // Poblar els noms dels permisos heretats per comparar-los
      // (En producció es pot optimitzar catxant això a Redis)
      const mongoose = await import('mongoose');
      const inheritedPerms = await mongoose.model('Permission').find({
        _id: { $in: inheritedPermIds }
      });

      const inheritedPermNames = inheritedPerms.map(p => p.name);

      // Validar si conté el permís requerit
      if (inheritedPermNames.includes(requiredPermission)) {
        return next();
      }

      // Si no el té ni delegat ni heretat, deneguem l'accés
      return res.status(403).json({ error: 'Accés denegat. No teniu els permisos necessaris.' });
    } catch (error) {
      return res.status(500).json({ error: "Error verificant l'autorització" });
    }
  };
};