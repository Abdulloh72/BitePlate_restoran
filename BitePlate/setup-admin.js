const pool = require('./src/config/db');
async function setupAdmin() {
    try {
        // Add role column if it doesn't exist
        await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(20) DEFAULT 'user';`);
        
        // Create an admin user if not exists
        const checkAdmin = await pool.query(`SELECT * FROM users WHERE username = 'admin'`);
        if (checkAdmin.rows.length === 0) {
            await pool.query(`INSERT INTO users (username, password, role) VALUES ('admin', 'admin123', 'admin');`);
            console.log("Admin user yaratildi: username: admin, password: admin123");
        } else {
            await pool.query(`UPDATE users SET role = 'admin' WHERE username = 'admin';`);
            console.log("Mavjud admin akkaunti admin rolini oldi.");
        }
        console.log("Baza yangilandi.");
    } catch (err) {
        console.error("Xatolik:", err.message);
    } finally {
        pool.end();
    }
}

setupAdmin();
