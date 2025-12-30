CREATE DATABASE IF NOT EXISTS shift_manager_db;

USE shift_manager_db;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('ADMIN', 'EMPLOYEE') NOT NULL DEFAULT 'EMPLOYEE',
    full_name VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS shifts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

-- Insert a default admin user (password: admin123)
-- Note: In a real app, passwords should be hashed. For this basic demo, we store plain text or simple hash.
INSERT INTO
    users (
        username,
        password,
        role,
        full_name
    )
VALUES (
        'admin',
        'admin123',
        'ADMIN',
        'System Admin'
    );

INSERT INTO
    users (
        username,
        password,
        role,
        full_name
    )
VALUES (
        'employee',
        'emp123',
        'EMPLOYEE',
        'John Doe'
    );