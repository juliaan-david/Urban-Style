const express = require('express');
const router = express.Router();
const db = require('../db');
const authMiddleware = require('../middleware/authMiddleware');

// Obtener todas las categorías
router.get('/categories', (req, res) => {
    db.all("SELECT * FROM categorias ORDER BY id ASC", [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// Obtener todos los productos
router.get('/', (req, res) => {
    const sql = `
        SELECT p.*, c.nombre as categoria_nombre 
        FROM productos p
        JOIN categorias c ON p.categoria_id = c.id
        ORDER BY p.id DESC
    `;
    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// Obtener productos por categoría
router.get('/category/:categoria', (req, res) => {
    const { categoria } = req.params;
    const sql = `
        SELECT p.*, c.nombre as categoria_nombre 
        FROM productos p
        JOIN categorias c ON p.categoria_id = c.id
        WHERE LOWER(c.nombre) = LOWER(?)
        ORDER BY p.id DESC
    `;
    db.all(sql, [categoria], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// Obtener producto por ID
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
            return res.status(404).json({ error: 'Producto no encontrado' });
        }
        res.json(row);
    });
});

// CREAR PRODUCTO (Solo Administrador y/o Auxiliares)
router.post('/', authMiddleware.verifyStaff, (req, res) => {
    const { nombre, descripcion, precio, imagen_url, categoria_id, stock, activo } = req.body;

    if (!nombre || !descripcion || precio === undefined || !imagen_url || !categoria_id) {
        return res.status(400).json({ error: 'Todos los campos obligatorios deben ser diligenciados' });
    }

    const numPrecio = parseFloat(precio);
    const numStock = stock !== undefined ? parseInt(stock, 10) : 15;
    const numActivo = activo !== undefined ? (activo ? 1 : 0) : (numStock > 0 ? 1 : 0);

    const sql = `
        INSERT INTO productos (nombre, descripcion, precio, imagen_url, categoria_id, stock, activo)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.run(sql, [nombre, descripcion, numPrecio, imagen_url, categoria_id, numStock, numActivo], function (err) {
        if (err) {
            return res.status(500).json({ error: 'Error al registrar el producto: ' + err.message });
        }
        
        // Retornar el producto recién creado
        db.get(
            `SELECT p.*, c.nombre as categoria_nombre FROM productos p JOIN categorias c ON p.categoria_id = c.id WHERE p.id = ?`,
            [this.lastID],
            (err2, newProd) => {
                if (err2 || !newProd) {
                    return res.status(201).json({ message: 'Producto creado', id: this.lastID });
                }
                res.status(201).json({ message: 'Producto creado exitosamente', producto: newProd });
            }
        );
    });
});

// ACTUALIZAR PRODUCTO (Solo Administrador y/o Auxiliares)
router.put('/:id', authMiddleware.verifyStaff, (req, res) => {
    const { id } = req.params;
    const { nombre, descripcion, precio, imagen_url, categoria_id, stock, activo } = req.body;

    if (!nombre || !descripcion || precio === undefined || !imagen_url || !categoria_id) {
        return res.status(400).json({ error: 'Todos los campos obligatorios deben ser diligenciados' });
    }

    const numPrecio = parseFloat(precio);
    const numStock = stock !== undefined ? parseInt(stock, 10) : 0;
    const numActivo = activo !== undefined ? (activo ? 1 : 0) : (numStock > 0 ? 1 : 0);

    const sql = `
        UPDATE productos 
        SET nombre = ?, descripcion = ?, precio = ?, imagen_url = ?, categoria_id = ?, stock = ?, activo = ?
        WHERE id = ?
    `;

    db.run(sql, [nombre, descripcion, numPrecio, imagen_url, categoria_id, numStock, numActivo, id], function (err) {
        if (err) {
            return res.status(500).json({ error: 'Error al actualizar el producto: ' + err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        db.get(
            `SELECT p.*, c.nombre as categoria_nombre FROM productos p JOIN categorias c ON p.categoria_id = c.id WHERE p.id = ?`,
            [id],
            (err2, updatedProd) => {
                res.json({ message: 'Producto actualizado exitosamente', producto: updatedProd });
            }
        );
    });
});

// BLOQUEAR / ACTIVAR PRODUCTO (Toggle Status)
router.patch('/:id/toggle-status', authMiddleware.verifyStaff, (req, res) => {
    const { id } = req.params;

    db.get('SELECT activo, stock FROM productos WHERE id = ?', [id], (err, prod) => {
        if (err || !prod) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        const nuevoEstado = prod.activo === 1 ? 0 : 1;
        db.run('UPDATE productos SET activo = ? WHERE id = ?', [nuevoEstado, id], function (err2) {
            if (err2) {
                return res.status(500).json({ error: 'Error al cambiar estado' });
            }
            res.json({
                message: nuevoEstado === 1 ? 'Producto desbloqueado y visible' : 'Producto bloqueado (pausado del catálogo)',
                activo: nuevoEstado
            });
        });
    });
});

// ACTUALIZAR STOCK RÁPIDO
router.patch('/:id/stock', authMiddleware.verifyStaff, (req, res) => {
    const { id } = req.params;
    const { stock } = req.body;

    if (stock === undefined || isNaN(stock)) {
        return res.status(400).json({ error: 'El valor de stock debe ser un número válido' });
    }

    const numStock = Math.max(0, parseInt(stock, 10));
    // Si el stock llega a 0, opcionalmente se puede mantener activo o marcar bloqueado
    const sql = `UPDATE productos SET stock = ? WHERE id = ?`;

    db.run(sql, [numStock, id], function (err) {
        if (err) {
            return res.status(500).json({ error: 'Error al actualizar el stock' });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        res.json({
            message: numStock === 0 ? 'Stock actualizado a 0 (Alerta de Agotado activada)' : 'Stock actualizado exitosamente',
            stock: numStock
        });
    });
});

// ELIMINAR PRODUCTO (Solo Administrador y/o Auxiliares)
router.delete('/:id', authMiddleware.verifyStaff, (req, res) => {
    const { id } = req.params;

    // Verificar si existen pedidos asociados o solo eliminar de productos y carrito
    db.run('DELETE FROM carrito WHERE producto_id = ?', [id], (errCart) => {
        const sql = `DELETE FROM productos WHERE id = ?`;
        db.run(sql, [id], function (err) {
            if (err) {
                return res.status(500).json({ error: 'Error al eliminar el producto: ' + err.message });
            }
            if (this.changes === 0) {
                return res.status(404).json({ error: 'Producto no encontrado' });
            }
            res.json({ message: 'Producto eliminado exitosamente del catálogo' });
        });
    });
});

module.exports = router;
