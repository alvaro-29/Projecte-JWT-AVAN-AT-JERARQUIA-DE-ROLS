/**
 * Middleware per validar les dades de registre d'un usuari
 */
export const validateRegister = (req, res, next) => {
  const { email, password, firstName, lastName } = req.body;

  // 1. Validar camps obligatoris
  if (!email || !password || !firstName || !lastName) {
    return res.status(400).json({ error: 'Tots els camps són obligatoris' });
  }

  // 2. Validar format del correu electrònic (Prova 9.1 de Postman)
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Format de correu electrònic invàlid' });
  }

  // 3. Validar força de la contrasenya (Prova 9.2 de Postman)
  // Mínim 8 caràcters, una majúscula, una minúscula, un número i un caràcter especial
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
  if (!passwordRegex.test(password)) {
    return res.status(400).json({ 
      error: 'La contrasenya és massa feble. Ha de tenir com a mínim 8 caràcters, incloent majúscules, minúscules, números i un caràcter especial.' 
    });
  }

  next();
};

/**
 * Sanitització i validació bàsica per al login
 */
export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Correu i contrasenya obligatoris' });
  }
  next();
};