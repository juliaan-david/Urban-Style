const jwt = require('jsonwebtoken');
const config = require('../config');

const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
        return res.status(403).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
        return res.status(403).json({ error: 'Invalid token format' });
    }

    jwt.verify(token, config.JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(401).json({ error: 'Unauthorized!' });
        }
        req.user = decoded;
        next();
    });
};

const verifyStaff = (req, res, next) => {
    verifyToken(req, res, () => {
        if (req.user && (req.user.rol === 'admin' || req.user.rol === 'auxiliar')) {
            return next();
        }
        return res.status(403).json({ error: 'Acceso restringido: Se requieren permisos de Administrador o Auxiliar' });
    });
};

const verifyAdmin = (req, res, next) => {
    verifyToken(req, res, () => {
        if (req.user && req.user.rol === 'admin') {
            return next();
        }
        return res.status(403).json({ error: 'Acceso restringido: Se requieren permisos de Administrador' });
    });
};

verifyToken.verifyToken = verifyToken;
verifyToken.verifyStaff = verifyStaff;
verifyToken.verifyAdmin = verifyAdmin;

module.exports = verifyToken;
