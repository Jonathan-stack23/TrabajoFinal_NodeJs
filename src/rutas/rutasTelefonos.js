// ============================================================================
// rutas/rutasTelefonos.js
// Rutas del recurso TELÉFONOS. Se montan bajo /api/telefonos.
// La ruta /usuario/:usuarioId se declara antes de /:id para evitar conflictos.
// ============================================================================

const express = require('express');
const controlador = require('../controladores/telefonoControlador');

const router = express.Router();

router.get('/', controlador.listar);                                // GET    /api/telefonos
router.get('/usuario/:usuarioId', controlador.listarPorUsuario);    // GET    /api/telefonos/usuario/:usuarioId
router.post('/', controlador.crear);                                // POST   /api/telefonos
router.put('/:id', controlador.actualizar);                         // PUT    /api/telefonos/:id
router.delete('/:id', controlador.eliminar);                        // DELETE /api/telefonos/:id

module.exports = router;
