-- phpMyAdmin SQL Dump
-- version 5.2.0
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Jun 03, 2026 at 12:18 AM
-- Server version: 8.0.30
-- PHP Version: 8.1.10

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `db_lobster_rnd`
--

-- --------------------------------------------------------

--
-- Table structure for table `item_keranjang`
--

CREATE TABLE `item_keranjang` (
  `id` bigint NOT NULL,
  `pengguna_id` bigint NOT NULL,
  `produk_id` bigint NOT NULL,
  `jumlah` int NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Keranjang belanja sementara (sebelum checkout)';

--
-- Dumping data for table `item_keranjang`
--

INSERT INTO `item_keranjang` (`id`, `pengguna_id`, `produk_id`, `jumlah`) VALUES
(54, 5, 1, 1);

-- --------------------------------------------------------

--
-- Table structure for table `item_pesanan`
--

CREATE TABLE `item_pesanan` (
  `id` bigint NOT NULL,
  `pesanan_id` bigint NOT NULL,
  `produk_id` bigint NOT NULL,
  `jumlah` int NOT NULL,
  `harga_saat_beli` decimal(15,2) NOT NULL,
  `subtotal` decimal(15,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Rincian produk dalam setiap pesanan';

--
-- Dumping data for table `item_pesanan`
--

INSERT INTO `item_pesanan` (`id`, `pesanan_id`, `produk_id`, `jumlah`, `harga_saat_beli`, `subtotal`) VALUES
(1, 1, 2, 2, '350000.00', '700000.00'),
(2, 2, 1, 1, '5000.00', '5000.00'),
(3, 2, 2, 1, '350000.00', '350000.00'),
(4, 2, 3, 1, '45000.00', '45000.00'),
(5, 3, 1, 1, '5000.00', '5000.00'),
(6, 3, 2, 1, '350000.00', '350000.00'),
(7, 4, 1, 1, '5000.00', '5000.00'),
(8, 5, 1, 1, '5000.00', '5000.00'),
(9, 6, 2, 1, '350000.00', '350000.00'),
(10, 7, 2, 1, '350000.00', '350000.00'),
(11, 7, 3, 1, '45000.00', '45000.00'),
(12, 8, 2, 1, '350000.00', '350000.00'),
(13, 9, 2, 1, '350000.00', '350000.00'),
(14, 10, 1, 1, '5000.00', '5000.00'),
(15, 10, 2, 1, '350000.00', '350000.00'),
(16, 11, 1, 2, '5000.00', '10000.00'),
(17, 12, 1, 1, '5000.00', '5000.00'),
(18, 12, 2, 2, '350000.00', '700000.00'),
(19, 12, 3, 1, '45000.00', '45000.00'),
(20, 13, 2, 1, '350000.00', '350000.00'),
(21, 14, 2, 1, '350000.00', '350000.00'),
(22, 15, 2, 1, '350000.00', '350000.00'),
(23, 15, 3, 1, '45000.00', '45000.00'),
(24, 16, 1, 1, '5000.00', '5000.00'),
(25, 16, 2, 1, '350000.00', '350000.00'),
(26, 16, 3, 1, '45000.00', '45000.00'),
(27, 18, 1, 1, '5000.00', '5000.00'),
(28, 19, 2, 1, '350000.00', '350000.00'),
(29, 20, 2, 1, '350000.00', '350000.00'),
(30, 21, 1, 2, '5000.00', '10000.00'),
(31, 22, 1, 1, '5000.00', '5000.00'),
(32, 23, 1, 1, '5000.00', '5000.00'),
(33, 23, 2, 1, '350000.00', '350000.00'),
(34, 24, 3, 1, '45000.00', '45000.00'),
(37, 27, 3, 1, '45000.00', '45000.00'),
(38, 28, 3, 1, '45000.00', '45000.00'),
(39, 29, 3, 1, '45000.00', '45000.00'),
(40, 30, 1, 1, '5000.00', '5000.00'),
(41, 31, 8, 1, '1000000.00', '1000000.00'),
(42, 32, 8, 1, '1000000.00', '1000000.00'),
(43, 33, 2, 1, '350000.00', '350000.00'),
(44, 34, 1, 1, '5000.00', '5000.00'),
(45, 35, 2, 1, '350000.00', '350000.00'),
(46, 36, 8, 1, '1000000.00', '1000000.00');

-- --------------------------------------------------------

--
-- Table structure for table `kategori`
--

CREATE TABLE `kategori` (
  `id` bigint NOT NULL,
  `nama` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `slug` varchar(80) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Kategori pengelompokan produk';

--
-- Dumping data for table `kategori`
--

INSERT INTO `kategori` (`id`, `nama`, `slug`) VALUES
(1, 'bibit', 'bibit'),
(2, 'Konsumsi', 'konsumsi'),
(3, 'Indukan', 'indukan'),
(4, 'paket budidaya', 'paket-budidaya');

-- --------------------------------------------------------

--
-- Table structure for table `pengguna`
--

CREATE TABLE `pengguna` (
  `id` bigint NOT NULL,
  `nama` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `email` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `kata_sandi` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `peran` enum('CUSTOMER','ADMIN') CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'CUSTOMER'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Menyimpan akun semua pengguna sistem';

--
-- Dumping data for table `pengguna`
--

INSERT INTO `pengguna` (`id`, `nama`, `email`, `kata_sandi`, `peran`) VALUES
(4, 'roy', 'roy@gmail.com', '$2b$10$ke7Mf9a6ZjfTU/s5ue6kUOhUVgPIIkiKVW4oU.v0EAQSP4xiUOWUK', 'ADMIN'),
(5, 'alinda', 'alin@gmail.com', '$2b$10$cTrfmBJDgqdEgokiJi79ieiI0v.Quo9ltNv64sj4Sj1yomSKTEI7i', 'CUSTOMER'),
(6, 'agus', 'agus@gmail.com', '$2b$10$9CxB5a03kB4MDmSAwTl4CuSGWyai0FV1wzyutKZM1AkGKu3t5otla', 'CUSTOMER'),
(7, 'agus1', 'agus1@gmail.com', '$2b$10$iunnR6fuU5GA94oTtAVpSeAATdr6.PUHCxquMyGmrfIFliq65kgay', 'CUSTOMER');

-- --------------------------------------------------------

--
-- Table structure for table `pesanan`
--

CREATE TABLE `pesanan` (
  `id` bigint NOT NULL,
  `pengguna_id` bigint NOT NULL,
  `total_harga` decimal(15,2) NOT NULL,
  `status` enum('MENUNGGU','DIKONFIRMASI','DIKIRIM','SELESAI','DIBATALKAN') NOT NULL DEFAULT 'MENUNGGU',
  `alamat_kirim` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `catatan` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `dipesan_pada` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `snap_token` varchar(255) DEFAULT NULL,
  `metode_pembayaran` enum('COD','MIDTRANS') DEFAULT 'MIDTRANS',
  `jasa_kirim` varchar(50) DEFAULT NULL,
  `no_resi` varchar(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Transaksi pesanan yang dilakukan customer';

--
-- Dumping data for table `pesanan`
--

INSERT INTO `pesanan` (`id`, `pengguna_id`, `total_harga`, `status`, `alamat_kirim`, `catatan`, `dipesan_pada`, `snap_token`, `metode_pembayaran`, `jasa_kirim`, `no_resi`) VALUES
(1, 4, '700000.00', 'DIBATALKAN', 'Jl. Lobster No. 1', 'Tolong dipacking kayu', '2026-05-09 21:24:47', NULL, 'MIDTRANS', NULL, NULL),
(2, 4, '400000.00', 'SELESAI', 'safsdfasd', 'asdacsd', '2026-05-09 21:29:49', NULL, 'MIDTRANS', NULL, NULL),
(3, 5, '355000.00', 'SELESAI', 'madura', 'kirim cepat', '2026-05-09 21:49:50', NULL, 'MIDTRANS', NULL, NULL),
(4, 4, '5000.00', 'SELESAI', '12313', '12313', '2026-05-09 22:16:20', NULL, 'MIDTRANS', NULL, NULL),
(5, 4, '5000.00', 'DIBATALKAN', '1223', 'qweq', '2026-05-10 10:09:21', NULL, 'MIDTRANS', NULL, NULL),
(6, 4, '350000.00', 'SELESAI', '123', '1233', '2026-05-10 10:11:40', NULL, 'MIDTRANS', NULL, NULL),
(7, 4, '395000.00', 'SELESAI', 'nsdbfhgshbv', 'akmhdhagsd', '2026-05-10 10:15:13', NULL, 'MIDTRANS', NULL, NULL),
(8, 4, '350000.00', 'SELESAI', 'fewfwef', 'aerwr', '2026-05-10 10:20:54', NULL, 'MIDTRANS', NULL, NULL),
(9, 4, '350000.00', 'SELESAI', 'aagag', 'hahahag', '2026-05-12 12:10:25', 'ffda8dbc-aa6d-4556-98e0-0fb9ac7fe705', 'MIDTRANS', NULL, NULL),
(10, 4, '355000.00', 'DIKONFIRMASI', 'sumenep', 'hati hati', '2026-05-12 12:33:41', '5f93d42b-9c01-4c93-a839-9dfa693d26c4', 'MIDTRANS', NULL, NULL),
(11, 6, '10000.00', 'DIKIRIM', 'Jl. Lobster No. 1, Jakarta', 'Tolong pilihkan yang segar', '2026-05-13 20:17:07', '49f03faf-7f74-4469-9934-653e82a7099b', 'MIDTRANS', NULL, NULL),
(12, 5, '750000.00', 'DIKONFIRMASI', 'sumenep', 'carikan yang gemuk', '2026-05-13 20:20:00', 'bb53e07a-331a-4142-abf7-ecee7cfd8d49', 'MIDTRANS', NULL, NULL),
(13, 5, '350000.00', 'DIKONFIRMASI', 'sumenep', 'carikan yang segar', '2026-05-13 20:21:40', '5cd7887b-3155-43c8-94b4-2fd72fea5721', 'MIDTRANS', NULL, NULL),
(14, 5, '350000.00', 'DIKONFIRMASI', 'sumenep', 'carikan yang segar', '2026-05-13 20:22:33', '9e5cf5ed-427b-4e57-a2a8-b033e92a1eed', 'MIDTRANS', NULL, NULL),
(15, 5, '395000.00', 'DIKIRIM', '11', '22', '2026-05-18 17:56:48', NULL, 'MIDTRANS', NULL, NULL),
(16, 5, '400000.00', 'DIKONFIRMASI', '11', '22', '2026-05-18 17:57:25', NULL, 'MIDTRANS', NULL, NULL),
(18, 5, '5000.00', 'DIKONFIRMASI', 'test alamat', 'test catatan', '2026-05-18 18:04:26', '1aeb3008-a556-4125-b143-8c5303d251e9', 'MIDTRANS', NULL, NULL),
(19, 5, '350000.00', 'DIKONFIRMASI', 'uih', 'jhjh', '2026-05-18 18:06:21', '5f1139c0-c30c-4b66-998d-620de7816e22', 'MIDTRANS', NULL, NULL),
(20, 4, '350000.00', 'DIKONFIRMASI', 'gasfdgfad', 'aksdgjhasgjd', '2026-05-19 11:16:33', '49b06612-8842-48db-b028-3a856afc90d4', 'MIDTRANS', NULL, NULL),
(21, 6, '10000.00', 'MENUNGGU', 'Jl. Kerapu No. 12, Surabaya', 'Kirim sore hari', '2026-05-20 08:56:43', '85dac924-d909-454b-886d-a01b5d621bdb', 'MIDTRANS', NULL, NULL),
(22, 4, '5000.00', 'MENUNGGU', 'sumenep', 'hati hati', '2026-05-20 09:32:35', NULL, 'COD', NULL, NULL),
(23, 5, '355000.00', 'MENUNGGU', 'sumenep', 'roy', '2026-05-21 18:42:20', NULL, 'COD', NULL, NULL),
(24, 5, '45000.00', 'MENUNGGU', 'roy', 'qqq', '2026-05-21 18:52:30', NULL, 'COD', NULL, NULL),
(27, 5, '45000.00', 'MENUNGGU', 'zz', 'z', '2026-05-21 18:56:41', '3b61ff85-9d58-42ef-9e29-266ec877b369', 'MIDTRANS', NULL, NULL),
(28, 5, '45000.00', 'MENUNGGU', 'aaa', '', '2026-05-21 18:57:10', '08272f93-efb5-4c47-a2a5-d3fb5883e263', 'MIDTRANS', NULL, NULL),
(29, 5, '45000.00', 'DIKONFIRMASI', 'xxx', '', '2026-05-21 18:58:46', '62dbb995-9a3d-4a16-8946-b8f2f9cb875f', 'MIDTRANS', NULL, NULL),
(30, 4, '5000.00', 'DIKONFIRMASI', 'pamekasan', 'hati hati', '2026-05-25 20:27:26', '40c22007-c9e7-4aa1-abcb-c41525f87b4a', 'MIDTRANS', NULL, NULL),
(31, 5, '1000000.00', 'DIKIRIM', 'Jalan Raya Indah No. 12, Jakarta', '', '2026-05-26 11:28:43', NULL, 'COD', 'J&T', 'JT99882233'),
(32, 4, '1000000.00', 'DIKIRIM', 'jalan jatimas pangarangan no33 sumenep ', '-', '2026-05-26 11:38:03', NULL, 'COD', 'J&T', 'JT99882233'),
(33, 4, '350000.00', 'DIKONFIRMASI', 'jalan jatimas pangarangan', '--', '2026-05-26 11:43:25', NULL, 'COD', 'JNE', 'JNE7615234'),
(34, 4, '5000.00', 'DIKONFIRMASI', 'aaaaa', 'aaa', '2026-05-26 11:52:31', NULL, 'COD', 'JNE', 'JNE31242526'),
(35, 4, '350000.00', 'DIKONFIRMASI', 'jalan perkasa 5', '-', '2026-05-26 12:15:43', 'c8ce909a-0058-406a-900b-055403bfaff8', 'MIDTRANS', 'JNE', 'jne514251243'),
(36, 5, '1000000.00', 'DIKIRIM', 'Rumah anggris', '', '2026-05-26 12:24:50', '004cd727-65f5-4f20-99fa-f44bce54a35f', 'MIDTRANS', 'JNE', 'JNE736546456');

-- --------------------------------------------------------

--
-- Table structure for table `produk`
--

CREATE TABLE `produk` (
  `id` bigint NOT NULL,
  `kategori_id` bigint NOT NULL,
  `nama` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `deskripsi` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci,
  `harga` decimal(15,2) NOT NULL,
  `stok` int NOT NULL DEFAULT '0',
  `url_gambar` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `dibuat_pada` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `diubah_pada` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Data semua produk yang dijual di toko';

--
-- Dumping data for table `produk`
--

INSERT INTO `produk` (`id`, `kategori_id`, `nama`, `deskripsi`, `harga`, `stok`, `url_gambar`, `dibuat_pada`, `diubah_pada`) VALUES
(1, 1, 'Bibit Lobster Air Tawar', 'Bibit lobster air tawar jenis Clarkii/Red Claw kualitas unggul. Ukuran 1-2 inci, kondisi sehat dan lincah. Cocok untuk pemula yang ingin mulai budidaya.', '5000.00', 984, '/bibit.png', '2026-05-07 21:14:43', '2026-05-26 11:52:31'),
(2, 3, 'Indukan Lobster Super', 'Paket indukan lobster siap pijah. Terdiri dari 5 betina dan 3 jantan ukuran 4-5 inci. Sudah melalui seleksi ketat untuk hasil anakan yang maksimal.', '350000.00', 5, '/indukan.png', '2026-05-07 21:14:43', '2026-05-26 12:15:43'),
(3, 2, 'Lobster Air Tawar Konsumsi', 'Lobster air tawar segar ukuran konsumsi (1kg isi 8-10 ekor). Daging padat, manis, dan bergizi tinggi. Dikirim dalam keadaan hidup/segar.', '45000.00', 89, '/konsumsi.png', '2026-05-07 21:14:43', '2026-05-21 18:58:46'),
(8, 4, 'Paket Budidaya ', 'mendapatkan 1 kolam terpal, 1set indukan siap telur, pelatihan dan penjelasan, pakan lobster, shelter untuk lobster', '1000000.00', 2, '/images/1779768714474-362556205.png', '2026-05-26 11:13:35', '2026-05-26 12:24:50');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `item_keranjang`
--
ALTER TABLE `item_keranjang`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_keranjang_produk` (`pengguna_id`,`produk_id`),
  ADD KEY `fk_keranjang_produk` (`produk_id`);

--
-- Indexes for table `item_pesanan`
--
ALTER TABLE `item_pesanan`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_item_pesanan` (`pesanan_id`),
  ADD KEY `fk_item_produk` (`produk_id`);

--
-- Indexes for table `kategori`
--
ALTER TABLE `kategori`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_slug` (`slug`);

--
-- Indexes for table `pengguna`
--
ALTER TABLE `pengguna`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_email` (`email`);

--
-- Indexes for table `pesanan`
--
ALTER TABLE `pesanan`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_pesanan_pengguna` (`pengguna_id`);

--
-- Indexes for table `produk`
--
ALTER TABLE `produk`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_produk_kategori` (`kategori_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `item_keranjang`
--
ALTER TABLE `item_keranjang`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=55;

--
-- AUTO_INCREMENT for table `item_pesanan`
--
ALTER TABLE `item_pesanan`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=47;

--
-- AUTO_INCREMENT for table `kategori`
--
ALTER TABLE `kategori`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `pengguna`
--
ALTER TABLE `pengguna`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `pesanan`
--
ALTER TABLE `pesanan`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=37;

--
-- AUTO_INCREMENT for table `produk`
--
ALTER TABLE `produk`
  MODIFY `id` bigint NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `item_keranjang`
--
ALTER TABLE `item_keranjang`
  ADD CONSTRAINT `fk_keranjang_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_keranjang_produk` FOREIGN KEY (`produk_id`) REFERENCES `produk` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `item_pesanan`
--
ALTER TABLE `item_pesanan`
  ADD CONSTRAINT `fk_item_pesanan` FOREIGN KEY (`pesanan_id`) REFERENCES `pesanan` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_item_produk` FOREIGN KEY (`produk_id`) REFERENCES `produk` (`id`) ON DELETE RESTRICT;

--
-- Constraints for table `pesanan`
--
ALTER TABLE `pesanan`
  ADD CONSTRAINT `fk_pesanan_pengguna` FOREIGN KEY (`pengguna_id`) REFERENCES `pengguna` (`id`) ON DELETE RESTRICT;

--
-- Constraints for table `produk`
--
ALTER TABLE `produk`
  ADD CONSTRAINT `fk_produk_kategori` FOREIGN KEY (`kategori_id`) REFERENCES `kategori` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
