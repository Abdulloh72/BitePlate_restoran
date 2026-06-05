const { Pool } = require('pg');
require('dotenv').config();

// PostgreSQL bilan ulanish (Connection Pool)
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
});

pool.on('connect', () => {
    console.log("Ma'lumotlar bazasiga muvaffaqiyatli ulandi! 🚀");
});

pool.on('error', (err) => {
    console.error("Bazada kutilmagan xatolik yuz berdi:", err);
});

module.exports = pool;
