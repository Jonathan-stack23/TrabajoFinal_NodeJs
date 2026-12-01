// ============================================================================
// rutas/index.js
// Router principal de la API. TODAS las rutas /api exigen token: el middleware
// de autenticación se aplica una sola vez aquí (router.use(autenticar)).
// ============================================================================

const express = require('express');
const { autenticar } = require('../middleware/authMiddleware');
const rutasUsuarios = require('./rutasUsuarios');
const rutasTelefonos = require('./rutasTelefonos');
const rutasRedesSociales = require('./rutasRedesSociales');
const rutasPerfilesSociales = require('./rutasPerfilesSociales');

const router = express.Router();

// Middleware de autenticación para TODAS las rutas montadas en /api.
router.use(autenticar);

// Montaje de los sub-routers por recurso.
router.use('/usuarios', rutasUsuarios);
router.use('/telefonos', rutasTelefonos);
router.use('/redes-sociales', rutasRedesSociales);
router.use('/perfiles-sociales', rutasPerfilesSociales);

module.exports = router;
