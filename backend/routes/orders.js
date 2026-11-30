const express = require('express');
const router = express.Router();
const db = require('../db');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

// GET orders for a user
router.get('/:userId', (req, res) => {
    const { userId } = req.params;
    if (parseInt(userId) !== req.user.id) {
        return res.status(403).json({ error: 'Forbidden' });
    }
    const sql = `SELECT * FROM pedidos WHERE usuario_id = ? ORDER BY fecha DESC`;
    db.all(sql, [userId], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// POST create order
router.post('/', (req, res) => {
    const { usuario_id, total, direccion_envio } = req.body;
    
    if (parseInt(usuario_id) !== req.user.id) {
        return res.status(403).json({ error: 'Forbidden' });
    }

    if (!usuario_id || !total || !direccion_envio) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    db.serialize(() => {
        db.run('BEGIN TRANSACTION');

        const insertOrderSql = `INSERT INTO pedidos (usuario_id, total, direccion_envio) VALUES (?, ?, ?)`;
        db.run(insertOrderSql, [usuario_id, total, direccion_envio], function(err) {
            if (err) {
                db.run('ROLLBACK');
                return res.status(500).json({ error: err.message });
            }
            
            const orderId = this.lastID;
            
            const clearCartSql = `DELETE FROM carrito WHERE usuario_id = ?`;
            db.run(clearCartSql, [usuario_id], function(err) {
                if (err) {
                    db.run('ROLLBACK');
                    return res.status(500).json({ error: err.message });
                }

                db.run('COMMIT', (err) => {
                    if (err) {
                        return res.status(500).json({ error: 'Commit failed' });
                    }
                    res.status(201).json({ message: 'Order created successfully', orderId });
                });
            });
        });
    });
});

module.exports = router;
