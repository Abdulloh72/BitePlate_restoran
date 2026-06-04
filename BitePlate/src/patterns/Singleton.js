const pool = require('../config/db');

class OrderHistoryLog {
    constructor() {
        if (OrderHistoryLog.instance) {
            return OrderHistoryLog.instance;
        }
        OrderHistoryLog.instance = this;
    }

    // Tarixni bazaga saqlash
    async addOrderToDB(orderId, tableNumber, total, strategy) {
        try {
            const query = `
                INSERT INTO history_log (order_id, table_number, total, strategy) 
                VALUES ($1, $2, $3, $4) RETURNING *;
            `;
            const values = [orderId, tableNumber, total, strategy];
            const result = await pool.query(query, values);
            console.log("Tarix bazaga yozildi:", result.rows[0]);
        } catch (error) {
            console.error("Tarixni saqlashda xatolik:", error.message);
        }
    }

    // Bazadan tarixni o'qib olish
    async getHistoryFromDB() {
        try {
            const result = await pool.query('SELECT * FROM history_log ORDER BY logged_at DESC');
            return result.rows;
        } catch (error) {
            console.error("Tarixni olishda xatolik:", error.message);
            return [];
        }
    }
}

module.exports = new OrderHistoryLog(); // Exporting the singleton instance
