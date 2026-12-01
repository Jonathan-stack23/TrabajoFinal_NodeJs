/**
 * Módulo de configuración central de variables de entorno.
 *
 * Carga el archivo .env con "dotenv" y expone un objeto "config" con
 * valores por defecto, de modo que el servidor SIEMPRE pueda arrancar
 * aunque falten variables (por ejemplo, en una demostración de clase).
 */
require('dotenv').config();

const config = {
  // ------------------------------------------------------------------
  // Servidor
  // ------------------------------------------------------------------
  // Puerto HTTP: usa PORT y, si no existe, SERVER_PORT; por defecto 3001.
  // IMPORTANTE: la especificación asigna el puerto 3001 a este microservicio
  // (autenticación). Gestión usa 3000 y reportes 3002.
  PORT: Number(process.env.PORT || process.env.SERVER_PORT || 3001),
  // Origen permitido para CORS ("*" = cualquiera). Permite varios separados por coma.
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  // URL base pública de este microservicio (se usa para construir enlaces).
  API_URL: process.env.API_URL || 'http://localhost:3001',
  // URL a la que se redirige al cliente tras completar el flujo OAuth.
  APP_REDIRECT_URL: process.env.APP_REDIRECT_URL || 'http://localhost:3001/oauth/resultado',

  // ------------------------------------------------------------------
  // Base de datos (PostgreSQL / Supabase)
  // ------------------------------------------------------------------
  // Cadena de conexión. Incluye un respaldo genérico para no romper el arranque.
  DATABASE_URL: process.env.DATABASE_URL || 'postgres://usuario:clave@localhost:5432/postgres',
  // Esquema donde viven las tablas del módulo de autenticación.
  SUPABASE_SCHEMA: process.env.SUPABASE_SCHEMA || 'authentication',

  // ------------------------------------------------------------------
  // Seguridad / JWT
  // ------------------------------------------------------------------
  // Secreto para firmar los tokens (HS256).
  JWT_SECRET: process.env.JWT_SECRET || 'secreto_de_desarrollo_cambiar_en_produccion',
  // Tiempo de vida del token. Por defecto '1h'.
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1h',

  // ------------------------------------------------------------------
  // Reglas de negocio
  // ------------------------------------------------------------------
  // Minutos de validez del código de verificación por correo.
  VERIFICATION_MINUTES: Number(process.env.VERIFICATION_MINUTES || 15),
  // Minutos de validez del código OAuth de un solo uso.
  OAUTH_CODE_MINUTES: Number(process.env.OAUTH_CODE_MINUTES || 5),
  // Intentos máximos permitidos al validar el código de 6 dígitos.
  MAX_INTENTOS: Number(process.env.MAX_INTENTOS || 5),

  // ------------------------------------------------------------------
  // EmailJS (el correo SIEMPRE se envía desde el backend)
  // ------------------------------------------------------------------
  EMAILJS_SERVICE_ID: process.env.EMAILJS_SERVICE_ID || '',
  EMAILJS_TEMPLATE_ID: process.env.EMAILJS_TEMPLATE_ID || '',
  EMAILJS_PUBLIC_KEY: process.env.EMAILJS_PUBLIC_KEY || '',
  EMAILJS_PRIVATE_KEY: process.env.EMAILJS_PRIVATE_KEY || '',

  // ------------------------------------------------------------------
  // OAuth Google
  // ------------------------------------------------------------------
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || '',
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || '',
  GOOGLE_REDIRECT_URI: process.env.GOOGLE_REDIRECT_URI || '',

  // ------------------------------------------------------------------
  // OAuth Facebook
  // ------------------------------------------------------------------
  FACEBOOK_APP_ID: process.env.FACEBOOK_APP_ID || '',
  FACEBOOK_APP_SECRET: process.env.FACEBOOK_APP_SECRET || '',
  FACEBOOK_REDIRECT_URI: process.env.FACEBOOK_REDIRECT_URI || '',
};

module.exports = { config };
