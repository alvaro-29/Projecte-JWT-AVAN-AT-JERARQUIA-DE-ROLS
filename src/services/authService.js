import User from '../models/User.js';
import Role from '../models/Role.js';
import TokenBlacklist from '../models/TokenBlacklist.js';
import * as jwtService from './jwtService.js';
import crypto from 'crypto';
import PasswordReset from '../models/PasswordReset.js';
import { sendPasswordResetEmail } from './emailService.js';
import { logAction } from './auditService.js';

/**
 * Registra un nou usuari al sistema
 */
export const registerUser = async (userData) => {
  // Comprovar si l'usuari ja existeix
  const existingUser = await User.findOne({ email: userData.email });
  if (existingUser) {
    const error = new Error('El correu electrònic ja està registrat');
    error.statusCode = 400;
    throw error;
  }

  // Buscar el rol per defecte (ex: USER o VIEWER) si s'envia el nom
  let roleId = userData.role;
  if (typeof roleId === 'string' && !roleId.match(/^[0-9a-fA-F]{24}$/)) {
    const roleObj = await Role.findOne({ name: userData.role.toUpperCase() });
    if (!roleObj) {
      const error = new Error('Rol no trobat');
      error.statusCode = 400;
      throw error;
    }
    roleId = roleObj._id;
  }

  const newUser = new User({
    ...userData,
    role: roleId
  });

  await newUser.save();
  // Retornem l'usuari sense la contrasenya
  const userResponse = newUser.toObject();
  delete userResponse.password;
  return userResponse;
};

/**
 * Autentica un usuari i retorna la parella de tokens
 */
export const loginUser = async (email, password) => {
  const user = await User.findOne({ email }).populate('role');
  if (!user || !user.isActive) {
    const error = new Error('Credencials invàlides o compte inactiu');
    error.statusCode = 401;
    throw error;
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const error = new Error('Credencials invàlides');
    error.statusCode = 401;
    throw error;
  }

  // Actualitzar l'últim accés
  user.lastLogin = new Date();
  await user.save();

  // Generar tokens
  const accessToken = jwtService.generateAccessToken(user._id, user.role);
  const refreshToken = jwtService.generateRefreshToken(user._id);

  return {
    user: {
      _id: user._id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role.name
    },
    accessToken,
    refreshToken,
    expiresIn: 900 // 15 minuts en segons
  };
};

/**
 * Genera un nou Access Token a partir d'un Refresh Token vàlid
 */
export const refreshTokens = async (refreshToken) => {
  // 1. Comprovar si està a la llista negra
  const isBlacklisted = await TokenBlacklist.findOne({ token: refreshToken });
  if (isBlacklisted) {
    const error = new Error('Token revocat. Inicieu sessió de nou.');
    error.statusCode = 401;
    throw error;
  }

  try {
    // 2. Verificar el token
    const decoded = jwtService.verifyRefreshToken(refreshToken);
    
    const user = await User.findById(decoded.userId).populate('role');
    if (!user || !user.isActive) {
      throw new Error('Usuari no trobat o inactiu');
    }

    // 3. Generar NOU Access Token
    const newAccessToken = jwtService.generateAccessToken(user._id, user.role);

    return {
      accessToken: newAccessToken,
      expiresIn: 900
    };
  } catch (err) {
    const error = new Error('Refresh token invàlid o expirat');
    error.statusCode = 401;
    throw error;
  }
};

/**
 * Revoca els tokens actuals afegint-los a la llista negra
 */
export const logoutUser = async (accessToken, refreshToken, userId) => {
  try {
    // Descodificar per obtenir la data d'expiració real i no acumular brossa a la BD
    const decodedAccess = jwtService.verifyAccessToken(accessToken);
    await TokenBlacklist.create({
      token: accessToken,
      userId,
      expiresAt: jwtService.getExpirationDate(decodedAccess.exp)
    });

    if (refreshToken) {
      const decodedRefresh = jwtService.verifyRefreshToken(refreshToken);
      await TokenBlacklist.create({
        token: refreshToken,
        userId,
        expiresAt: jwtService.getExpirationDate(decodedRefresh.exp)
      });
    }
  } catch (error) {
    // Si el token ja ha expirat, no cal fer res perquè ja no és vàlid
    console.log('Avís al logout: Un dels tokens ja havia expirat.');
  }
};

/**
 * Genera un token de recuperació i envia l'email a l'usuari
 */
export const forgotPassword = async (email) => {
  const user = await User.findOne({ email });
  
  // Per motius de seguretat, no revelem si l'usuari existeix o no per evitar atacs d'enumeració
  if (!user || !user.isActive) {
    return { success: true, message: 'Si el correu existeix, s\'ha enviat un enllaç de recuperació.' };
  }

  // 1. Generar un token aleatori segur de 32 bytes en format hexadecimal
  const resetToken = crypto.randomBytes(32).toString('hex');
  
  // 2. Crear un hash del token per guardar-lo a la BD (evita riscos si la BD és compromesa)
  const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

  // 3. Definir l'expiració (15 minuts)
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  // 4. Guardar el registre a la base de dades
  await PasswordReset.create({
    userId: user._id,
    token: hashedToken,
    expiresAt
  });

  // 5. Enviar el correu electrònic amb el token SENSE hashejar (només el sabrà l'usuari)
  await sendPasswordResetEmail(user.email, resetToken);

  // 6. Registrar l'acció a l'auditoria
  await logAction(user._id, 'auth:forgot_password', `user:${user._id}`, 'auth', 'success');

  return { success: true, message: 'Si el correu existeix, s\'ha enviat un enllaç de recuperació.' };
};

/**
 * Valida el token i assigna la nova contrasenya a l'usuari
 */
export const resetPassword = async (resetToken, newPassword) => {
  // 1. Hashejar el token rebut per poder buscar-lo a la base de dades
  const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

  // 2. Buscar un token que coincideixi, que no hagi caducat i que no s'hagi utilitzat prèviament
  const passwordReset = await PasswordReset.findOne({
    token: hashedToken,
    expiresAt: { $gt: new Date() },
    usedAt: null
  });

  if (!passwordReset) {
    const error = new Error('El token és invàlid o ha caducat');
    error.statusCode = 400;
    throw error;
  }

  // 3. Buscar l'usuari associat
  const user = await User.findById(passwordReset.userId);
  if (!user) {
    throw new Error('Usuari no trobat');
  }

  // 4. Actualitzar la contrasenya (el middleware pre-save del model User s'encarregarà d'encriptar-la amb bcrypt)
  user.password = newPassword;
  await user.save();

  // 5. Marcar el token com a utilitzat perquè no es pugui reutilitzar
  passwordReset.usedAt = new Date();
  await passwordReset.save();

  // 6. Registrar el canvi exitós a l'auditoria
  await logAction(user._id, 'auth:reset_password', `user:${user._id}`, 'auth', 'success');

  return { success: true, message: 'La contrasenya s\'ha restablit correctament' };
};