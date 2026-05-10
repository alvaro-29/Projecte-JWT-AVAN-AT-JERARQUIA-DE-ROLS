/**
 * Middleware global per a la gestió centralitzada d'errors
 */
export const errorHandler = (err, req, res, next) => {
  console.error('⚠️ Error capturat:', err.message || err);

  const status = err.statusCode || 500;
  const message = err.message || 'Error intern del servidor';

  // Control específic per a errors de duplicats a MongoDB (Codi 11000)
  if (err.code === 11000) {
    return res.status(400).json({ 
      error: 'El registre ja existeix (duplicat)',
      field: Object.keys(err.keyValue)
    });
  }

  // Control per a errors de validació propis de Mongoose
  if (err.name === 'ValidationError') {
    return res.status(400).json({ 
      error: 'Error de validació a la base de dades',
      details: Object.values(err.errors).map(e => e.message)
    });
  }

  res.status(status).json({
    error: message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};

/**
 * Middleware per gestionar rutes no trobades (404)
 */
export const notFoundHandler = (req, res, next) => {
  res.status(404).json({ error: 'Recurs no trobat' });
};