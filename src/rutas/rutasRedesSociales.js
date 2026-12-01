// ============================================================================
// rutas/rutasRedesSociales.js
// Rutas del recurso REDES SOCIALES. Se montan bajo /api/redes-sociales.
// ============================================================================

const express = require('express');
const controlador = require('../controladores/redSocialControlador');

const router = express.Router();

router.get('/', controlador.listar);          // GET    /api/redes-sociales
router.post('/', controlador.crear);          // POST   /api/redes-sociales
router.put('/:id', controlador.actualizar);   // PUT    /api/redes-sociales/:id
router.delete('/:id', controlador.eliminar);  // DELETE /api/redes-sociales/:id

module.exports = router;
