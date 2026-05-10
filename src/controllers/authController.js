import * as authService from '../services/authService.js';

// POST /api/auth/register
export const register = async (req, res, next) => {
  try {
    const user = await authService.registerUser(req.body);
    res.status(201).json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error); // Passa l'error al middleware global d'errors
  }
};

// POST /api/auth/login
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email i contrasenya obligatoris' });
    }

    const result = await authService.loginUser(email, password);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/refresh
export const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token obligatori' });
    }

    const result = await authService.refreshTokens(refreshToken);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/logout
export const logout = async (req, res, next) => {
  try {
    // L'access token l'agafem de la capçalera (Bearer token)
    const authHeader = req.headers.authorization;
    const accessToken = authHeader && authHeader.split(' ')[1];
    const { refreshToken } = req.body;
    
    // Assumim que tenim req.user assignat pel middleware d'autenticació (ho farem a la Fase 3)
    const userId = req.user ? req.user.userId : req.body.userId;

    if (!accessToken || !userId) {
      return res.status(400).json({ error: 'Dades insuficients per fer logout' });
    }

    await authService.logoutUser(accessToken, refreshToken, userId);
    res.status(200).json({ success: true, message: 'Sessió tancada correctament' });
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/forgot-password
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'El correu electrònic és obligatori' });
    }

    const result = await authService.forgotPassword(email);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/reset-password/:token
export const resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;

    if (!newPassword) {
      return res.status(400).json({ error: 'La nova contrasenya és obligatòria' });
    }

    const result = await authService.resetPassword(token, newPassword);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};