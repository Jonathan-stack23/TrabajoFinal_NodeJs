// ============================================================================
// controladores/telefonoControlador.js
// Controladores de TELÉFONOS. Delegan todo en el servicio.
// ============================================================================

const servicio = require('../servicios/telefonoServicio');

// GET /api/telefonos
async function listar(req, res, next) {
  try {
    res.json(await servicio.listar());
  } catch (error) {
    next(error);
  }
}

// GET /api/telefonos/usuario/:usuarioId
async function listarPorUsuario(req, res, next) {
  try {
    res.json(await servicio.listarPorUsuario(req.params.usuarioId));
  } catch (error) {
    next(error);
  }
}

// POST /api/telefonos
async function crear(req, res, next) {
  try {
    res.status(201).json(await servicio.crear(req.body));
  } catch (error) {
    next(error);
  }
}

// PUT /api/telefonos/:id
async function actualizar(req, res, next) {
  try {
    res.json(await servicio.actualizar(req.params.id, req.body));
  } catch (error) {
    next(error);
  }
}

// DELETE /api/telefonos/:id  (borrado lógico)
async function eliminar(req, res, next) {
  try {
    res.json(await servicio.eliminar(req.params.id));
  } catch (error) {
    next(error);
  }
}

module.exports = { listar, listarPorUsuario, crear, actualizar, eliminar };
