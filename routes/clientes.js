// Rutas de la API para el módulo de Clientes
// Métodos: GET (listar, buscar), POST (crear), PUT (actualizar), DELETE (eliminar)

const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET /api/clientes — Listar todos los clientes
router.get('/', (req, res) => {
    db.query('SELECT * FROM clientes ORDER BY apellidos, nombres', (error, resultados) => {
        if (error) {
            return res.status(500).json({ ok: false, mensaje: 'Error al consultar clientes: ' + error.message });
        }
        res.json({ ok: true, mensaje: resultados.length + ' cliente(s) encontrado(s).', datos: resultados });
    });
});

// GET /api/clientes/:id — Buscar un cliente por su ID
router.get('/:id', (req, res) => {
    db.query('SELECT * FROM clientes WHERE cliente_id = ?', [req.params.id], (error, resultados) => {
        if (error) {
            return res.status(500).json({ ok: false, mensaje: 'Error al buscar cliente: ' + error.message });
        }
        if (resultados.length === 0) {
            return res.status(404).json({ ok: false, mensaje: 'Cliente no encontrado.' });
        }
        res.json({ ok: true, mensaje: 'Cliente encontrado.', datos: resultados[0] });
    });
});

// POST /api/clientes — Crear un nuevo cliente
router.post('/', (req, res) => {
    const { nombres, apellidos, tipo_doc, num_doc, telefono, email, direccion } = req.body;

    // Validar campos obligatorios
    if (!nombres || !apellidos || !tipo_doc || !num_doc) {
        return res.status(400).json({ ok: false, mensaje: 'Los campos nombres, apellidos, tipo_doc y num_doc son obligatorios.' });
    }

    const datos = { nombres, apellidos, tipo_doc, num_doc, telefono, email, direccion, activo: 1 };

    db.query('INSERT INTO clientes SET ?', datos, (error, resultado) => {
        if (error) {
            return res.status(500).json({ ok: false, mensaje: 'Error al registrar cliente: ' + error.message });
        }
        datos.cliente_id = resultado.insertId;
        res.status(201).json({ ok: true, mensaje: 'Cliente registrado exitosamente.', datos: datos });
    });
});

// PUT /api/clientes/:id — Actualizar un cliente existente
router.put('/:id', (req, res) => {
    const { nombres, apellidos, tipo_doc, num_doc, telefono, email, direccion } = req.body;

    if (!nombres || !apellidos || !tipo_doc || !num_doc) {
        return res.status(400).json({ ok: false, mensaje: 'Los campos nombres, apellidos, tipo_doc y num_doc son obligatorios.' });
    }

    const datos = { nombres, apellidos, tipo_doc, num_doc, telefono, email, direccion };

    db.query('UPDATE clientes SET ? WHERE cliente_id = ?', [datos, req.params.id], (error, resultado) => {
        if (error) {
            return res.status(500).json({ ok: false, mensaje: 'Error al actualizar: ' + error.message });
        }
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ ok: false, mensaje: 'Cliente no encontrado.' });
        }
        res.json({ ok: true, mensaje: 'Cliente actualizado exitosamente.' });
    });
});

// DELETE /api/clientes/:id — Eliminar un cliente (eliminación lógica)
router.delete('/:id', (req, res) => {
    db.query('UPDATE clientes SET activo = 0 WHERE cliente_id = ?', [req.params.id], (error, resultado) => {
        if (error) {
            return res.status(500).json({ ok: false, mensaje: 'Error al eliminar: ' + error.message });
        }
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ ok: false, mensaje: 'Cliente no encontrado.' });
        }
        res.json({ ok: true, mensaje: 'Cliente eliminado exitosamente.' });
    });
});

module.exports = router;