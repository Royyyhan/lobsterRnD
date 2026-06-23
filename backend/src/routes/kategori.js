const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

// Helper to convert category name to slug
const slugify = (text) => {
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')           // Replace spaces with -
        .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
        .replace(/\-\-+/g, '-');         // Replace multiple - with single -
};

// GET semua kategori
router.get('/', (req, res) => {
    db.query('SELECT * FROM kategori', (err, results) => {
        if (err) {
            console.error('Error fetching categories:', err);
            return res.status(500).json({ message: 'Internal Server Error' });
        }
        res.json(results);
    });
});

// POST /kategori - Tambah kategori baru (Khusus Admin)
router.post('/', verifyToken, isAdmin, (req, res) => {
    const { nama } = req.body;
    if (!nama) {
        return res.status(400).json({ message: 'Nama kategori wajib diisi' });
    }

    const slug = slugify(nama);

    db.query('INSERT INTO kategori (nama, slug) VALUES (?, ?)', [nama, slug], (err, result) => {
        if (err) {
            console.error('Gagal menambah kategori:', err);
            return res.status(500).json({ message: 'Gagal menambah kategori' });
        }
        res.status(201).json({ message: 'Kategori berhasil ditambahkan', id: result.insertId });
    });
});

// PUT /kategori/:id - Edit kategori (Khusus Admin)
router.put('/:id', verifyToken, isAdmin, (req, res) => {
    const { id } = req.params;
    const { nama } = req.body;
    if (!nama) {
        return res.status(400).json({ message: 'Nama kategori wajib diisi' });
    }

    const slug = slugify(nama);

    db.query('UPDATE kategori SET nama = ?, slug = ? WHERE id = ?', [nama, slug, id], (err, result) => {
        if (err) {
            console.error('Gagal mengupdate kategori:', err);
            return res.status(500).json({ message: 'Gagal mengupdate kategori' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Kategori tidak ditemukan' });
        }
        res.json({ message: 'Kategori berhasil diupdate' });
    });
});

// DELETE /kategori/:id - Hapus kategori (Khusus Admin)
router.delete('/:id', verifyToken, isAdmin, (req, res) => {
    const { id } = req.params;

    // Check if category is used in products
    db.query('SELECT COUNT(*) AS count FROM produk WHERE kategori_id = ?', [id], (err, countResult) => {
        if (err) {
            console.error('Gagal memeriksa relasi kategori:', err);
            return res.status(500).json({ message: 'Gagal menghapus kategori' });
        }
        
        if (countResult[0].count > 0) {
            return res.status(400).json({ message: 'Kategori tidak dapat dihapus karena sedang digunakan oleh beberapa produk.' });
        }

        db.query('DELETE FROM kategori WHERE id = ?', [id], (err, result) => {
            if (err) {
                console.error('Gagal menghapus kategori:', err);
                return res.status(500).json({ message: 'Gagal menghapus kategori' });
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'Kategori tidak ditemukan' });
            }
            res.json({ message: 'Kategori berhasil dihapus' });
        });
    });
});

module.exports = router;
