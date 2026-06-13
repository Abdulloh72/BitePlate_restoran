const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Signup API
router.post('/signup', async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ error: "Username va password kiritilishi shart." });
    }

    try {
        const checkUser = await pool.query('SELECT * FROM users WHERE username = $1', [username]);
        if (checkUser.rows.length > 0) {
            return res.status(400).json({ error: "Bu username allaqachon mavjud." });
        }

        const userRole = username.toLowerCase() === 'admin' ? 'admin' : 'user';
        const query = 'INSERT INTO users (username, password, role) VALUES ($1, $2, $3) RETURNING id, username, role';
        const result = await pool.query(query, [username, password, userRole]); // Note: In a real app, hash the password!
        
        res.status(201).json({ message: "Muvaffaqiyatli ro'yxatdan o'tdingiz.", user: result.rows[0] });
    } catch (error) {
        console.error("Signup xatolik:", error.message);
        res.status(500).json({ error: "Server xatosi yuz berdi." });
    }
});

// Login API
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ error: "Username va password kiritilishi shart." });
    }

    try {
        const query = 'SELECT * FROM users WHERE LOWER(username) = LOWER($1) AND password = $2';
        const result = await pool.query(query, [username, password]);

        if (result.rows.length === 0) {
            return res.status(401).json({ error: "Username yoki password noto'g'ri." });
        }

        res.json({ message: "Tizimga muvaffaqiyatli kirdingiz.", user: { id: result.rows[0].id, username: result.rows[0].username, role: result.rows[0].role } });
    } catch (error) {
        console.error("Login xatolik:", error.message);
        res.status(500).json({ error: "Server xatosi yuz berdi." });
    }
});

module.exports = router;
