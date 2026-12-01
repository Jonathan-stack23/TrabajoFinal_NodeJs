// ============================================================================
// rutas/rutasPerfilesSociales.js
// Rutas del recurso PERFILES SOCIALES. Se montan bajo /api/perfiles-sociales.
// La clave primaria es compuesta (red_social_id, usuario_id).
// ============================================================================

const express = require('express');
const controlador = require('../controladores/perfilSocialControlador');

const router = express.Router();

router.get('/', controlador.listar);                                        // GET    /api/perfiles-sociales
router.get('/usuario/:usuarioId', controlador.listarPorUsuario);            // GET    /api/perfiles-sociales/usuario/:usuarioId
router.post('/', controlador.crear);                                        // POST   /api/perfiles-sociales
router.put('/:redSocialId/:usuarioId', controlador.actualizar);             // PUT    /api/perfiles-sociales/:redSocialId/:usuarioId
router.delete('/:redSocialId/:usuarioId', controlador.eliminar);            // DELETE /api/perfiles-sociales/:redSocialId/:usuarioId

module.exports = router;
