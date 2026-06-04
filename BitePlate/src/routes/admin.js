const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const historyLog = require('../patterns/Singleton'); 
// We would also ideally import activeOrders and tables, but since they are encapsulated in api.js 
// for this prototype, we'll fetch DB data (users, history log).

// API: Get Admin Dashboard Data
router.get('/dashboard', async (req, res) => {
    try {
        // Fetch all users
        const usersResult = await pool.query('SELECT id, username, role, created_at FROM users ORDER BY id ASC');
        
        // Fetch all history
        const historyResult = await pool.query('SELECT * FROM history_log ORDER BY logged_at DESC');

        res.json({
            users: usersResult.rows,
            history: historyResult.rows,
            stats: {
                totalUsers: usersResult.rows.length,
                totalOrders: historyResult.rows.length,
                totalRevenue: historyResult.rows.reduce((sum, order) => sum + parseFloat(order.total), 0)
            }
        });
    } catch (err) {
        console.error("Admin dashboard xatolik:", err.message);
        res.status(500).json({ error: "Server xatosi" });
    }
});

module.exports = router;
