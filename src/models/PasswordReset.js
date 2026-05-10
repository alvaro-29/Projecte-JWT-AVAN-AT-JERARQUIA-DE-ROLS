import mongoose from 'mongoose';

// Esquema per gestionar els tokens de recuperació de contrasenya
const passwordResetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  token: {
    type: String,
    required: true,
    unique: true
  },
  expiresAt: {
    type: Date,
    required: true // Solen durar 15 o 30 minuts
  },
  usedAt: {
    type: Date,
    default: null // Marca de temps de quan s'ha utilitzat
  }
});

export default mongoose.model('PasswordReset', passwordResetSchema);