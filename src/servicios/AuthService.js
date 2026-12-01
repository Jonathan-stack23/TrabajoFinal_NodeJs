/**
 * Servicio de autenticación (capa de negocio).
 *
 * Concentra las reglas de registro/verificación/login. NO contiene SQL (usa los
 * repositorios de la capa modelo) y NO conoce objetos req/res.
 *
 * Colabora con los patrones:
 *   - Factory Method: pide la estrategia de ingreso correcta a FabricaEstrategias.
 *   - Observer: emite eventos al EventBus para disparar el correo de verificación.
 */
const { config } = require('../config/env');
const { ErrorAplicacion } = require('../errores/ErrorAplicacion');
const bus = require('../patterns/EventBus');
const { CuentaRepositorio } = require('../modelos/repositorios/CuentaRepositorio');
const { CodigoVerificacionRepositorio } = require('../modelos/repositorios/CodigoVerificacionRepositorio');
const { CodigoOAuthRepositorio } = require('../modelos/repositorios/CodigoOAuthRepositorio');
const { FabricaEstrategias } = require('./estrategias/FabricaEstrategias');
const { generarSal, hashPassword, hashTexto, generarCodigoNumerico, generarToken } = require('../utilidades/seguridad');
const { firmarToken } = require('../utilidades/jwt');

// Milisegundos de validez del enlace de verificación (24 horas fijas).
const MS_ENLACE = 24 * 60 * 60 * 1000;

class AuthService {
  /**
   * REGISTRO de una cuenta con correo y contraseña.
   * Crea la cuenta (no verificada) y genera código + enlace de verificación.
   */
  async registrar({ correo, password, nombre }) {
    const correoLimpio = String(correo).trim().toLowerCase();

    // 409 si el correo ya existe.
    const existente = await CuentaRepositorio.buscarPorCorreo(correoLimpio);
    if (existente) {
      throw new ErrorAplicacion('El correo ya está registrado', 409);
    }

    // Se calcula sal + hash (nunca se guarda la contraseña en claro).
    const sal = generarSal();
    const passwordHash = hashPassword(sal, password);

    const cuenta = await CuentaRepositorio.crear({
      correo: correoLimpio,
      nombre: String(nombre).trim(),
      passwordHash,
      sal,
    });

    // Código de 6 dígitos + enlace de verificación.
    const { codigo, enlace } = await this.#generarCodigoYEnlace(cuenta);

    // OBSERVER: se notifica el registro; un observador enviará el correo.
    bus.emitir('cuenta.registrada', {
      correo: cuenta.correo,
      nombre: cuenta.nombre,
      codigo,
      enlace,
    });

    return { mensaje: 'Cuenta creada correctamente. Revisa tu correo para verificarla.' };
  }

  /**
   * VERIFICACIÓN mediante el código de 6 dígitos.
   * Controla intentos máximos (MAX_INTENTOS), caducidad y uso único.
   */
  async verificarCodigo({ correo, codigo }) {
    const correoLimpio = String(correo).trim().toLowerCase();
    const cuenta = await CuentaRepositorio.buscarPorCorreo(correoLimpio);

    // Se devuelve el mismo mensaje genérico ante cualquier fallo (no filtrar datos).
    const mensajeInvalido = 'Código inválido, usado o vencido';
    if (!cuenta) {
      throw new ErrorAplicacion(mensajeInvalido, 400);
    }

    const registro = await CodigoVerificacionRepositorio.buscarActivoPorCuenta(cuenta.id, 'codigo');
    if (!registro) {
      throw new ErrorAplicacion(mensajeInvalido, 400);
    }

    // Si ya superó el máximo de intentos, se invalida el código.
    if (registro.intentos >= config.MAX_INTENTOS) {
      await CodigoVerificacionRepositorio.marcarUsado(registro.id);
      throw new ErrorAplicacion('Se superó el número máximo de intentos', 400);
    }

    // Comparación por hash (el código real nunca se almacena).
    if (registro.codigoHash !== hashTexto(codigo)) {
      const actualizado = await CodigoVerificacionRepositorio.incrementarIntentos(registro.id);
      if (actualizado.intentos >= config.MAX_INTENTOS) {
        await CodigoVerificacionRepositorio.marcarUsado(registro.id);
        throw new ErrorAplicacion('Se superó el número máximo de intentos', 400);
      }
      throw new ErrorAplicacion(mensajeInvalido, 400);
    }

    // Código correcto: se marca usado y se verifica la cuenta.
    await CodigoVerificacionRepositorio.marcarUsado(registro.id);
    await CuentaRepositorio.marcarVerificada(cuenta.id);

    return { mensaje: 'Cuenta verificada correctamente' };
  }

