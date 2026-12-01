// ============================================================================
// controladores/redSocialControlador.js
// Controladores de REDES SOCIALES. Delegan todo en el servicio.
// ============================================================================

const servicio = require('../servicios/redSocialServicio');

// GET /api/redes-sociales
async function listar(req, res, next) {
  try {
    res.json(await servicio.listar());
  } catch (error) {
    next(error);
  }
}

// POST /api/redes-sociales
async function crear(req, res, next) {
  try {
    res.status(201).json(await servicio.crear(req.body));
  } catch (error) {
    next(error);
  }
}

// PUT /api/redes-sociales/:id
async function actualizar(req, res, next) {
  try {
    res.json(await servicio.actualizar(req.params.id, req.body));
  } catch (error) {
    next(error);
  }
}

// DELETE /api/redes-sociales/:id  (409 si tiene perfiles asociados)
async function eliminar(req, res, next) {
  try {
    res.json(await servicio.eliminar(req.params.id));
  } catch (error) {
    next(error);
  }
}

module.exports = { listar, crear, actualizar, eliminar };
