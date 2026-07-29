const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', (req, res) => {
    const sql = `
        SELECT p.*, c.nombre as categoria_nombre 
        FROM productos p
        JOIN categorias c ON p.categoria_id = c.id
    `;
    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

router.get('/category/:categoria', (req, res) => {
    const { categoria } = req.params;
    const sql = `
        SELECT p.*, c.nombre as categoria_nombre 
        FROM productos p
        JOIN categorias c ON p.categoria_id = c.id
        WHERE c.nombre = ?
    `;
    db.all(sql, [categoria], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

router.get('/:id', (req, res) => {
    const { id } = req.params;
    const sql = `
        SELECT p.*, c.nombre as categoria_nombre 
        FROM productos p
        JOIN categorias c ON p.categoria_id = c.id
        WHERE p.id = ?
    `;
    db.get(sql, [id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json(row);
    });
});

module.exports = router;
