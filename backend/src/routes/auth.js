var express = require('express');
var router = express.Router();
var bcrypt = require('bcryptjs');
var jwt = require('jsonwebtoken');
var db = require('../config/db');

const JWT_SECRET = 'toko_rnd_secret_key_2026';

// POST /auth/register
router.post('/register', async function (req, res) {
    try {
        const { nama, email, password } = req.body;

        if (!nama || !email || !password) {
            return res.status(400).json({ message: 'Semua field harus diisi' });
        }

        // Cari di tabel PENGGUNA
        db.query('SELECT * FROM pengguna WHERE email = ?', [email], async (err, results) => {
            if (err) {
                console.error('Database Error (Check email):', err);
                return res.status(500).json({ message: 'Terjadi kesalahan server', error: err.message });
            }

            if (results.length > 0) {
                return res.status(409).json({ message: 'Email sudah terdaftar' });
            }

            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            // Simpan ke tabel PENGGUNA dengan kolom KATA_SANDI
            const query = 'INSERT INTO pengguna (nama, email, kata_sandi, peran) VALUES (?, ?, ?, "CUSTOMER")';
            db.query(query, [nama, email, hashedPassword], (err, result) => {
                if (err) {
                    console.error('Database Error (Insert pengguna):', err);
                    return res.status(500).json({ message: 'Gagal mendaftarkan user', error: err.message });
                }

                res.status(201).json({
                    message: 'Registrasi berhasil',
                    user: { id: result.insertId, nama, email }
                });
            });
        });
    } catch (error) {
        res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
    }
});

// POST /auth/login
router.post('/login', function (req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email dan password harus diisi' });
        }

        // Cari di tabel PENGGUNA
        db.query('SELECT * FROM pengguna WHERE email = ?', [email], async (err, results) => {
            if (err) {
                console.error('Database Error (Login):', err);
                return res.status(500).json({ message: 'Terjadi kesalahan server', error: err.message });
            }

            if (results.length === 0) {
                return res.status(401).json({ message: 'Email atau password salah' });
            }

            const user = results[0];

            // Cek KATA_SANDI
            const isMatch = await bcrypt.compare(password, user.kata_sandi);
            if (!isMatch) {
                return res.status(401).json({ message: 'Email atau password salah' });
            }

            const token = jwt.sign(
                { id: user.id, nama: user.nama, email: user.email, peran: user.peran },
                JWT_SECRET,
                { expiresIn: '24h' }
            );

            res.json({
                message: 'Login berhasil',
                token,
                user: { id: user.id, nama: user.nama, email: user.email, peran: user.peran }
            });
        });
    } catch (error) {
        res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
    }
});

// POST /auth/reset-password - Reset password jika user lupa
router.post('/reset-password', async function (req, res) {
    try {
        const { email, nama, newPassword } = req.body;

        if (!email || !nama || !newPassword) {
            return res.status(400).json({ message: 'Semua field harus diisi' });
        }

        // Cari pengguna berdasarkan email dan nama
        db.query('SELECT * FROM pengguna WHERE email = ? AND nama = ?', [email, nama], async (err, results) => {
            if (err) {
                console.error('Database Error (Reset Password Check):', err);
                return res.status(500).json({ message: 'Terjadi kesalahan server', error: err.message });
            }

            if (results.length === 0) {
                return res.status(404).json({ message: 'Email atau Nama Lengkap tidak cocok' });
            }

            const user = results[0];
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(newPassword, salt);

            // Update password
            db.query('UPDATE pengguna SET kata_sandi = ? WHERE id = ?', [hashedPassword, user.id], (updateErr) => {
                if (updateErr) {
                    console.error('Database Error (Reset Password Update):', updateErr);
                    return res.status(500).json({ message: 'Gagal memperbarui password', error: updateErr.message });
                }

                res.json({ message: 'Password berhasil diubah, silakan login kembali!' });
            });
        });
    } catch (error) {
        res.status(500).json({ message: 'Terjadi kesalahan server', error: error.message });
    }
});

module.exports = router;
