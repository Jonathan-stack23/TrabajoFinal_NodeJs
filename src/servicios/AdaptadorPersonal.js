/**
 * src/servicios/AdaptadorPersonal.js
 * -----------------------------------------------------------------------------
 * PATRON: ADAPTER (Adaptador).
 *
 * Por que se usa aqui:
 *   El microservicio de gestion entrega el JSON con una estructura propia y que
 *   puede variar (por ejemplo "telefonos" vs "phones", "red" vs "red_social" vs
 *   "nombre"). Este servicio de reportes NO debe conocer esos detalles: necesita
 *   un formato interno UNIFORME ("filas") para poder dibujar el PDF.
 *
 *   El adaptador convierte la respuesta externa en filas internas estables,
 *   aislando al resto del sistema de los cambios del proveedor.
 * -----------------------------------------------------------------------------
 */

/**
 * Devuelve el primer valor no vacio entre varias claves posibles de un objeto.
 * Hace al adaptador TOLERANTE a variaciones de nombres de campo.
 * @param {Object} objeto
 * @param {string[]} clavesPosibles
 * @param {*} porDefecto
 */
function tomarPrimero(objeto, clavesPosibles, porDefecto = '') {
  if (!objeto || typeof objeto !== 'object') return porDefecto;
  for (const clave of clavesPosibles) {
    const valor = objeto[clave];
    if (valor !== undefined && valor !== null && String(valor).trim() !== '') {
      return valor;
    }
  }
  return porDefecto;
}

/**
 * Normaliza un estado a booleano "activo".
 * Acepta true/false, 1/0, "activo"/"inactivo", "si"/"no", "true"/"false".
 * @param {*} valor
 * @returns {boolean}
 */
function estaActivo(valor) {
  if (typeof valor === 'boolean') return valor;
  if (typeof valor === 'number') return valor === 1;
  if (typeof valor === 'string') {
    const v = valor.trim().toLowerCase();
    if (['activo', 'true', 'si', 'sí', '1', 'yes', 'habilitado'].includes(v)) return true;
    if (['inactivo', 'false', 'no', '0', 'deshabilitado'].includes(v)) return false;
  }
  // Si no viene el campo, se asume activo (tolerancia).
  return true;
}

/**
 * Adapta el arreglo de telefonos. Soporta "telefonos" o "phones".
 * @param {Object} persona
 * @returns {Array<{numero:string, tipo:string, activo:boolean}>}
 */
function adaptarTelefonos(persona) {
  const crudos = tomarPrimero(persona, ['telefonos', 'phones'], []);
  if (!Array.isArray(crudos)) return [];

  return crudos.map((telefono) => ({
    numero: String(tomarPrimero(telefono, ['numero', 'number', 'telefono'], 'Sin numero')),
    tipo: String(tomarPrimero(telefono, ['tipo', 'type'], 'Sin tipo')),
    activo: estaActivo(tomarPrimero(telefono, ['estado', 'activo', 'status'], undefined))
  }));
}

/**
 * Adapta el arreglo de perfiles sociales.
 * Soporta "perfiles"/"profiles" y red/red_social/nombre, url_perfil/url.
 * @param {Object} persona
 * @returns {Array<{red:string, url:string}>}
 */
function adaptarPerfiles(persona) {
  const crudos = tomarPrimero(persona, ['perfiles', 'profiles', 'redes'], []);
  if (!Array.isArray(crudos)) return [];

  return crudos.map((perfil) => ({
    // Se aceptan varias claves posibles porque el nombre de la red puede venir
    // como "red", "red_social", "red_social_nombre", "nombre_red", etc.
    red: String(
      tomarPrimero(
        perfil,
        ['red', 'red_social', 'red_social_nombre', 'nombre_red', 'nombre', 'social'],
        'Sin red'
      )
    ),
    url: String(tomarPrimero(perfil, ['url_perfil', 'url', 'direccion', 'link'], 'Sin direccion'))
  }));
}

/**
 * Calcula la edad a partir de la fecha de nacimiento si no viene explicita.
 * @param {string} fechaNacimiento
 * @returns {number|null}
 */
function calcularEdad(fechaNacimiento) {
  const fecha = new Date(fechaNacimiento);
  if (Number.isNaN(fecha.getTime())) return null;
  const hoy = new Date();
  let edad = hoy.getFullYear() - fecha.getFullYear();
  const mes = hoy.getMonth() - fecha.getMonth();
  if (mes < 0 || (mes === 0 && hoy.getDate() < fecha.getDate())) {
    edad -= 1;
  }
  return edad;
}

/**
 * Adapta UNA persona al formato interno uniforme ("fila").
 * @param {Object} persona
 * @returns {Object} fila interna
 */
function adaptarPersona(persona) {
  const nombre = String(tomarPrimero(persona, ['nombre', 'nombres'], ''));
  const apellido = String(tomarPrimero(persona, ['apellido', 'apellidos'], ''));
  const nombreCompleto = String(
    tomarPrimero(persona, ['nombre_completo', 'nombreCompleto'], `${nombre} ${apellido}`)
  ).trim();

  const fechaNacimiento = String(tomarPrimero(persona, ['fecha_nacimiento', 'fechaNacimiento'], ''));
  const edadExplicita = tomarPrimero(persona, ['edad'], null);
  const edad = edadExplicita !== null && edadExplicita !== ''
    ? Number(edadExplicita)
    : calcularEdad(fechaNacimiento);

  return {
    id: tomarPrimero(persona, ['id', 'id_persona', 'identificacion'], ''),
    nombreCompleto: nombreCompleto || 'Sin nombre',
    fechaNacimiento: fechaNacimiento || 'Sin fecha',
    edad: Number.isFinite(edad) ? edad : 'N/D',
    ciudad: String(tomarPrimero(persona, ['ciudad', 'municipio'], 'Sin ciudad')),
    telefonos: adaptarTelefonos(persona),
    perfiles: adaptarPerfiles(persona)
  };
}

/**
 * Adapta la respuesta completa de gestion a un arreglo de filas internas.
 * Acepta tanto un arreglo directo como un objeto con la lista dentro.
 * @param {*} respuestaGestion
 * @returns {Array<Object>} filas internas uniformes
 */
function adaptarPersonas(respuestaGestion) {
  // La lista puede venir directa o dentro de { personas }, { data }, { resultados }.
  let lista = respuestaGestion;
  if (!Array.isArray(lista) && respuestaGestion && typeof respuestaGestion === 'object') {
    lista = tomarPrimero(respuestaGestion, ['personas', 'data', 'datos', 'resultados', 'items'], []);
  }
  if (!Array.isArray(lista)) return [];

  return lista.map(adaptarPersona);
}

module.exports = {
  adaptarPersonas,
  adaptarPersona
};
