const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');

// Configure multer storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../public/images'));
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    fileFilter: function (req, file, cb) {
        const filetypes = /jpeg|jpg|png|webp|gif/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Hanya diperbolehkan mengunggah file gambar (jpeg, jpg, png, webp, gif)!'));
        }
    }
});

// POST /produk/upload - Upload gambar produk (Khusus Admin)
router.post('/upload', verifyToken, isAdmin, upload.single('gambar'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Tidak ada file yang diunggah' });
        }
        // Return the static URL for the uploaded image
        const imageUrl = `/images/${req.file.filename}`;
        res.json({ url_gambar: imageUrl });
    } catch (err) {
        console.error('Error uploading image:', err);
        res.status(500).json({ message: 'Gagal mengunggah gambar' });
    }
});

// GET semua produk
router.get('/', (req, res) => {
    const query = `
        SELECT p.*, k.nama as kategori 
        FROM produk p 
        JOIN kategori k ON p.kategori_id = k.id
    `;
    
    db.query(query, (err, results) => {
        if (err) {
            console.error('Gagal mengambil data produk:', err);
            return res.status(500).json({ message: 'Internal Server Error' });
        }
        res.json(results);
    });
});

// GET detail produk berdasarkan ID
router.get('/:id', (req, res) => {
    const query = `
        SELECT p.*, k.nama as kategori 
        FROM produk p 
        JOIN kategori k ON p.kategori_id = k.id 
        WHERE p.id = ?
    `;
    
    db.query(query, [req.params.id], (err, results) => {
        if (err) {
            console.error('Gagal mengambil detail produk:', err);
            return res.status(500).json({ message: 'Internal Server Error' });
        }
        if (results.length === 0) {
            return res.status(404).json({ message: 'Produk tidak ditemukan' });
        }
        res.json(results[0]);
    });
});

// POST /produk - Tambah produk baru (Khusus Admin)
router.post('/', verifyToken, isAdmin, (req, res) => {
    const { kategori_id, nama, deskripsi, harga, stok, url_gambar } = req.body;

    if (!kategori_id || !nama || !harga || stok === undefined) {
        return res.status(400).json({ message: 'Kategori, Nama, Harga, dan Stok wajib diisi' });
    }

    const query = `
        INSERT INTO produk (kategori_id, nama, deskripsi, harga, stok, url_gambar)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(query, [kategori_id, nama, deskripsi || '', harga, stok, url_gambar || ''], (err, result) => {
        if (err) {
            console.error('Gagal menambah produk:', err);
            return res.status(500).json({ message: 'Gagal menambah produk' });
        }
        res.status(201).json({ message: 'Produk berhasil ditambahkan', id: result.insertId });
    });
});

// PUT /produk/:id - Update produk (Khusus Admin)
router.put('/:id', verifyToken, isAdmin, (req, res) => {
    const { id } = req.params;
    const { kategori_id, nama, deskripsi, harga, stok, url_gambar } = req.body;

    if (!kategori_id || !nama || !harga || stok === undefined) {
        return res.status(400).json({ message: 'Kategori, Nama, Harga, dan Stok wajib diisi' });
    }

    const query = `
        UPDATE produk 
        SET kategori_id = ?, nama = ?, deskripsi = ?, harga = ?, stok = ?, url_gambar = ?
        WHERE id = ?
    `;

    db.query(query, [kategori_id, nama, deskripsi || '', harga, stok, url_gambar || '', id], (err, result) => {
        if (err) {
            console.error('Gagal mengupdate produk:', err);
            return res.status(500).json({ message: 'Gagal mengupdate produk' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Produk tidak ditemukan' });
        }
        res.json({ message: 'Produk berhasil diupdate' });
    });
});

// DELETE /produk/:id - Hapus produk (Khusus Admin)
router.delete('/:id', verifyToken, isAdmin, (req, res) => {
    const { id } = req.params;

    const query = 'DELETE FROM produk WHERE id = ?';

    db.query(query, [id], (err, result) => {
        if (err) {
            console.error('Gagal menghapus produk:', err);
            return res.status(500).json({ message: 'Gagal menghapus produk' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Produk tidak ditemukan' });
        }
        res.json({ message: 'Produk berhasil dihapus' });
    });
});

module.exports = router;
