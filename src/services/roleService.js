import Role from '../models/Role.js';

/**
 * Obté tots els permisos d'un rol de forma recursiva (propis + heretats)
 * @param {string} roleId - ID del rol a consultar
 * @returns {Promise<Array<string>>} Llista d'IDs de permisos únics
 */
export const getRoleHierarchyPermissions = async (roleId) => {
  const role = await Role.findById(roleId).populate('permissions');
  if (!role) return [];

  // Obtenir els permisos directes del rol actual
  let allPermissions = role.permissions.map(p => p._id.toString());

  // Si té un rol pare, busquem recursivament els seus permisos
  if (role.parentRole) {
    const parentPermissions = await getRoleHierarchyPermissions(role.parentRole);
    allPermissions = [...allPermissions, ...parentPermissions];
  }

  // Eliminar duplicats utilitzant Set
  return [...new Set(allPermissions)];
};

/**
 * Crea un rol validant que la jerarquia sigui correcta i no formi cicles
 */
export const createRole = async (roleData) => {
  if (roleData.parentRole) {
    const parent = await Role.findById(roleData.parentRole);
    if (!parent) {
      throw new Error('El rol pare especificat no existeix');
    }
    
    // Validació de nivell: Un rol només pot heretar d'un rol amb nivell superior o igual
    if (roleData.level > parent.level) {
      const error = new Error("Jerarquia invàlida: No es pot heretar d'un rol de nivell inferior");
      error.statusCode = 400;
      throw error;
    }
  }

  const newRole = new Role(roleData);
  return await newRole.save();
};

/**
 * Retorna l'arbre de jerarquia complet cap amunt (els pares)
 */
export const getHierarchyPath = async (roleId) => {
  const role = await Role.findById(roleId).populate('parentRole');
  if (!role) return [];

  let path = [{ id: role._id, name: role.name, level: role.level }];
  
  if (role.parentRole) {
    const parentPath = await getHierarchyPath(role.parentRole._id);
    path = [...path, ...parentPath];
  }

  return path;
};