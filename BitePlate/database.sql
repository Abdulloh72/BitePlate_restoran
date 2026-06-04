-- Ushbu kodni pgAdmin da bitta yangi Query oynasida yozib, Run qilasiz:

-- 1. Ma'lumotlar bazasini yaratish
CREATE DATABASE biteplate;

-- (Diqqat: bazani yaratgach, ulanishni shu 'biteplate' bazasiga o'zgartirib, keyin pastdagi kodlarni ishga tushiring)

-- 2. Stollarni saqlash uchin jadval
CREATE TABLE tables (
    table_number INT PRIMARY KEY,
    status VARCHAR(20) DEFAULT 'Free'
);

-- 3 ta stoldan iborat boshlang'ich ma'lumot qoshamiz
INSERT INTO tables (table_number, status) VALUES (1, 'Free'), (2, 'Free'), (3, 'Free');

-- 3. Buyurtmalar (Orders) jadvali
CREATE TABLE orders (
    order_id VARCHAR(50) PRIMARY KEY,
    table_number INT REFERENCES tables(table_number),
    staff VARCHAR(100),
    status VARCHAR(50) DEFAULT 'Placed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Buyurtmaga tegishli taomlar (Items) jadvali
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id VARCHAR(50) REFERENCES orders(order_id) ON DELETE CASCADE,
    type VARCHAR(50),
    name VARCHAR(100),
    price DECIMAL(10, 2)
);

-- 5. To'langan buyurtmalar tarixi (History Log)
CREATE TABLE history_log (
    id SERIAL PRIMARY KEY,
    order_id VARCHAR(50),
    table_number INT,
    total DECIMAL(10, 2),
    strategy VARCHAR(50),
    logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Foydalanuvchilar (Users) jadvali login va signup uchun
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
