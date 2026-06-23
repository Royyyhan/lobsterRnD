const express = require('express');
const router = express.Router();
const db = require('../config/db');

// POST: Tambah ke keranjang
router.post('/tambah', (req, res) => {
    const { pengguna_id, produk_id, jumlah } = req.body;
    
    if (!pengguna_id || !produk_id) {
        return res.status(400).json({ message: 'Data tidak lengkap' });
    }

    // Cek apakah produk sudah ada di keranjang user tersebut
    const checkQuery = 'SELECT * FROM item_keranjang WHERE pengguna_id = ? AND produk_id = ?';
    db.query(checkQuery, [pengguna_id, produk_id], (err, results) => {
        if (err) return res.status(500).json({ message: 'Database error' });

        if (results.length > 0) {
            // Jika sudah ada, update jumlahnya saja
            const updateQuery = 'UPDATE item_keranjang SET jumlah = jumlah + ? WHERE pengguna_id = ? AND produk_id = ?';
            db.query(updateQuery, [jumlah || 1, pengguna_id, produk_id], (err) => {
                if (err) return res.status(500).json({ message: 'Gagal update keranjang' });
                res.json({ message: 'Jumlah produk diperbarui di keranjang' });
            });
        } else {
            // Jika belum ada, insert baru
            const insertQuery = 'INSERT INTO item_keranjang (pengguna_id, produk_id, jumlah) VALUES (?, ?, ?)';
            db.query(insertQuery, [pengguna_id, produk_id, jumlah || 1], (err) => {
                if (err) return res.status(500).json({ message: 'Gagal menambah ke keranjang', error: err.sqlMessage });
                res.json({ message: 'Produk berhasil ditambah ke keranjang' });
            });
        }
    });
});

// GET: Lihat isi keranjang per user
router.get('/:pengguna_id', (req, res) => {
    const query = `
        SELECT ik.id, ik.jumlah, p.nama, p.harga, p.url_gambar, (p.harga * ik.jumlah) AS subtotal
        FROM item_keranjang ik
        JOIN produk p ON ik.produk_id = p.id
        WHERE ik.pengguna_id = ?
    `;
    
    db.query(query, [req.params.pengguna_id], (err, results) => {
        if (err) return res.status(500).json({ message: 'Gagal mengambil data keranjang' });
        
        // Hitung total harga sementara (sesuai kriteria backlog)
        const totalHarga = results.reduce((sum, item) => sum + Number(item.subtotal), 0);
        
        res.json({
            items: results,
            totalHarga: totalHarga
        });
    });
});

// PUT: Update jumlah item (Tambah/Kurang)
router.put('/update-jumlah', (req, res) => {
    const { id, aksi } = req.body; // aksi: 'tambah' atau 'kurang'
    
    if (!id || !aksi) {
        return res.status(400).json({ message: 'Data tidak lengkap' });
    }

    let query = '';
    if (aksi === 'tambah') {
        query = 'UPDATE item_keranjang SET jumlah = jumlah + 1 WHERE id = ?';
    } else if (aksi === 'kurang') {
        // Jangan biarkan jumlah kurang dari 1
        query = 'UPDATE item_keranjang SET jumlah = GREATEST(1, jumlah - 1) WHERE id = ?';
    }

    db.query(query, [id], (err) => {
        if (err) return res.status(500).json({ message: 'Gagal update jumlah' });
        res.json({ message: 'Jumlah diperbarui' });
    });
});

// DELETE: Hapus item dari keranjang
router.delete('/:id', (req, res) => {
    const query = 'DELETE FROM item_keranjang WHERE id = ?';
    db.query(query, [req.params.id], (err) => {
        if (err) return res.status(500).json({ message: 'Gagal menghapus item' });
        res.json({ message: 'Item dihapus dari keranjang' });
    });
});

module.exports = router;
