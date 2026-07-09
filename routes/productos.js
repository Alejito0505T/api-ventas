// Rutas de la API para el módulo de Productos
// Métodos: GET (listar, buscar, stock bajo), POST (crear), PUT (actualizar), DELETE (eliminar)

const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET /api/productos — Listar todos los productos con su categoría
router.get('/', (req, res) => {
    const sql = 'SELECT p.*, c.nombre AS categoria_nombre FROM productos p '
              + 'JOIN categorias c ON c.categoria_id = p.categoria_id ORDER BY p.nombre';

    db.query(sql, (error, resultados) => {
        if (error) {
            return res.status(500).json({ ok: false, mensaje: 'Error al consultar productos: ' + error.message });
        }
        res.json({ ok: true, mensaje: resultados.length + ' producto(s) encontrado(s).', datos: resultados });
    });
});

// GET /api/productos/stock-bajo — Productos con stock bajo o agotado
router.get('/stock-bajo', (req, res) => {
    const sql = 'SELECT p.*, c.nombre AS categoria_nombre FROM productos p '
              + 'JOIN categorias c ON c.categoria_id = p.categoria_id '
              + 'WHERE p.stock <= p.stock_minimo AND p.activo = 1';

    db.query(sql, (error, resultados) => {
        if (error) {
            return res.status(500).json({ ok: false, mensaje: 'Error al consultar stock bajo: ' + error.message });
        }
        res.json({ ok: true, mensaje: resultados.length + ' producto(s) con stock bajo.', datos: resultados });
    });
});

// GET /api/productos/:id — Buscar un producto por su ID
router.get('/:id', (req, res) => {
    const sql = 'SELECT p.*, c.nombre AS categoria_nombre FROM productos p '
              + 'JOIN categorias c ON c.categoria_id = p.categoria_id '
              + 'WHERE p.producto_id = ?';

    db.query(sql, [req.params.id], (error, resultados) => {
        if (error) {
            return res.status(500).json({ ok: false, mensaje: 'Error al buscar producto: ' + error.message });
        }
        if (resultados.length === 0) {
            return res.status(404).json({ ok: false, mensaje: 'Producto no encontrado.' });
        }
        res.json({ ok: true, mensaje: 'Producto encontrado.', datos: resultados[0] });
    });
});

// POST /api/productos — Crear un nuevo producto
router.post('/', (req, res) => {
    const { categoria_id, codigo, nombre, descripcion, precio_venta, stock, stock_minimo } = req.body;

    if (!categoria_id || !codigo || !nombre || !precio_venta) {
        return res.status(400).json({ ok: false, mensaje: 'Los campos categoria_id, codigo, nombre y precio_venta son obligatorios.' });
    }

    const datos = { categoria_id, codigo, nombre, descripcion, precio_venta, stock: stock || 0, stock_minimo: stock_minimo || 5, activo: 1 };

    db.query('INSERT INTO productos SET ?', datos, (error, resultado) => {
        if (error) {
            return res.status(500).json({ ok: false, mensaje: 'Error al registrar producto: ' + error.message });
        }
        datos.producto_id = resultado.insertId;
        res.status(201).json({ ok: true, mensaje: 'Producto registrado exitosamente.', datos: datos });
    });
});

// PUT /api/productos/:id — Actualizar un producto existente
router.put('/:id', (req, res) => {
    const { categoria_id, codigo, nombre, descripcion, precio_venta, stock, stock_minimo } = req.body;

    if (!categoria_id || !codigo || !nombre || !precio_venta) {
        return res.status(400).json({ ok: false, mensaje: 'Los campos categoria_id, codigo, nombre y precio_venta son obligatorios.' });
    }

    const datos = { categoria_id, codigo, nombre, descripcion, precio_venta, stock, stock_minimo };

    db.query('UPDATE productos SET ? WHERE producto_id = ?', [datos, req.params.id], (error, resultado) => {
        if (error) {
            return res.status(500).json({ ok: false, mensaje: 'Error al actualizar: ' + error.message });
        }
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ ok: false, mensaje: 'Producto no encontrado.' });
        }
        res.json({ ok: true, mensaje: 'Producto actualizado exitosamente.' });
    });
});

// DELETE /api/productos/:id — Desactivar un producto
router.delete('/:id', (req, res) => {
    db.query('UPDATE productos SET activo = 0 WHERE producto_id = ?', [req.params.id], (error, resultado) => {
        if (error) {
            return res.status(500).json({ ok: false, mensaje: 'Error al eliminar: ' + error.message });
        }
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ ok: false, mensaje: 'Producto no encontrado.' });
        }
        res.json({ ok: true, mensaje: 'Producto eliminado exitosamente.' });
    });
});

module.exports = router;