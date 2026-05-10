import mongoose from 'mongoose';

// Esquema per definir els rols i la seva jerarquia
const roleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true // Exemple: 'ADMIN', 'MANAGER'
  },
  level: {
    type: Number,
    required: true,
    min: 1,
    max: 5 // 5: SUPER_ADMIN, 1: VIEWER
  },
  parentRole: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Role',
    default: null // Referència al rol del qual hereta permisos
  },
  permissions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Permission' // Permisos propis directes d'aquest rol
  }],
  description: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

export default mongoose.model('Role', roleSchema);