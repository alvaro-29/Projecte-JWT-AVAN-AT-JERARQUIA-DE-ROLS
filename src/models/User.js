import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

// Esquema principal d'usuaris
const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  firstName: {
    type: String,
    required: true
  },
  lastName: {
    type: String,
    required: true
  },
  role: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Role',
    required: true // Cada usuari té un rol assignat
  },
  permissions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Permission' // Llista de permisos delegats temporalment
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: null
  }
}, { timestamps: true });

// Middleware per encriptar la contrasenya abans de desar-la a la BD
userSchema.pre('save', async function() {
  // Si la contrasenya no s'ha modificat, sortim de la funció (equivalent a next)
  if (!this.isModified('password')) return;
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    // En funcions async, no cal cridar a next(), amb el retorn de la funció n'hi ha prou
  } catch (error) {
    // Si hi ha un error, el llancem i Mongoose l'atrapa automàticament
    throw error;
  }
});

// Mètode per comparar contrasenyes durant el login
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model('User', userSchema);