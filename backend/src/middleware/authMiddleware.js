const jwt = require('jsonwebtoken');

const JWT_SECRET = 'toko_rnd_secret_key_2026';

// Middleware untuk memverifikasi token JWT
const verifyToken = (req, res, next) => {
    const token = req.headers['authorization'];

    if (!token) {
        return res.status(403).json({ message: 'Token tidak disediakan!' });
    }

    try {
        const bearerToken = token.split(' ')[1] || token;
        const decoded = jwt.verify(bearerToken, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        console.error('JWT Verification Error:', err.message);
        return res.status(401).json({ message: 'Token tidak valid!' });
    }
};

// Middleware untuk mengecek apakah user adalah ADMIN
const isAdmin = (req, res, next) => {
    if (req.user && req.user.peran === 'ADMIN') {
        next();
    } else {
        res.status(403).json({ message: 'Akses ditolak! Memerlukan hak akses Admin.' });
    }
};

module.exports = {
    verifyToken,
    isAdmin
};
