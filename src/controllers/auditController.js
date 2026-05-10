import AuditLog from '../models/AuditLog.js';

// GET /api/audit/logs (Amb filtres per query)
export const getLogs = async (req, res, next) => {
  try {
    const { action, userId, limit = 50, page = 1 } = req.query;
    const query = {};

    // Aplicar filtres si venen a la URL
    if (action) query.action = action;
    if (userId) query.userId = userId;

    const logs = await AuditLog.find(query)
      .populate('userId', 'email firstName lastName')
      .sort({ timestamp: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json(logs);
  } catch (error) {
    next(error);
  }
};

// GET /api/audit/stats
export const getStats = async (req, res, next) => {
  try {
    const totalLogs = await AuditLog.countDocuments();
    
    // Comptar quantes vegades s'ha executat cada acció
    const actionStats = await AuditLog.aggregate([
      { $group: { _id: '$action', count: { $sum: 1 } } }
    ]);

    // Comptar èxits vs errors
    const statusStats = await AuditLog.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Calcular el temps mitjà de processament de l'API
    const avgDuration = await AuditLog.aggregate([
      { $group: { _id: null, avgTime: { $avg: '$duration' } } }
    ]);

    res.json({
      totalLogs,
      actions: actionStats,
      status: statusStats,
      averageDurationMs: avgDuration[0]?.avgTime ? Math.round(avgDuration[0].avgTime) : 0
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/audit/stats/user/:userId
export const getUserStats = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const mongoose = await import('mongoose');
    const objectId = new mongoose.Types.ObjectId(userId);

    // Agrupar les accions fetes per un usuari concret
    const userActions = await AuditLog.aggregate([
      { $match: { userId: objectId } },
      { $group: { _id: '$action', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({ userId, actions: userActions });
  } catch (error) {
    next(error);
  }
};

// GET /api/audit/export?format=csv
export const exportLogs = async (req, res, next) => {
  try {
    // Agafem els últims 1000 registres
    const logs = await AuditLog.find()
      .populate('userId', 'email')
      .sort({ timestamp: -1 })
      .limit(1000);
    
    // Construcció manual de la capçalera del CSV
    let csv = 'ID,Email_Usuari,Accio,Recurs,Tipus_Recurs,Estat,IP,Data,Durada_MS\n';

    // Afegir cada fila
    logs.forEach(log => {
      const userEmail = log.userId ? log.userId.email : 'Esborrat/Anonim';
      const dateStr = log.timestamp.toISOString();
      csv += `"${log._id}","${userEmail}","${log.action}","${log.resource}","${log.resourceType}","${log.status}","${log.ipAddress}","${dateStr}",${log.duration}\n`;
    });

    // Configurar les capçaleres de descàrrega d'arxiu
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="audit_logs.csv"');
    res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
};