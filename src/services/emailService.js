import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Configurar el transportador de correu utilitzant les variables d'entorn
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

/**
 * Envia un correu electrònic amb l'enllaç i el token per restablir la contrasenya
 * @param {string} to - Adreça de correu del destinatari
 * @param {string} resetToken - Token únic de recuperació sense encriptar
 */
/**
 * Versió de simulació per a captures de pantalla ràpides
 */
export const sendPasswordResetEmail = async (to, resetToken) => {
  // En lloc d'enviar-lo, només imprimim el token per la consola del VSCode
  console.log('--------------------------------------------------');
  console.log(`📧 SIMULACIÓ D'EMAIL enviat a: ${to}`);
  console.log(`🔑 TOKEN DE RECUPERACIÓ: ${resetToken}`);
  console.log('--------------------------------------------------');

  // Fem veure que tot ha anat bé
  return true;
};