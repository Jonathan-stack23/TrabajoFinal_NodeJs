// ============================================================================
// src/index.js
// Punto de entrada del microservicio. Configura Express (CORS, JSON), monta
// las rutas, agrega los middlewares finales (404 y manejador de errores) y
// arranca el servidor en el puerto configurado.
// ============================================================================

const express = require('express');
const cors = require('cors');

const { PUERTO, CORS_ORIGIN } = require('./config/env');
const rutas = require('./rutas');
const { noEncontrado } = require('./middleware/noEncontrado');
const { manejadorErrores } = require('./middleware/manejadorErrores');

const app = express();

// CORS configurable: '*' (todos) o un origen concreto desde CORS_ORIGIN.
app.use(cors({ origin: CORS_ORIGIN }));

// Permite leer cuerpos JSON en las peticiones.
app.use(express.json());

// Ruta raíz: confirma que el servicio está activo (no exige token).
app.get('/', (req, res) => {
  res.json({
    servicio: 'srv-gestion',
    mensaje: 'Microservicio de gestión de personal activo',
    version: '1.0.0',
  });
});

// Rutas de la API (todas exigen token JWT).
app.use('/api', rutas);

// Ruta no encontrada -> 404 con formato único.
app.use(noEncontrado);

// Manejador central de errores (siempre al final).
app.use(manejadorErrores);

// Arranque del servidor.
app.listen(PUERTO, () => {
  console.log(`srv-gestion escuchando en http://localhost:${PUERTO}`);
});

module.exports = app;
