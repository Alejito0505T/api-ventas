// Archivo principal de la API del Sistema de Ventas
// Configura Express, las rutas de cada módulo y el servidor
// Tecnologías: Node.js + Express + MySQL

const express = require('express');
const app = express();

// Middleware para leer datos JSON en las peticiones
app.use(express.json());

// Importar las rutas de cada módulo
const clientesRoutes = require('./routes/clientes');
const productosRoutes = require('./routes/productos');
const ventasRoutes = require('./routes/ventas');

// Ruta principal — Documentación de la API
app.get('/', (req, res) => {
    res.json({
        nombre: 'API Sistema de Ventas e Inventario',
        version: '1.0.0',
        descripcion: 'Servicios REST para la gestión de clientes, productos y ventas',
        endpoints: {
            clientes: {
                'GET    /api/clientes':        'Listar todos los clientes',
                'GET    /api/clientes/:id':     'Buscar cliente por ID',
                'POST   /api/clientes':        'Registrar nuevo cliente',
                'PUT    /api/clientes/:id':     'Actualizar cliente',
                'DELETE /api/clientes/:id':     'Eliminar cliente'
            },
            productos: {
                'GET    /api/productos':            'Listar todos los productos',
                'GET    /api/productos/stock-bajo':  'Productos con stock bajo',
                'GET    /api/productos/:id':         'Buscar producto por ID',
                'POST   /api/productos':            'Registrar nuevo producto',
                'PUT    /api/productos/:id':         'Actualizar producto',
                'DELETE /api/productos/:id':         'Eliminar producto'
            },
            ventas: {
                'GET    /api/ventas':              'Listar todas las ventas',
                'GET    /api/ventas/:id':           'Buscar venta por ID',
                'POST   /api/ventas':              'Registrar nueva venta',
                'PUT    /api/ventas/:id/anular':    'Anular una venta'
            }
        }
    });
});

// Registrar las rutas de cada módulo con su prefijo
app.use('/api/clientes', clientesRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/ventas', ventasRoutes);

// Ruta para URLs que no existen
app.use((req, res) => {
    res.status(404).json({
        ok: false,
        mensaje: 'La ruta "' + req.method + ' ' + req.path + '" no existe en esta API.'
    });
});

// Iniciar el servidor en el puerto 3000
const PUERTO = 3000;
app.listen(PUERTO, () => {
    console.log('');
    console.log('API Sistema de Ventas iniciada en http://localhost:' + PUERTO);
    console.log('');
});