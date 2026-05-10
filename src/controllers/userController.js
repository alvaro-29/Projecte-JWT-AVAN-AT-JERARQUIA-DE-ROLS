import User from '../models/User.js';
import Permission from '../models/Permission.js';
import { getRoleHierarchyPermissions } from '../services/roleService.js';

// GET /api/users - Llistar usuaris (Prova 2.1)
export const getUsers = async (req, res, next) => {
  try {
    // Retorna els usuaris excloent la contrasenya i poblant el rol
    const users = await User.find().select('-password').populate('role', 'name level');
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// GET /api/users/:id - Obtenir usuari per ID (Prova 2.2)
export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('role', 'name level description')
      .populate('permissions');
      
    if (!user) return res.status(404).json({ error: 'Usuari no trobat' });
    res.json(user);
  } catch (error) {
    next(error);
  }
};

// PUT /api/users/:id - Actualitzar usuari (Prova 2.3)
export const updateUser = async (req, res, next) => {
  try {
    // Evitem que es pugui canviar la contrasenya per aquest endpoint directe
    const { password, ...updateData } = req.body;
    
    const updated = await User.findByIdAndUpdate(req.params.id, updateData, { 
      new: true, 
      runValidators: true 
    }).select('-password');
    
    if (!updated) return res.status(404).json({ error: 'Usuari no trobat' });
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/users/:id - Esborrar usuari (Prova 2.5)
export const deleteUser = async (req, res, next) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Usuari no trobat' });
    res.json({ success: true, message: 'Usuari esborrat correctament' });
  } catch (error) {
    next(error);
  }
};

// GET /api/users/:id/permissions - Obtenir permisos totals (Prova 2.4)
export const getUserPermissions = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).populate('permissions');
    if (!user) return res.status(404).json({ error: 'Usuari no trobat' });

    // 1. Permisos temporals delegats directament a l'usuari
    const delegatedPermissions = user.permissions;

    // 2. Permisos propis + heretats del seu rol (Jerarquia)
    const inheritedPermIds = await getRoleHierarchyPermissions(user.role);
    const inheritedPermissions = await Permission.find({ _id: { $in: inheritedPermIds } });

    res.json({
      inheritedPermissions,
      delegatedPermissions,
      // Unificació total per veure què pot fer exactament aquest usuari
      allPermissions: [...inheritedPermissions, ...delegatedPermissions]
    });
  } catch (error) {
    next(error);
  }
};