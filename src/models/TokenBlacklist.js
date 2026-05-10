import mongoose from 'mongoose';

// Esquema per emmagatzemar tokens revocats (Logout)
const tokenBlacklistSchema = new mongoose.Schema({
  token: {
    type: String,
    required: true,
    index: true // Indexat per fer cerques ràpides al middleware
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  revokedAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    required: true // Data d'expiració original del token
  }
});

// Crear un índex TTL (Time-To-Live) perquè MongoDB esborri automàticament 
// els documents un cop el token hagi caducat i ja no calgui comprovar-lo
tokenBlacklistSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('TokenBlacklist', tokenBlacklistSchema);