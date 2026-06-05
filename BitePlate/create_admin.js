const pool = require('./src/config/db');

async function createAdmin() {
    try {
        await pool.query(`INSERT INTO users (username, password, role) VALUES ('admin', 'admin123', 'admin') ON CONFLICT (username) DO UPDATE SET password='admin123', role='admin'`);
        console.log("Admin muvaffaqiyatli yaratildi: username: admin, password: admin123");
    } catch (e) {
        console.error(e.message);
    } finally {
        pool.end();
    }
}

createAdmin();
