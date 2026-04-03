CREATE DATABASE work_tracking;
USE work_tracking;
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('Admin', 'Karyawan') DEFAULT 'Karyawan',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    deleted_by INT NULL,
    deleted_at TIMESTAMP NULL,
);

CREATE TABLE attendances (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    photo_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    clock_out_at TIMESTAMP NULL DEFAULT NULL,   
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);


INSERT INTO users (name, email, password, role) VALUES 
('Admin HRD', 'admin@dexa.com', '$2y$10$5m/Hp.2a3mFjncxDkl2xjuFUqLobpd7exqhswWnxfIuT1lFU/M0T2', 'ADMIN'), //pw admin123
('Budi WFH', 'budi@dexa.com', '$2y$10$7/mMGvkpAgegTVU4OzT30ueFm297m5Uf1J7RSRcn5BLt5c5QIPQQ.', 'KARYAWAN'); //pw: dexa123