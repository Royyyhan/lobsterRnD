const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');
const snap = require('../config/midtrans');

// POST: Checkout (Proses Pesanan)
router.post('/checkout', async (req, res) => {
    const { pengguna_id, alamat_kirim, catatan, metode_pembayaran, jasa_kirim } = req.body;

    if (!pengguna_id || !alamat_kirim) {
        return res.status(400).json({ message: 'Pengguna ID dan Alamat Kirim wajib diisi' });
    }

    const finalMetode = (metode_pembayaran === 'COD' || metode_pembayaran === 'MIDTRANS') ? metode_pembayaran : 'MIDTRANS';
    const connection = await db.promise();

    try {
        // 1. Ambil nama pengguna
        const [userResults] = await connection.query('SELECT nama FROM pengguna WHERE id = ?', [pengguna_id]);
        const nama_pemesan = userResults.length > 0 ? userResults[0].nama : '';

        // 2. Ambil item dari keranjang
        const [cartItems] = await connection.query(`
            SELECT ik.*, p.nama, p.harga, p.stok 
            FROM item_keranjang ik
            JOIN produk p ON ik.produk_id = p.id
            WHERE ik.pengguna_id = ?
        `, [pengguna_id]);

        if (cartItems.length === 0) {
            return res.status(400).json({ message: 'Keranjang belanja kosong' });
        }

        // 3. Validasi stok
        for (const item of cartItems) {
            if (item.jumlah > item.stok) {
                return res.status(400).json({ 
                    message: `Stok produk '${item.nama}' tidak mencukupi (Tersedia: ${item.stok})` 
                });
            }
        }

        // 4. Hitung total harga
        const total_harga = cartItems.reduce((total, item) => total + (item.harga * item.jumlah), 0);

        // 5. Mulai Transaksi Database
        await connection.beginTransaction();

        // 6. Simpan ke tabel 'pesanan' dengan no_resi otomatis terisi nama pemilik akun
        const [orderResult] = await connection.query(`
            INSERT INTO pesanan (pengguna_id, total_harga, alamat_kirim, catatan, status, metode_pembayaran, jasa_kirim, no_resi)
            VALUES (?, ?, ?, ?, 'MENUNGGU', ?, ?, ?)
        `, [pengguna_id, total_harga, alamat_kirim, catatan || '', finalMetode, jasa_kirim || '', nama_pemesan]);

        const pesanan_id = orderResult.insertId;

        // 6. Simpan item ke 'item_pesanan' dan update stok produk
        for (const item of cartItems) {
            const subtotal = item.harga * item.jumlah;
            
            // Simpan item pesanan
            await connection.query(`
                INSERT INTO item_pesanan (pesanan_id, produk_id, jumlah, harga_saat_beli, subtotal)
                VALUES (?, ?, ?, ?, ?)
            `, [pesanan_id, item.produk_id, item.jumlah, item.harga, subtotal]);

            // Kurangi stok produk
            await connection.query(`
                UPDATE produk SET stok = stok - ? WHERE id = ?
            `, [item.jumlah, item.produk_id]);
        }

        // 7. Kosongkan keranjang user
        await connection.query('DELETE FROM item_keranjang WHERE pengguna_id = ?', [pengguna_id]);

        let snapToken = null;

        // 8. Generate Midtrans Snap Token only if method is MIDTRANS
        if (finalMetode === 'MIDTRANS') {
            let parameter = {
                transaction_details: {
                    order_id: `ORDER-${pesanan_id}-${Date.now()}`,
                    gross_amount: Math.round(total_harga)
                },
                credit_card: {
                    secure: true
                },
                callbacks: {
                    finish: "http://localhost:5173/"
                }
            };

            const midtransResponse = await snap.createTransaction(parameter);
            snapToken = midtransResponse.token;

            // 9. Simpan snap_token ke database
            await connection.query(`
                UPDATE pesanan SET snap_token = ? WHERE id = ?
            `, [snapToken, pesanan_id]);
        }

        // 10. Commit Transaksi
        await connection.commit();

        res.status(201).json({
            message: 'Pesanan berhasil dibuat',
            orderId: pesanan_id,
            total: total_harga,
            token: snapToken, // Will be null for COD
            metode_pembayaran: finalMetode
        });

    } catch (error) {
        // Rollback jika terjadi error
        await connection.rollback();
        console.error('Checkout Error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan saat memproses pesanan', error: error.message });
    }
});

