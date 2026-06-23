const db = require('../src/config/db');

const seedData = async () => {
    try {
        console.log('Memulai proses pengisian data lobster...');

        // 1. Bersihkan data lama (Opsional, tapi bagus agar tidak duplikat)
        // Matikan sementara foreign key check untuk mempermudah pembersihan
        await db.promise().query('SET FOREIGN_KEY_CHECKS = 0');
        await db.promise().query('TRUNCATE TABLE produk');
        await db.promise().query('TRUNCATE TABLE kategori');
        await db.promise().query('SET FOREIGN_KEY_CHECKS = 1');

        console.log('Tabel produk dan kategori dikosongkan.');

        // 2. Insert Kategori
        await db.promise().query(`
            INSERT INTO kategori (nama, slug) VALUES 
            ('Budidaya', 'budidaya'),
            ('Konsumsi', 'konsumsi'),
            ('Indukan', 'indukan')
        `);

        // Ambil ID kategori yang baru dimasukkan
        const [categories] = await db.promise().query('SELECT id, nama FROM kategori');
        const catMap = {};
        categories.forEach(c => catMap[c.nama] = c.id);

        // 3. Insert Produk Lobster
        const products = [
            {
                kategori_id: catMap['Budidaya'],
                nama: 'Bibit Lobster Air Tawar',
                deskripsi: 'Bibit lobster air tawar jenis Clarkii/Red Claw kualitas unggul. Ukuran 1-2 inci, kondisi sehat dan lincah. Cocok untuk pemula yang ingin mulai budidaya.',
                harga: 5000,
                stok: 1000,
                url_gambar: '/bibit.png'
            },
            {
                kategori_id: catMap['Indukan'],
                nama: 'Indukan Lobster Super',
                deskripsi: 'Paket indukan lobster siap pijah. Terdiri dari 5 betina dan 3 jantan ukuran 4-5 inci. Sudah melalui seleksi ketat untuk hasil anakan yang maksimal.',
                harga: 350000,
                stok: 25,
                url_gambar: '/indukan.png'
            },
            {
                kategori_id: catMap['Konsumsi'],
                nama: 'Lobster Air Tawar Konsumsi',
                deskripsi: 'Lobster air tawar segar ukuran konsumsi (1kg isi 8-10 ekor). Daging padat, manis, dan bergizi tinggi. Dikirim dalam keadaan hidup/segar.',
                harga: 45000,
                stok: 100,
                url_gambar: '/konsumsi.png'
            }
        ];

        for (const p of products) {
            await db.promise().query(
                'INSERT INTO produk (kategori_id, nama, deskripsi, harga, stok, url_gambar) VALUES (?, ?, ?, ?, ?, ?)',
                [p.kategori_id, p.nama, p.deskripsi, p.harga, p.stok, p.url_gambar]
            );
        }

        console.log('Berhasil memasukkan 3 produk lobster ke database.');
        process.exit(0);
    } catch (err) {
        console.error('Gagal mengisi data:', err);
        process.exit(1);
    }
};

seedData();
