// Configuración de conexión a la base de datos MySQL
// Driver: mysql2 | Base de datos: db_ventas

const mysql = require('mysql2');

const conexion = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '1234',
    database: 'db_ventas'
});

// Verificar la conexión al iniciar
conexion.connect((error) => {
    if (error) {
        console.log('Error al conectar con la base de datos:', error.message);
    } else {
        console.log('Conectado a la base de datos db_ventas');
    }
});

module.exports = conexion;