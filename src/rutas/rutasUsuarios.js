// ============================================================================
// rutas/rutasUsuarios.js
// Rutas del recurso USUARIOS (personas). Se montan bajo /api/usuarios.
// ============================================================================

const express = require('express');
const controlador = require('../controladores/personaControlador');

const router = express.Router();

router.get('/', controlador.listar);          // GET    /api/usuarios
router.get('/:id', controlador.obtener);      // GET    /api/usuarios/:id
router.post('/', controlador.crear);          // POST   /api/usuarios
router.put('/:id', controlador.actualizar);   // PUT    /api/usuarios/:id
router.delete('/:id', controlador.eliminar);  // DELETE /api/usuarios/:id

module.exports = router;
