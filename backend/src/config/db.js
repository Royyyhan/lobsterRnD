const mysql = require('mysql2');

// Membuat koneksi ke database MySQL
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'db_lobster_rnd'
});

// Menghubungkan ke database
db.connect((err) => {
    if (err) {
        console.error('Gagal terhubung ke database:', err.message);
        return;
    }
    console.log('Berhasil terhubung ke database MySQL');
});

module.exports = db;
