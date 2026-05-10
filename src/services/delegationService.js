import DelegatedPermission from '../models/DelegatedPermission.js';
import User from '../models/User.js';
import Permission from '../models/Permission.js';
import { logAction } from './auditService.js';

/**
 * Crea una nova delegació de permís temporal
 */
export const delegatePermission = async (fromUserId, toUserId, permissionName, reason, daysValid) => {
  if (daysValid <= 0) {
    const error = new Error('Els dies de validesa han de ser superiors a 0');
    error.statusCode = 400;
    throw error;
  }

  // 1. Cercar el permís sol·licitat
  const permission = await Permission.findOne({ name: permissionName });
  if (!permission) {
    const error = new Error('El permís especificat no existeix');
    error.statusCode = 404;
    throw error;
  }

  // 2. Verificar que l'usuari receptor existeix
  const toUser = await User.findById(toUserId);
  if (!toUser) {
    const error = new Error('L\'usuari receptor no existeix');
    error.statusCode = 404;
    throw error;
  }

  // 3. Calcular caducitat
  const expiresAt = new Date(Date.now() + daysValid * 24 * 60 * 60 * 1000);

  // 4. Crear el registre de delegació
  const delegation = new DelegatedPermission({
    fromUserId,
    toUserId,
    permission: permission._id,
    reason,
    expiresAt,
    status: 'active'
  });

  await delegation.save();

  // 5. Afegir el permís directament a l'array de l'usuari receptor per accés ràpid
  if (!toUser.permissions.includes(permission._id)) {
    toUser.permissions.push(permission._id);
    await toUser.save();
  }

  // 6. Registrar a l'auditoria
  await logAction(
    fromUserId,
    'permission:delegate',
    `delegation:${delegation._id}`,
    'delegation',
    'success',
    { new: { toUserId, permissionName, daysValid } }
  );

  return delegation;
};

/**
 * Revoca manualment una delegació activa abans d'hora
 */
export const revokeDelegation = async (delegationId, requestedByUserId) => {
  const delegation = await DelegatedPermission.findById(delegationId);
  if (!delegation || delegation.status !== 'active') {
    throw new Error('Delegació no trobada o ja inactiva');
  }

  delegation.status = 'revoked';
  delegation.revokedAt = new Date();
  await delegation.save();

  // Retirar el permís de l'usuari
  await User.findByIdAndUpdate(delegation.toUserId, {
    $pull: { permissions: delegation.permission }
  });

  await logAction(
    requestedByUserId,
    'permission:revoke',
    `delegation:${delegationId}`,
    'delegation',
    'success',
    { old: { status: 'active' }, new: { status: 'revoked' } }
  );

  return delegation;
};

/**
 * CRON JOB PROCESS: Revisa i desactiva les delegacions que han caducat
 * Es pot cridar amb node-cron o setInterval des de app.js
 */
export const processExpiredDelegations = async () => {
  try {
    const now = new Date();
    // Trobar totes les delegacions actives que ja han passat la data límit
    const expiredDelegations = await DelegatedPermission.find({
      status: 'active',
      expiresAt: { $lte: now }
    });

    for (const delegation of expiredDelegations) {
      delegation.status = 'expired';
      await delegation.save();

      // Eliminar el permís caducat de l'usuari receptor
      await User.findByIdAndUpdate(delegation.toUserId, {
        $pull: { permissions: delegation.permission }
      });

      await logAction(
        delegation.fromUserId,
        'permission:expired',
        `delegation:${delegation._id}`,
        'delegation',
        'success',
        { note: 'Expirat automàticament pel sistema' }
      );
    }
    
    if (expiredDelegations.length > 0) {
      console.log(`S'han netejat ${expiredDelegations.length} delegacions expirades.`);
    }
  } catch (error) {
    console.error('Error en processar delegacions expirades:', error);
  }
};