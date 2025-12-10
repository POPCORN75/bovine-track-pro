const jwt = require('jwt-simple');

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ 
        success: false, 
        message: 'Token manquant' 
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Format de token invalide' 
      });
    }

    const decoded = jwt.decode(token, process.env.JWT_SECRET || 'secret_key');
    req.userId = decoded.id;
    req.userEmail = decoded.email;

    next();
  } catch (error) {
    return res.status(401).json({ 
      success: false, 
      message: 'Token invalide ou expiré' 
    });
  }
};

module.exports = authMiddleware;