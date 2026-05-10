import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Role from './models/Role.js';
import Permission from './models/Permission.js';
import User from './models/User.js';

dotenv.config();

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('🌱 Connectat per a la càrrega completa de dades...');

    // Netejar dades per evitar duplicats
    await User.deleteMany({});
    await Role.deleteMany({});
    await Permission.deleteMany({});

    // 1. Crear Permisos
    const pView = await Permission.create({ name: 'users:view', description: 'Veure usuaris', category: 'users' });
    const pManage = await Permission.create({ name: 'users:manage', description: 'Gestionar usuaris', category: 'users' });
    const pTasks = await Permission.create({ name: 'tasks:read', description: 'Llegir tasques', category: 'tasks' });
    const pAudit = await Permission.create({ name: 'audit:view', description: 'Veure auditoria', category: 'system' });

    // 2. Crear Jerarquia de Rols (de nivell inferior a superior)
    const viewerRole = await Role.create({
      name: 'VIEWER', level: 1, description: 'Només lectura', permissions: [pTasks._id]
    });

    const adminRole = await Role.create({
      name: 'ADMIN',
      level: 4,
      description: 'Administrador del sistema',
      permissions: [pView._id, pManage._id, pTasks._id, pAudit._id]
    });

    // 3. Crear Usuari Administrador
    const adminUser = new User({
      email: 'admin@example.com',
      password: 'AdminPassword123!', // S'encriptarà automàticament pel middleware
      firstName: 'Admin',
      lastName: 'Principal',
      role: adminRole._id,
      isActive: true
    });
    await adminUser.save();

    console.log('--------------------------------------------------');
    console.log('✅ SEED COMPLETAT AMB ÈXIT');
    console.log('📧 Email Admin: admin@example.com');
    console.log('🔑 Password Admin: AdminPassword123!');
    console.log('--------------------------------------------------');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error en el seed:', error);
    process.exit(1);
  }
};

seedDB();