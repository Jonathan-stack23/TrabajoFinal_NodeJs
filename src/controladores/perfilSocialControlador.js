// ============================================================================
// controladores/perfilSocialControlador.js
// Controladores de PERFILES SOCIALES (clave compuesta en la ruta).
// ============================================================================

const servicio = require('../servicios/perfilSocialServicio');

// GET /api/perfiles-sociales
async function listar(req, res, next) {
  try {
    res.json(await servicio.listar());
  } catch (error) {
    next(error);
  }
}

// GET /api/perfiles-sociales/usuario/:usuarioId
async function listarPorUsuario(req, res, next) {
  try {
    res.json(await servicio.listarPorUsuario(req.params.usuarioId));
  } catch (error) {
    next(error);
  }
}

// POST /api/perfiles-sociales
async function crear(req, res, next) {
  try {
    res.status(201).json(await servicio.crear(req.body));
  } catch (error) {
    next(error);
  }
}

// PUT /api/perfiles-sociales/:redSocialId/:usuarioId
async function actualizar(req, res, next) {
  try {
    const { redSocialId, usuarioId } = req.params;
    res.json(await servicio.actualizar(redSocialId, usuarioId, req.body));
  } catch (error) {
    next(error);
  }
}

// DELETE /api/perfiles-sociales/:redSocialId/:usuarioId
async function eliminar(req, res, next) {
  try {
    const { redSocialId, usuarioId } = req.params;
    res.json(await servicio.eliminar(redSocialId, usuarioId));
  } catch (error) {
    next(error);
  }
}

module.exports = { listar, listarPorUsuario, crear, actualizar, eliminar };
