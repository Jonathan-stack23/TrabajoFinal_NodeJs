/**
 * src/index.js
 * -----------------------------------------------------------------------------
 * Punto de entrada del microservicio de REPORTES (SENA).
 *
 * Responsabilidades:
 *   - Crear y configurar la aplicacion Express.
 *   - Aplicar middlewares globales (CORS, JSON).
 *   - Montar las rutas.
 *   - Registrar el 404 y el manejador de errores centralizado (al final).
 *   - Escuchar en el puerto configurado.
 * -----------------------------------------------------------------------------
 */

const express = require('express');
const cors = require('cors');

const configuracion = require('./config/env');
const reporteRutas = require('./rutas/reporteRutas');
const noEncontrado = require('./middleware/noEncontrado');
const manejadorErrores = require('./middleware/manejadorErrores');

// 1) Crear la aplicacion Express.
const app = express();

// 2) Middlewares globales.
app.use(cors({ origin: configuracion.corsOrigen })); // CORS configurable.
app.use(express.json());                              // Parseo de JSON en el cuerpo.

// 3) Ruta de salud / bienvenida.
app.get('/', (req, res) => {
  res.json({
    servicio: 'srv-reportes',
    mensaje: 'Microservicio de reportes activo.',
    version: '1.0.0',
    hora: new Date().toISOString()
  });
});

// 4) Montar las rutas de reportes bajo /api/reportes.
app.use('/api/reportes', reporteRutas);

// 5) Middleware para rutas no encontradas (404).
app.use(noEncontrado);

// 6) Manejador de errores centralizado (SIEMPRE al final).
app.use(manejadorErrores);

// 7) Levantar el servidor.
const servidor = app.listen(configuracion.puerto, () => {
  console.log(`[srv-reportes] Servicio de reportes escuchando en el puerto ${configuracion.puerto}.`);
  console.log(`[srv-reportes] CORS origin: ${configuracion.corsOrigen}`);
  console.log(`[srv-reportes] Gestion URL: ${configuracion.gestionUrl || '(no configurada)'}`);
});

// Manejo de cierre ordenado (por ejemplo con Ctrl+C).
process.on('SIGINT', () => {
  console.log('\n[srv-reportes] Cerrando servicio...');
  servidor.close(() => process.exit(0));
});

module.exports = app;