// POST: Midtrans Webhook
router.post('/midtrans-webhook', async (req, res) => {
    try {
        const notificationJson = req.body;
        // Bypassed verification temporarily for local Postman testing
        // const statusResponse = await snap.transaction.notification(notificationJson);
        const statusResponse = notificationJson;

        const orderId = statusResponse.order_id;
        const transactionStatus = statusResponse.transaction_status;
        const fraudStatus = statusResponse.fraud_status;

        // Ekstrak pesanan_id dari orderId (format: ORDER-{id}-{timestamp})
        const pesananIdStr = orderId.split('-')[1];
        const pesanan_id = parseInt(pesananIdStr, 10);

        let statusPesanan = 'MENUNGGU';

        if (transactionStatus === 'capture') {
            if (fraudStatus === 'challenge') {
                statusPesanan = 'MENUNGGU';
            } else if (fraudStatus === 'accept') {
                statusPesanan = 'DIKONFIRMASI';
            }
        } else if (transactionStatus === 'settlement') {
            statusPesanan = 'DIKONFIRMASI';
        } else if (transactionStatus === 'cancel' || transactionStatus === 'deny' || transactionStatus === 'expire') {
            statusPesanan = 'DIBATALKAN';
        } else if (transactionStatus === 'pending') {
            statusPesanan = 'MENUNGGU';
        }

        // Update status pesanan
        if (pesanan_id && !isNaN(pesanan_id)) {
            // Kita tidak perlu update jika status tidak berubah dari MENUNGGU (kecuali cancel dll), 
            // tapi kita timpa saja agar simple
            await db.promise().query(`
                UPDATE pesanan SET status = ? WHERE id = ?
            `, [statusPesanan, pesanan_id]);
        }

        res.status(200).json({ message: 'OK' });
    } catch (error) {
        console.error('Webhook Error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan saat memproses webhook' });
    }
});

// GET: Riwayat Pesanan per User
router.get('/riwayat/:pengguna_id', async (req, res) => {
    const { pengguna_id } = req.params;

    try {
        const [orders] = await db.promise().query(`
            SELECT * FROM pesanan 
            WHERE pengguna_id = ? 
            ORDER BY dipesan_pada DESC
        `, [pengguna_id]);

        // Ambil detail items untuk setiap pesanan (opsional, bisa digabung atau dipisah)
        // Untuk kesederhanaan, kita hanya kirim list pesanannya dulu
        res.json(orders);
    } catch (error) {
        console.error('Get History Error:', error);
        res.status(500).json({ message: 'Gagal mengambil riwayat pesanan' });
    }
});

// GET: Detail Pesanan
router.get('/detail/:pesanan_id', async (req, res) => {
    const { pesanan_id } = req.params;

    try {
        const [order] = await db.promise().query('SELECT * FROM pesanan WHERE id = ?', [pesanan_id]);
        
        if (order.length === 0) {
            return res.status(404).json({ message: 'Pesanan tidak ditemukan' });
        }

        const [items] = await db.promise().query(`
            SELECT ip.*, p.nama, p.url_gambar
            FROM item_pesanan ip
            JOIN produk p ON ip.produk_id = p.id
            WHERE ip.pesanan_id = ?
        `, [pesanan_id]);

        res.json({
            ...order[0],
            items
        });
    } catch (error) {
        console.error('Get Detail Error:', error);
        res.status(500).json({ message: 'Gagal mengambil detail pesanan' });
    }
});

// GET: Semua Pesanan (Khusus Admin)
router.get('/admin/semua', verifyToken, isAdmin, async (req, res) => {
    try {
        const [orders] = await db.promise().query(`
            SELECT p.*, u.nama as nama_pemesan, u.email as email_pemesan
            FROM pesanan p
            JOIN pengguna u ON p.pengguna_id = u.id
            ORDER BY p.dipesan_pada DESC
        `);
        res.json(orders);
    } catch (error) {
        console.error('Get All Orders Admin Error:', error);
        res.status(500).json({ message: 'Gagal mengambil data pesanan' });
    }
});

// PUT: Update Status & No Resi Pesanan (Khusus Admin)
router.put('/admin/status/:id', verifyToken, isAdmin, async (req, res) => {
    const { id } = req.params;
    const { status, no_resi } = req.body;

    if (!status) {
        return res.status(400).json({ message: 'Status tidak boleh kosong' });
    }

    try {
        let query = '';
        let params = [];

        // Hanya update no_resi jika ia dikirimkan secara eksplisit dalam request body (tidak undefined)
        if (no_resi !== undefined) {
            query = `
                UPDATE pesanan 
                SET status = ?, no_resi = ? 
                WHERE id = ?
            `;
            params = [status, no_resi || null, id];
        } else {
            query = `
                UPDATE pesanan 
                SET status = ? 
                WHERE id = ?
            `;
            params = [status, id];
        }

        const [result] = await db.promise().query(query, params);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Pesanan tidak ditemukan' });
        }

        res.json({ message: 'Pesanan berhasil diperbarui' });
    } catch (error) {
        console.error('Update Order Status Error:', error);
        res.status(500).json({ message: 'Gagal memperbarui pesanan' });
    }
});

module.exports = router;
