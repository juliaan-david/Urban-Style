const express = require('express');
const router = express.Router();
const db = require('../db');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/:userId', (req, res) => {
    const { userId } = req.params;
    if (parseInt(userId) !== req.user.id) {
        return res.status(403).json({ error: 'Forbidden' });
    }

    const sql = `
        SELECT c.id as carrito_id, c.cantidad, p.* 
        FROM carrito c
        JOIN productos p ON c.producto_id = p.id
        WHERE c.usuario_id = ?
    `;
    db.all(sql, [userId], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

router.post('/', (req, res) => {
    const { usuario_id, producto_id, cantidad } = req.body;
    if (parseInt(usuario_id) !== req.user.id) {
        return res.status(403).json({ error: 'Forbidden' });
    }

    const checkSql = `SELECT * FROM carrito WHERE usuario_id = ? AND producto_id = ?`;
    db.get(checkSql, [usuario_id, producto_id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (row) {
            const newCantidad = row.cantidad + (cantidad || 1);
            const updateSql = `UPDATE carrito SET cantidad = ? WHERE id = ?`;
            db.run(updateSql, [newCantidad, row.id], function(err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ message: 'Quantity updated' });
            });
        } else {
            const insertSql = `INSERT INTO carrito (usuario_id, producto_id, cantidad) VALUES (?, ?, ?)`;
            db.run(insertSql, [usuario_id, producto_id, cantidad || 1], function(err) {
                if (err) return res.status(500).json({ error: err.message });
                res.status(201).json({ message: 'Product added to cart', cartId: this.lastID });
            });
        }
    });
});

router.put('/:itemId', (req, res) => {
    const { itemId } = req.params;
    const { cantidad } = req.body;
    
    const updateSql = `UPDATE carrito SET cantidad = ? WHERE id = ?`;
    db.run(updateSql, [cantidad, itemId], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Quantity updated' });
    });
});

router.delete('/:itemId', (req, res) => {
    const { itemId } = req.params;
    const sql = `DELETE FROM carrito WHERE id = ?`;
    db.run(sql, [itemId], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Item removed from cart' });
    });
});

router.delete('/clear/:userId', (req, res) => {
    const { userId } = req.params;
    if (parseInt(userId) !== req.user.id) {
        return res.status(403).json({ error: 'Forbidden' });
    }
    const sql = `DELETE FROM carrito WHERE usuario_id = ?`;
    db.run(sql, [userId], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Cart cleared' });
    });
});

module.exports = router;
