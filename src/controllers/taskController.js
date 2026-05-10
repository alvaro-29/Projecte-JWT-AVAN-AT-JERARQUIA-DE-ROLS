import Task from '../models/Task.js';
import { logAction } from '../services/auditService.js';

// POST /api/tasks - Crear Tasca (Prova 7.1)
export const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, assignedTo } = req.body;
    const userId = req.user.userId;

    const newTask = new Task({
      title,
      description,
      status: status || 'pending',
      priority: priority || 'medium',
      assignedTo: assignedTo || null,
      createdBy: userId
    });

    await newTask.save();

    // Registrar explícitament a l'auditoria la creació
    await logAction(
      userId,
      'tasks:create',
      `task:${newTask._id}`,
      'task',
      'success',
      { new: newTask.toObject() },
      req
    );

    res.status(201).json(newTask);
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks?page=1&limit=10 - Llistar Tasques amb Paginació (Prova 7.2)
export const getTasks = async (req, res, next) => {
  try {
    // Valors per defecte per a la paginació
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Cerca de tasques ordenades per data de creació
    const tasks = await Task.find()
      .populate('assignedTo', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Comptar el total de documents per calcular les pàgines
    const total = await Task.countDocuments();

    res.status(200).json({
      data: tasks,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/tasks/:id - Obtenir Tasca per ID (Prova 7.4)
export const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName email');

    if (!task) {
      return res.status(404).json({ error: 'Tasca no trobada' });
    }

    res.status(200).json(task);
  } catch (error) {
    next(error);
  }
};

// PUT /api/tasks/:id - Actualitzar Tasca amb Canvis en Auditoria (Prova 7.3)
export const updateTask = async (req, res, next) => {
  try {
    const taskId = req.params.id;
    const userId = req.user.userId;
    const updates = req.body;

    // 1. Obtenir la tasca original abans d'actualitzar per comparar els valors antics
    const oldTask = await Task.findById(taskId);
    if (!oldTask) {
      return res.status(404).json({ error: 'Tasca no trobada' });
    }

    const oldValues = oldTask.toObject();

    // 2. Actualitzar la tasca a la base de dades
    const updatedTask = await Task.findByIdAndUpdate(taskId, updates, { 
      new: true, 
      runValidators: true 
    });

    // 3. Construir l'objecte de canvis només amb els camps que s'han modificat
    const changes = { old: {}, new: {} };
    Object.keys(updates).forEach((key) => {
      changes.old[key] = oldValues[key];
      changes.new[key] = updatedTask[key];
    });

    // 4. Registrar els canvis exactes (old vs new) a l'auditoria
    await logAction(
      userId,
      'tasks:update',
      `task:${taskId}`,
      'task',
      'success',
      changes,
      req
    );

    res.status(200).json(updatedTask);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/tasks/:id - Esborrar Tasca amb Auditoria (Prova 7.5)
export const deleteTask = async (req, res, next) => {
  try {
    const taskId = req.params.id;
    const userId = req.user.userId;

    const task = await Task.findByIdAndDelete(taskId);
    if (!task) {
      return res.status(404).json({ error: 'Tasca no trobada' });
    }

    // Registrar l'esborrat a l'auditoria desant les dades que s'han perdut
    await logAction(
      userId,
      'tasks:delete',
      `task:${taskId}`,
      'task',
      'success',
      { old: task.toObject() },
      req
    );

    res.status(200).json({ success: true, message: 'Tasca esborrada correctament' });
  } catch (error) {
    next(error);
  }
};