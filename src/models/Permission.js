import mongoose from 'mongoose';

// Esquema per definir els permisos granulars del sistema
const permissionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true // Exemple: 'tasks:create'
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true // Exemple: 'tasks', 'users', 'system'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

export default mongoose.model('Permission', permissionSchema);