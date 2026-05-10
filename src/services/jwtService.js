import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Genera un Access Token amb una durada curta (ex: 15 minuts)
 * @param {string} userId - ID de l'usuari
 * @param {object|string} role - Rol de l'usuari per incloure al payload
 * @returns {string} JWT Access Token
 */
export const generateAccessToken = (userId, role) => {
  const payload = { userId, role };
  return jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES_IN,
  });
};

/**
 * Genera un Refresh Token amb una durada llarga (ex: 7 dies)
 * @param {string} userId - ID de l'usuari
 * @returns {string} JWT Refresh Token
 */
export const generateRefreshToken = (userId) => {
  const payload = { userId, tokenType: 'refresh' };
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN,
  });
};

/**
 * Verifica i descodifica un Access Token
 * @param {string} token - Access token a verificar
 * @returns {object} Payload descodificat
 */
export const verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
};

/**
 * Verifica i descodifica un Refresh Token
 * @param {string} token - Refresh token a verificar
 * @returns {object} Payload descodificat
 */
export const verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
};

/**
 * Calcula la data d'expiració real en un objecte Date a partir dels segons (exp)
 * @param {number} exp - Temps d'expiració en format Unix (segons)
 * @returns {Date} Data d'expiració
 */
export const getExpirationDate = (exp) => {
  return new Date(exp * 1000);
};