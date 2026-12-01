// ============================================================================
// controladores/personaControlador.js
// CAPA DE CONTROLADORES: recibe req/res, llama al servicio y responde.
// NO contiene SQL. Cada handler está envuelto en try/catch y delega los errores
// a next(err) para que los procese el manejador central.
// ============================================================================

const servicio = require('../servicios/personaServicio');

// GET /api/usuarios
async function listar(req, res, next) {
  try {
    res.json(await servicio.listar());
  } catch (error) {
    next(error);
  }
}

// GET /api/usuarios/:id
async function obtener(req, res, next) {
  try {
    res.json(await servicio.obtener(req.params.id));
  } catch (error) {
    next(error);
  }
}

// POST /api/usuarios
async function crear(req, res, next) {
  try {
    res.status(201).json(await servicio.crear(req.body));
  } catch (error) {
    next(error);
  }
}

// PUT /api/usuarios/:id
async function actualizar(req, res, next) {
  try {
    res.json(await servicio.actualizar(req.params.id, req.body));
  } catch (error) {
    next(error);
  }
}

// DELETE /api/usuarios/:id  (borrado lógico)
async function eliminar(req, res, next) {
  try {
    res.json(await servicio.eliminar(req.params.id));
  } catch (error) {
    next(error);
  }
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
