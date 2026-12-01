/**
 * src/rutas/reporteRutas.js
 * -----------------------------------------------------------------------------
 * Define las rutas del modulo de reportes.
 * Capa de rutas: solo mapea verbo + path -> middleware + controlador.
 * -----------------------------------------------------------------------------
 */

const express = require('express');

const authMiddleware = require('../middleware/authMiddleware');
const reporteControlador = require('../controladores/reporteControlador');

const router = express.Router();

/**
 * GET /api/reportes/personas
 * - authMiddleware: exige un JWT valido (401 si falta o es invalido).
 * - reporteControlador.obtenerReportePersonas: genera el PDF.
 */
router.get('/personas', authMiddleware, reporteControlador.obtenerReportePersonas);

module.exports = router;
