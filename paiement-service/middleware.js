const jwt = require('jsonwebtoken');

// Qui es-tu ? Token absent, invalide ou expiré : 401
function verifyToken(req, res, next) {
  const header = req.headers['authorization'];
  if (!header?.startsWith('Bearer '))
    return res.status(401).json({ message: 'Token manquant.' });
  try {
    req.user = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Token invalide.' });
  }
}

// As-tu le droit ? Connecté mais pas admin : 403
function isAdmin(req, res, next) {
  if (req.user.role !== 'admin')
    return res.status(403).json({ message: "Réservé à l'admin." });
  next();
}

module.exports = { verifyToken, isAdmin };
