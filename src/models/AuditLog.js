import mongoose from 'mongoose';

// Esquema per a l'auditoria avançada de totes les accions
const auditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    required: true // Exemple: 'tasks:update'
  },
  resource: {
    type: String,
    required: true // Identificador del recurs (ex: ID de la tasca)
  },
  resourceType: {
    type: String,
    required: true // Exemple: 'task', 'user', 'role'
  },
  status: {
    type: String,
    enum: ['success', 'failure'],
    required: true
  },
  changes: {
    type: Object,
    default: {} // Objecte flexible per desar valors antics i nous { old: X, new: Y }
  },
  ipAddress: {
    type: String,
    required: true
  },
  userAgent: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  duration: {
    type: Number,
    required: true // Temps de processament de la petició en ms
  }
});

export default mongoose.model('AuditLog', auditLogSchema);