  /** VERIFICACIÓN mediante el enlace enviado por correo (token). */
  async verificarEnlace({ token }) {
    if (!token) {
      throw new ErrorAplicacion('Enlace inválido, usado o vencido', 400);
    }

    const registro = await CodigoVerificacionRepositorio.buscarActivoPorHash(hashTexto(token), 'enlace');
    if (!registro) {
      throw new ErrorAplicacion('Enlace inválido, usado o vencido', 400);
    }

    await CodigoVerificacionRepositorio.marcarUsado(registro.id);
    await CuentaRepositorio.marcarVerificada(registro.cuentaId);

    return { mensaje: 'Cuenta verificada correctamente mediante el enlace' };
  }

  /**
   * REENVÍO de verificación: anula los códigos/enlaces anteriores y genera uno nuevo.
   */
  async reenviarVerificacion({ correo }) {
    const correoLimpio = String(correo).trim().toLowerCase();
    const cuenta = await CuentaRepositorio.buscarPorCorreo(correoLimpio);
    if (!cuenta) {
      throw new ErrorAplicacion('El correo no está registrado', 404);
    }

    // Anula (marca como usados) todos los códigos y enlaces vigentes.
    await CodigoVerificacionRepositorio.marcarUsadosPorCuenta(cuenta.id, 'codigo');
    await CodigoVerificacionRepositorio.marcarUsadosPorCuenta(cuenta.id, 'enlace');

    const { codigo, enlace } = await this.#generarCodigoYEnlace(cuenta);

    // OBSERVER: nuevo aviso para que el observador envíe el correo.
    bus.emitir('verificacion.reenviada', {
      correo: cuenta.correo,
      nombre: cuenta.nombre,
      codigo,
      enlace,
    });

    return { mensaje: 'Se generó y envió un nuevo código de verificación' };
  }

  /**
   * LOGIN por correo y contraseña.
   * Usa el Patrón Factory Method para obtener la estrategia 'correo'.
   */
  async login({ correo, password }) {
    const estrategia = FabricaEstrategias.crear('correo');
    const { cuenta } = await estrategia.iniciarSesion({
      correo: String(correo).trim().toLowerCase(),
      password,
    });

    const token = firmarToken(cuenta);
    return {
      token,
      tipo: 'Bearer',
      expiraEn: config.JWT_EXPIRES_IN,
      usuario: cuenta.aDatosPublicos(),
    };
  }

  /** Devuelve los datos públicos de la cuenta (para GET /perfil). */
  async perfil(id) {
    const cuenta = await CuentaRepositorio.buscarPorId(id);
    if (!cuenta) {
      throw new ErrorAplicacion('Cuenta no encontrada', 404);
    }
    return cuenta.aDatosPublicos();
  }

  /**
   * Canjea el código OAuth de un solo uso por un JWT.
   * 401 si el código es inválido, usado o vencido.
   */
  async canjearCodigoOAuth({ codigo }) {
    const registro = await CodigoOAuthRepositorio.buscarVigente(codigo);
    if (!registro) {
      throw new ErrorAplicacion('Código OAuth inválido, usado o vencido', 401);
    }

    // Un solo uso: se marca inmediatamente.
    await CodigoOAuthRepositorio.marcarUsado(registro.id);

    const cuenta = await CuentaRepositorio.buscarPorId(registro.cuenta_id);
    if (!cuenta) {
      throw new ErrorAplicacion('Cuenta no encontrada', 404);
    }

    const token = firmarToken(cuenta);
    return {
      token,
      tipo: 'Bearer',
      expiraEn: config.JWT_EXPIRES_IN,
      usuario: cuenta.aDatosPublicos(),
    };
  }

  // ------------------------- Métodos internos -------------------------

  /**
   * Genera y guarda el código de 6 dígitos y el enlace de verificación.
   * Devuelve ambos valores en claro SOLO para enviarlos por correo.
   */
  async #generarCodigoYEnlace(cuenta) {
    // --- Código de 6 dígitos (se guarda hasheado) ---
    const codigo = generarCodigoNumerico();
    const expiraCodigo = new Date(Date.now() + config.VERIFICATION_MINUTES * 60 * 1000);
    await CodigoVerificacionRepositorio.crear({
      cuentaId: cuenta.id,
      tipo: 'codigo',
      codigoHash: hashTexto(codigo),
      expiraEn: expiraCodigo,
    });

    // --- Token de enlace (también se guarda hasheado, vigencia 24h) ---
    const token = generarToken(32);
    const expiraEnlace = new Date(Date.now() + MS_ENLACE);
    await CodigoVerificacionRepositorio.crear({
      cuentaId: cuenta.id,
      tipo: 'enlace',
      codigoHash: hashTexto(token),
      expiraEn: expiraEnlace,
    });

    // Enlace completo que se envía en el correo.
    const enlace = `${config.API_URL}/api/auth/verificar?token=${token}`;

    return { codigo, enlace, token };
  }
}

module.exports = { AuthService };
