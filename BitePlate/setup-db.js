const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
});

async function createTable() {
    try {
        const queries = `
        CREATE TABLE IF NOT EXISTS tables (
            table_number INT PRIMARY KEY,
            status VARCHAR(20) DEFAULT 'Free'
        );

        INSERT INTO tables (table_number, status) 
        VALUES (1, 'Free'), (2, 'Free'), (3, 'Free') 
        ON CONFLICT (table_number) DO NOTHING;

        CREATE TABLE IF NOT EXISTS orders (
            order_id VARCHAR(50) PRIMARY KEY,
            table_number INT REFERENCES tables(table_number),
            staff VARCHAR(100),
            status VARCHAR(50) DEFAULT 'Placed',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS order_items (
            id SERIAL PRIMARY KEY,
            order_id VARCHAR(50) REFERENCES orders(order_id) ON DELETE CASCADE,
            type VARCHAR(50),
            name VARCHAR(100),
            price DECIMAL(10, 2)
        );

        CREATE TABLE IF NOT EXISTS history_log (
            id SERIAL PRIMARY KEY,
            order_id VARCHAR(50),
            table_number INT,
            total DECIMAL(10, 2),
            strategy VARCHAR(50),
            logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            username VARCHAR(100) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(50) DEFAULT 'user',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );`;
        await pool.query(queries);
        console.log("Barcha jadvallar muvaffaqiyatli yaratildi!");
    } catch (err) {
        console.error("Xatolik:", err.message);
    } finally {
        pool.end();
    }
}

createTable();
