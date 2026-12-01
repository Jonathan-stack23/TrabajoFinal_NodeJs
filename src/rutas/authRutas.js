/**
 * Rutas del módulo de autenticación.
 *
 * CAPA RUTAS: solo conecta los endpoints con el controlador y, cuando hace
 * falta, con el middleware de autenticación. No contiene lógica de negocio.
 *
 * Flujo: rutas -> middleware -> controladores -> servicios -> modelos.
 */
const express = require('express');
const controlador = require('../controladores/authControlador');
const { autenticar } = require('../middleware/authMiddleware');

const authRutas = express.Router();

// Registro y verificación por correo
authRutas.post('/registro', controlador.registro);
authRutas.post('/verificar', controlador.verificarCodigo); // por código de 6 dígitos
authRutas.get('/verificar', controlador.verificarEnlace); // por enlace con token
authRutas.post('/reenviar-verificacion', controlador.reenviarVerificacion);

// Login tradicional
authRutas.post('/login', controlador.login);

// OAuth con Google
authRutas.get('/google', controlador.inicioGoogle);
authRutas.get('/google/callback', controlador.callbackGoogle);

// OAuth con Facebook
authRutas.get('/facebook', controlador.inicioFacebook);
authRutas.get('/facebook/callback', controlador.callbackFacebook);

// Canje del código OAuth de un solo uso por un JWT
authRutas.post('/oauth/token', controlador.canjearTokenOAuth);
// Ruta de prueba para abrir directamente en el navegador
authRutas.get('/oauth/resultado', controlador.resultadoOAuth);

// Perfil protegido (requiere token Bearer)
authRutas.get('/perfil', autenticar, controlador.perfil);

module.exports = { authRutas };
