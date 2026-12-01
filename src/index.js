/**
 * Punto de entrada del microservicio de autenticación.
 *
 * Configura Express (CORS + JSON), registra el OBSERVER del correo de
 * verificación, monta las rutas y los middlewares finales (404 y errores),
 * y pone el servidor a escuchar.
 */
const express = require('express');
const cors = require('cors');
const { config } = require('./config/env');
const logger = require('./patterns/logger');
const bus = require('./patterns/EventBus');
const emailService = require('./servicios/EmailService');
const { authRutas } = require('./rutas/authRutas');
const { noEncontrado } = require('./middleware/noEncontrado');
const { manejadorErrores } = require('./middleware/manejadorErrores');

const app = express();

// ---------------------------------------------------------------------
// PATRÓN OBSERVER: se suscribe un observador que envía el correo de
// verificación cuando el AuthService emite los eventos correspondientes.
// El AuthService NO conoce a EmailService: solo notifica al bus.
// ---------------------------------------------------------------------
bus.suscribir('cuenta.registrada', (datos) => emailService.enviarVerificacion(datos));
bus.suscribir('verificacion.reenviada', (datos) => emailService.enviarVerificacion(datos));

// ---------------------------------------------------------------------
// Middlewares globales
// ---------------------------------------------------------------------
// CORS configurable por CORS_ORIGIN ('*' = cualquiera, o lista separada por comas).
const origenConfigurado = config.CORS_ORIGIN === '*' ? '*' : config.CORS_ORIGIN.split(',').map((o) => o.trim());
app.use(cors({ origin: origenConfigurado }));
app.use(express.json());

// ---------------------------------------------------------------------
// Ruta raíz: confirma que el servicio está activo.
// ---------------------------------------------------------------------
app.get('/', (req, res) => {
  res.json({
    servicio: 'autenticacion',
    estado: 'activo',
    version: '1.0.0',
    hora: new Date().toISOString(),
  });
});

// ---------------------------------------------------------------------
// Rutas de la API
// ---------------------------------------------------------------------
app.use('/api/auth', authRutas);

// ---------------------------------------------------------------------
// Middlewares finales (el orden importa)
// ---------------------------------------------------------------------
app.use(noEncontrado); // 404 para rutas inexistentes
app.use(manejadorErrores); // manejador de errores centralizado (SIEMPRE al final)

// ---------------------------------------------------------------------
// Arranque del servidor
// ---------------------------------------------------------------------
app.listen(config.PORT, () => {
  logger.info(`Microservicio de autenticación escuchando en http://localhost:${config.PORT}`);
});

module.exports = { app };
