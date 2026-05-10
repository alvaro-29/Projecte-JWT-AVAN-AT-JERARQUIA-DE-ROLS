import mongoose from 'mongoose';

// Esquema per gestionar la delegació temporal de permisos entre usuaris
const delegatedPermissionSchema = new mongoose.Schema({
  fromUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true // Usuari que atorga el permís (ex: Manager)
  },
  toUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true // Usuari que rep el permís temporal
  },
  permission: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Permission',
    required: true // Permís específic que es delega
  },
  reason: {
    type: String,
    required: true // Motiu de la delegació (ex: Vacances)
  },
  delegatedAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    required: true // Data límit de la delegació
  },
  revokedAt: {
    type: Date,
    default: null // Data en què es revoca manualment abans d'hora
  },
  status: {
    type: String,
    enum: ['active', 'expired', 'revoked'],
    default: 'active'
  }
});

export default mongoose.model('DelegatedPermission', delegatedPermissionSchema);