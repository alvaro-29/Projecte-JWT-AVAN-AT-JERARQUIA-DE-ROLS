import Permission from '../models/Permission.js';

// GET /api/permissions - Llistar permisos (Prova 4.1)
export const getPermissions = async (req, res, next) => {
  try {
    const permissions = await Permission.find();
    res.json(permissions);
  } catch (error) {
    next(error);
  }
};

// GET /api/permissions/:id - Obtenir permís per ID (Prova 4.2)
export const getPermissionById = async (req, res, next) => {
  try {
    const permission = await Permission.findById(req.params.id);
    if (!permission) return res.status(404).json({ error: 'Permís no trobat' });
    res.json(permission);
  } catch (error) {
    next(error);
  }
};

// POST /api/permissions - Crear permís (Prova 4.3 i Prova error 4.6)
export const createPermission = async (req, res, next) => {
  try {
    const { name, description, category } = req.body;
    
    // Validació per a la Prova 4.6 (Permís duplicat)
    const existing = await Permission.findOne({ name });
    if (existing) {
      return res.status(400).json({ error: 'El permís ja existeix (duplicat)' });
    }

    const newPermission = new Permission({ name, description, category });
    await newPermission.save();
    res.status(201).json(newPermission);
  } catch (error) {
    next(error);
  }
};

// PUT /api/permissions/:id - Actualitzar permís (Prova 4.4)
export const updatePermission = async (req, res, next) => {
  try {
    const updated = await Permission.findByIdAndUpdate(req.params.id, req.body, { 
      new: true, 
      runValidators: true 
    });
    if (!updated) return res.status(404).json({ error: 'Permís no trobat' });
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/permissions/:id - Esborrar permís (Prova 4.5)
export const deletePermission = async (req, res, next) => {
  try {
    const deleted = await Permission.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Permís no trobat' });
    res.json({ success: true, message: 'Permís esborrat correctament' });
  } catch (error) {
    next(error);
  }
};