// Rutas de la API para el módulo de Ventas
// Métodos: GET (listar, buscar), POST (registrar), PUT (anular)

const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET /api/ventas — Listar todas las ventas con el nombre del cliente
router.get('/', (req, res) => {
    const sql = 'SELECT v.*, CONCAT(c.nombres, " ", c.apellidos) AS cliente_nombre '
              + 'FROM ventas v JOIN clientes c ON c.cliente_id = v.cliente_id '
              + 'ORDER BY v.fecha_venta DESC';

    db.query(sql, (error, resultados) => {
        if (error) {
            return res.status(500).json({ ok: false, mensaje: 'Error al consultar ventas: ' + error.message });
        }
        res.json({ ok: true, mensaje: resultados.length + ' venta(s) encontrada(s).', datos: resultados });
    });
});

// GET /api/ventas/:id — Buscar una venta por su ID
router.get('/:id', (req, res) => {
    const sql = 'SELECT v.*, CONCAT(c.nombres, " ", c.apellidos) AS cliente_nombre '
              + 'FROM ventas v JOIN clientes c ON c.cliente_id = v.cliente_id '
              + 'WHERE v.venta_id = ?';

    db.query(sql, [req.params.id], (error, resultados) => {
        if (error) {
            return res.status(500).json({ ok: false, mensaje: 'Error al buscar venta: ' + error.message });
        }
        if (resultados.length === 0) {
            return res.status(404).json({ ok: false, mensaje: 'Venta no encontrada.' });
        }
        res.json({ ok: true, mensaje: 'Venta encontrada.', datos: resultados[0] });
    });
});

// POST /api/ventas — Registrar una nueva venta
router.post('/', (req, res) => {
    const { cliente_id, subtotal, descuento, iva, total, metodo_pago, observaciones } = req.body;

    if (!cliente_id || !total || !metodo_pago) {
        return res.status(400).json({ ok: false, mensaje: 'Los campos cliente_id, total y metodo_pago son obligatorios.' });
    }

    const datos = {
        cliente_id,
        fecha_venta: new Date(),
        subtotal: subtotal || 0,
        descuento: descuento || 0,
        iva: iva || 0,
        total,
        metodo_pago,
        estado: 'Activa',
        observaciones: observaciones || null
    };

    db.query('INSERT INTO ventas SET ?', datos, (error, resultado) => {
        if (error) {
            return res.status(500).json({ ok: false, mensaje: 'Error al registrar venta: ' + error.message });
        }
        datos.venta_id = resultado.insertId;
        res.status(201).json({ ok: true, mensaje: 'Venta registrada exitosamente.', datos: datos });
    });
});

// PUT /api/ventas/:id/anular — Anular una venta
router.put('/:id/anular', (req, res) => {
    db.query('UPDATE ventas SET estado = "Anulada" WHERE venta_id = ? AND estado = "Activa"', [req.params.id], (error, resultado) => {
        if (error) {
            return res.status(500).json({ ok: false, mensaje: 'Error al anular venta: ' + error.message });
        }
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ ok: false, mensaje: 'Venta no encontrada o ya estaba anulada.' });
        }
        res.json({ ok: true, mensaje: 'Venta anulada exitosamente.' });
    });
});

module.exports = router;