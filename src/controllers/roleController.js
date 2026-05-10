import Role from '../models/Role.js';
import * as roleService from '../services/roleService.js';

// GET /api/roles
export const getAllRoles = async (req, res, next) => {
  try {
    const roles = await Role.find().populate('parentRole', 'name level');
    res.json(roles);
  } catch (error) {
    next(error);
  }
};

// GET /api/roles/:id
export const getRoleById = async (req, res, next) => {
  try {
    const role = await Role.findById(req.params.id).populate('permissions');
    if (!role) return res.status(404).json({ error: 'Rol no trobat' });
    res.json(role);
  } catch (error) {
    next(error);
  }
};

// POST /api/roles
export const createNewRole = async (req, res, next) => {
  try {
    const role = await roleService.createRole(req.body);
    res.status(201).json(role);
  } catch (error) {
    next(error);
  }
};

// GET /api/roles/:id/hierarchy
export const getHierarchy = async (req, res, next) => {
  try {
    const hierarchy = await roleService.getHierarchyPath(req.params.id);
    res.json(hierarchy);
  } catch (error) {
    next(error);
  }
};

// GET /api/roles/:id/permissions
export const getInheritedPermissions = async (req, res, next) => {
  try {
    const permIds = await roleService.getRoleHierarchyPermissions(req.params.id);
    const mongoose = await import('mongoose');
    const permissions = await mongoose.model('Permission').find({ _id: { $in: permIds } });
    res.json(permissions);
  } catch (error) {
    next(error);
  }
};

// PUT /api/roles/:id
// Funció per actualitzar un rol existent
export const updateRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Busquem el rol i l'actualitzem amb les dades del body
    const updatedRole = await Role.findByIdAndUpdate(id, req.body, {
      new: true, // Retorna el document ja modificat
      runValidators: true // Aplica les validacions del model
    });

    // Si el rol no existeix a la base de dades, retornem un 404
    if (!updatedRole) {
      return res.status(404).json({ error: 'Recurs no trobat' });
    }

    res.json({ success: true, data: updatedRole });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/roles/:id
// Funció per eliminar un rol del sistema
export const deleteRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deletedRole = await Role.findByIdAndDelete(id);

    if (!deletedRole) {
      return res.status(404).json({ error: 'Recurs no trobat' });
    }

    res.json({ success: true, message: 'Rol eliminat correctament' });
  } catch (error) {
    next(error);
  }
};