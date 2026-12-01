/**
 * src/controladores/reporteControlador.js
 * -----------------------------------------------------------------------------
 * Controladores HTTP del modulo de reportes.
 * Capa intermedia: recibe la peticion (ya autenticada), delega el trabajo a la
 * FACHADA (ReporteFacade) y arma la respuesta HTTP.
 *
 * Cada handler va envuelto en try/catch y llama a next(err) para que el
 * manejador de errores centralizado formatee la respuesta.
 * -----------------------------------------------------------------------------
 */

const ReporteFacade = require('../servicios/ReporteFacade');

/**
 * GET /api/reportes/personas
 * Genera y descarga un PDF con todas las personas activas.
 * Requiere un JWT valido (lo valida authMiddleware antes de llegar aqui).
 */
async function obtenerReportePersonas(req, res, next) {
  try {
    // El token viene del encabezado Authorization (ya validado por el middleware).
    const encabezado = req.headers['authorization'] || '';
    const token = encabezado.split(' ')[1] || '';

    // Correo del solicitante tomado del JWT (colocado por authMiddleware).
    const correo = req.usuario && req.usuario.correo ? req.usuario.correo : 'Desconocido';

    // Tipo de reporte opcional por query (por defecto PDF).
    const tipo = req.query.tipo || 'pdf';

    // Orquesta todo el flujo (consultar -> adaptar -> generar PDF).
    const { buffer, nombreArchivo, tipoContenido } = await ReporteFacade.generarReporte({
      token,
      correo,
      tipo
    });

    // Encabezados de descarga del PDF.
    res.setHeader('Content-Type', tipoContenido);
    res.setHeader('Content-Disposition', `attachment; filename="${nombreArchivo}"`);
    res.setHeader('Content-Length', buffer.length);

    // Envia el PDF COMPLETO (nunca parcial).
    return res.status(200).send(buffer);
  } catch (error) {
    // Delegar al manejador de errores centralizado.
    return next(error);
  }
}

module.exports = { obtenerReportePersonas };
