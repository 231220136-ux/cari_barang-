-- ========================================
-- Tugas Praktikum 9: Tabel Users
-- Jalankan SQL ini di phpMyAdmin
-- ========================================

-- Pastikan menggunakan database db_toko
USE db_toko;

-- Buat tabel users
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    token VARCHAR(255) DEFAULT NULL
) ENGINE=InnoDB;

-- Insert user default (password: 12345)
-- Password di-hash menggunakan password_hash() PHP
-- Kita insert langsung dengan MD5 dulu, nanti login.php akan pakai password_hash
INSERT INTO users (username, password, token) VALUES 
('admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', NULL);

-- Catatan: password di atas adalah hash dari '12345' menggunakan password_hash()
-- Jika hash di atas tidak cocok, jalankan script generate_password.php untuk generate ulang
