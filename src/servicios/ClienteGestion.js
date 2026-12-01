/**
 * src/servicios/ClienteGestion.js
 * -----------------------------------------------------------------------------
 * Cliente HTTP(S) que consulta el microservicio de GESTION de personal.
 *
 * Este servicio de reportes NO tiene base de datos: obtiene las personas
 * llamando a  GET `${GESTION_URL}/api/usuarios`  y reenviando el token del
 * usuario (Authorization: Bearer <token>).
 *
 * La llamada cruda se decora con el DECORATOR (src/patterns/decoradorReintentos)
 * para agregar reintentos y medicion de tiempo sin modificar la funcion base.
 * -----------------------------------------------------------------------------
 */

const https = require('https');
const http = require('http');
const { URL } = require('url');

const configuracion = require('../config/env');
const ErrorAplicacion = require('../errores/ErrorAplicacion');
const { conReintentos } = require('../patterns/decoradorReintentos');

/**
 * Realiza la peticion de bajo nivel y devuelve el JSON parseado.
 * Errores tipificados:
 *   - error.tipo === 'timeout'  -> no hubo respuesta a tiempo.
 *   - error.tipo === 'red'      -> conexion rechazada / DNS / socket.
 *   - error.tipo === 'http'     -> gestion respondio con un codigo >= 400.
 * @param {string} token - Token Bearer del usuario.
 * @returns {Promise<{status:number, datos:*}>}
 */
function consultarPersonasCrudo(token) {
  return new Promise((resolver, rechazar) => {
    // 1) Validar configuracion minima.
    if (!configuracion.gestionUrl) {
      rechazar(new ErrorAplicacion(
        'El microservicio de gestion no esta configurado (GESTION_URL).',
        500,
        ['Falta la variable de entorno GESTION_URL.']
      ));
      return;
    }

    // 2) Construir la URL destino y elegir el modulo segun el protocolo.
    let urlDestino;
    try {
      urlDestino = new URL('/api/usuarios', configuracion.gestionUrl);
    } catch (error) {
      rechazar(new ErrorAplicacion(
        'La URL del microservicio de gestion no es valida.',
        500,
        [String(configuracion.gestionUrl)]
      ));
      return;
    }

    const modulo = urlDestino.protocol === 'http:' ? http : https;

    // 3) Opciones de la peticion, reenviando el token del usuario.
    const opciones = {
      method: 'GET',
      protocol: urlDestino.protocol,
      hostname: urlDestino.hostname,
      port: urlDestino.port,
      path: `${urlDestino.pathname}${urlDestino.search}`,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      }
    };

    // 4) Crear la peticion con timeout configurable.
    const peticion = modulo.request(opciones, (respuesta) => {
      let cuerpo = '';
      respuesta.setEncoding('utf8');
      respuesta.on('data', (fragmento) => { cuerpo += fragmento; });
      respuesta.on('end', () => {
        const codigo = respuesta.statusCode || 0;

        // Error HTTP devuelto por gestion.
        if (codigo >= 400) {
          const error = new ErrorAplicacion(
            `El microservicio de gestion respondio con el codigo HTTP ${codigo}.`,
            codigo === 401 || codigo === 403 ? 502 : 502,
            [cuerpo.slice(0, 300)]
          );
          error.tipo = 'http';
          error.statusGestion = codigo;
          rechazar(error);
          return;
        }

        // Parsear JSON de forma segura.
        try {
          const datos = cuerpo ? JSON.parse(cuerpo) : [];
          resolver({ status: codigo, datos });
        } catch (error) {
          const errorParseo = new ErrorAplicacion(
            'La respuesta del microservicio de gestion no es un JSON valido.',
            502,
            []
          );
          errorParseo.tipo = 'http';
          rechazar(errorParseo);
        }
      });
    });

    // 5) Manejo de timeout: se destruye la peticion y se marca el error.
    peticion.setTimeout(configuracion.gestionTimeoutMs, () => {
      const error = new ErrorAplicacion(
        'El microservicio de gestion no respondio dentro del tiempo esperado.',
        503,
        [`Timeout de ${configuracion.gestionTimeoutMs} ms excedido.`]
      );
      error.tipo = 'timeout';
      peticion.destroy(error);
    });

    // 6) Errores de red (conexion rechazada, DNS, socket cerrado, etc.).
    peticion.on('error', (error) => {
      // Si el error ya es tipificado (timeout), se propaga tal cual.
      if (error.tipo === 'timeout') {
        rechazar(error);
        return;
      }
      const errorRed = new ErrorAplicacion(
        'No se pudo conectar con el microservicio de gestion.',
        503,
        [error.message]
      );
      errorRed.tipo = 'red';
      rechazar(errorRed);
    });

    // 7) Enviar la peticion.
    peticion.end();
  });
}

/**
 * Funcion decorada EXPORTADA: agrega reintentos + medicion de tiempo.
 * Solo se reintenta ante fallos transitorios (timeout, red o errores 5xx).
 */
const consultarPersonas = conReintentos(consultarPersonasCrudo, {
  reintentos: configuracion.gestionReintentos,
  esperaMs: 300,
  nombre: 'GET /api/usuarios (gestion)',
  debeReintentar: (error) => {
    if (!error) return false;
    if (error.tipo === 'timeout' || error.tipo === 'red') return true;
    if (error.tipo === 'http' && error.statusGestion >= 500) return true;
    return false;
  }
});

module.exports = { consultarPersonas };
