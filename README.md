# SENA · Backend con microservicios, OAuth 2.0 y reportes en PDF

Trabajo final del programa **Tecnólogo en Análisis y Desarrollo de Software (Node.js)**.
Backend para administrar el personal de una organización (personas, teléfonos y redes
sociales) consultado desde una app móvil **React Native**. Cada usuario debe iniciar
sesión con **correo verificado**, **Google** o **Facebook** antes de ver cualquier dato,
y debe poder descargar un **reporte en PDF** con todo el personal.

- **Modalidad:** individual
- **Escala:** 1 a 100 puntos (se aprueba con 70)

---

## 1. Descripción y arquitectura

La solución es un backend en **Node.js + Express** con **arquitectura de microservicios**.
Cada microservicio es un proyecto independiente (`package.json` y `.env` propios),
vive en su **propia rama** y se **despliega por separado**. Los tres comparten el mismo
`JWT_SECRET`: uno **firma** el token y los otros dos lo **verifican**.

```
                       ┌──────────────────────────────────┐
                       │   App React Native  /  Postman   │
                       └────────────────┬─────────────────┘
                                        │  HTTPS + JWT
             ┌──────────────────────────┼──────────────────────────┐
             ▼                          ▼                          ▼
   ┌────────────────────┐    ┌────────────────────┐    ┌────────────────────┐
   │  srv-autenticacion │    │    srv-gestion     │    │   srv-reportes     │
   │  puerto local 3001 │    │  puerto local 3000 │    │  puerto local 3002 │
   │  FIRMA el JWT      │    │  VERIFICA el JWT   │    │  VERIFICA el JWT   │
   └─────────┬──────────┘    └─────────┬──────────┘    └─────────┬──────────┘
             │                         │   HTTPS + JWT           │
             │                         │◄────────────────────────┘
             ▼                         ▼
   ┌──────────────────────┐  ┌────────────────────────────────┐
   │ Supabase             │  │ Supabase                       │
   │ esquema              │  │ esquema                        │
   │ "authentication"     │  │ "personal_management"          │
   └──────────────────────┘  └────────────────────────────────┘

   Servicios externos:  Google (OAuth) · Facebook (OAuth) · EmailJS (correo)
```

**Reglas de arquitectura respetadas**

- Cada microservicio tiene su `package.json`, su `.env`, su comando `npm start` y su rama.
- Ningún microservicio consulta las tablas de otro: **reportes** obtiene los datos por HTTPS.
- Organización por capas: `rutas → middleware → controladores → servicios → modelos/repositorios`.
- Cada servicio protegido **verifica el token por sí mismo** y responde `401` si falta, es falso o expiró.

---

## 2. Microservicios, ramas, plataforma y direcciones

| Microservicio | Rama | Puerto local | Esquema | Responsabilidad | Dirección pública |
|---|---|---|---|---|---|
| Autenticación | `srv-autenticacion` | 3001 | `authentication` | Registro, verificación de correo, inicio de sesión (correo, Google, Facebook) y emisión del JWT | `https://srv-autenticacion-y6tk.onrender.com` |
| Gestión de personal | `srv-gestion` | 3000 | `personal_management` | Personas, teléfonos, redes sociales y perfiles sociales | `https://trabajofinal-nodejs.onrender.com` |
| Reportes | `srv-reportes` | 3002 | sin base propia | Genera el PDF con los datos que entrega gestión de personal | `https://srv-reportes-8ipe.onrender.com` |

> Las direcciones anteriores ya corresponden a los servicios desplegados en Render. La colección
> de Postman usa variables (`authUrl`, `gestionUrl`, `reportesUrl`) para apuntar a esas direcciones.

**Ramas del repositorio**

| Rama | Contenido | ¿Se despliega? |
|---|---|---|
| `main` | README general, scripts SQL, colección de Postman y evidencias | No |
| `srv-autenticacion` | Solo el microservicio de autenticación | Sí |
| `srv-gestion` | Solo el microservicio de gestión de personal | Sí |
| `srv-reportes` | Solo el microservicio de reportes | Sí |

Las ramas de servicio **no** se fusionan entre sí ni en `main` (son ramas independientes).

---

## 3. Estructura del repositorio

```
rama main
├── README.md
├── parametrization/
│   ├── authentication.sql          # esquema "authentication" + datos de ejemplo
│   └── personal_management.sql     # esquema "personal_management" + datos de ejemplo
├── postman/
│   └── coleccion.json              # colección con casos correctos y de error
└── docs/
    ├── evidencias/                 # capturas del despliegue y de las pruebas
    └── reporte_ejemplo.pdf         # PDF generado por el sistema

rama srv-autenticacion            rama srv-gestion / srv-reportes
├── package.json                  ├── package.json
├── .env.example                  ├── .env.example
├── .gitignore                    ├── .gitignore
└── src/                          └── src/
    ├── config/                       ├── config/
    ├── middleware/                   ├── middleware/
    ├── controladores/                ├── controladores/
    ├── servicios/                    ├── servicios/
    ├── modelos/                      ├── modelos / repositorios/
    ├── validadores/                  ├── validadores/
    └── rutas/                        └── rutas/
```

---

## 4. Instalación y ejecución local

Requisitos: **Node.js 20.12 o superior** y npm.

```bash
# 1) Clonar el repositorio
git clone <URL-del-repositorio>
cd TrabajoFinal

# 2) Ubicarse en la rama del microservicio que se quiere ejecutar
git checkout srv-autenticacion   # o srv-gestion / srv-reportes

# 3) Instalar dependencias
npm install

# 4) Copiar el archivo de variables de entorno y completar los valores reales
cp .env.example .env

# 5) Ejecutar
npm start
```

Cada servicio responde en su ruta raíz `GET /` con un mensaje que confirma que está activo.
Puertos locales por defecto: **3001** (autenticación), **3000** (gestión), **3002** (reportes).

### Base de datos

1. Crear un proyecto en **Supabase** (plan gratuito).
2. En el **SQL Editor**, ejecutar `parametrization/authentication.sql` y
   `parametrization/personal_management.sql` (crean los dos esquemas con datos de ejemplo).
   Las tablas **no** se crean en `public` para que la Data API de Supabase no las exponga.
3. Copiar la **cadena de conexión del pooler** (no la conexión directa, que usa solo IPv6)
   y usarla como `DATABASE_URL`. El servicio se conecta con **SSL**.

---

## 5. Variables de entorno

Los secretos **solo** viven en el `.env` local (ignorado por Git) y en el panel de la
plataforma de despliegue. Nunca se suben al repositorio. Ver `.env.example` de cada rama.

### srv-autenticacion

| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servicio (3001 en local). |
| `SERVER_PORT` | Alternativa local (clase 11). |
| `DATABASE_URL` | Cadena de conexión a PostgreSQL/Supabase (pooler + SSL). |
| `SUPABASE_SCHEMA` | `authentication` |
| `JWT_SECRET` | Secreto para **firmar** el JWT (mismo valor en los 3 servicios). |
| `JWT_EXPIRES_IN` | Duración del token (p. ej. `1h`). |
| `CORS_ORIGIN` | Orígenes permitidos (`*` o lista separada por comas). |
| `VERIFICATION_MINUTES` | Vigencia del código de verificación (máx. 15). |
| `OAUTH_CODE_MINUTES` | Vigencia del código OAuth de un solo uso (máx. 5). |
| `MAX_INTENTOS` | Intentos máximos por código (5). |
| `API_URL` | URL pública de este servicio (para construir el enlace de verificación). |
| `APP_REDIRECT_URL` | A dónde redirige el callback OAuth con el código. En la entrega: `.../api/auth/oauth/resultado`. En la revisión en clase: el deep link de la app (p. ej. `miapp://auth`). |
| `EMAILJS_SERVICE_ID` | Id del servicio de EmailJS. |
| `EMAILJS_TEMPLATE_ID` | Id de la plantilla de EmailJS. |
| `EMAILJS_PUBLIC_KEY` | Clave pública de EmailJS. |
| `EMAILJS_PRIVATE_KEY` | Clave privada de EmailJS. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Credenciales OAuth de Google. |
| `GOOGLE_REDIRECT_URI` | `API_URL` + `/api/auth/google/callback`. |
| `FACEBOOK_APP_ID` / `FACEBOOK_APP_SECRET` | Credenciales OAuth de Facebook. |
| `FACEBOOK_REDIRECT_URI` | `API_URL` + `/api/auth/facebook/callback`. |

### srv-gestion

| Variable | Descripción |
|---|---|
| `PORT` / `SERVER_PORT` | Puerto (3000 en local). |
| `DATABASE_URL` | Cadena de conexión a PostgreSQL/Supabase. |
| `SUPABASE_SCHEMA` | `personal_management` |
| `JWT_SECRET` | **El mismo** con el que firma autenticación. |
| `CORS_ORIGIN` | Orígenes permitidos. |

### srv-reportes

| Variable | Descripción |
|---|---|
| `PORT` / `SERVER_PORT` | Puerto (3002 en local). |
| `JWT_SECRET` | **El mismo** de los otros dos servicios. |
| `JWT_EXPIRES_IN` | Duración esperada del token (informativo). |
| `CORS_ORIGIN` | Orígenes permitidos. |
| `GESTION_URL` | URL pública del microservicio de gestión (p. ej. `https://.../`). |
| `GESTION_TIMEOUT_MS` | Tiempo máximo de espera a gestión (`8000`). |

---

## 6. Configuración de proveedores externos

### Google (OAuth 2.0)

1. Crear credenciales en **Google Cloud Console → APIs y servicios → Credenciales → Id. de cliente OAuth**.
2. Tipo **Aplicación web**. En **URIs de redireccionamiento autorizados** registrar la
   dirección HTTPS del servicio desplegado:
   `https://srv-autenticacion-y6tk.onrender.com/api/auth/google/callback`
   (y la de localhost/túnel si se prueba en local).
3. Agregar el correo propio como **usuario de prueba**.
4. Copiar `Client ID` y `Client Secret` a `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`.
   Ámbitos solicitados: `openid email profile`.

### Facebook (OAuth 2.0)

1. Crear una app en **Meta for Developers**.
2. En **Facebook Login → Configuración**, registrar la **URI de redireccionamiento válida**:
   `https://srv-autenticacion-y6tk.onrender.com/api/auth/facebook/callback`
3. En **modo desarrollo** solo pueden ingresar las cuentas con un rol en la app.
4. Copiar `App ID` y `App Secret` a `FACEBOOK_APP_ID` y `FACEBOOK_APP_SECRET`.
   Ámbitos solicitados: `email public_profile`.

### EmailJS (envío del correo de verificación)

1. Conectar un servicio de correo (por ejemplo Gmail) en **EmailJS → Email Services**.
   Copiar su id a `EMAILJS_SERVICE_ID`.
2. Crear una **plantilla** con variables para el destinatario y el código/enlace:
   - Campo **To Email**: `{{to_email}}`
   - En el cuerpo: `{{nombre}}`, `{{codigo}}` y `{{enlace}}`
   Copiar el id de la plantilla a `EMAILJS_TEMPLATE_ID`.
3. En **Account → Security**, activar *“Allow non-browser applications”*
   (las peticiones desde el backend, que no son un navegador, vienen desactivadas por defecto).
4. Copiar **Public Key** y **Private Key** a `EMAILJS_PUBLIC_KEY` y `EMAILJS_PRIVATE_KEY`.
5. Enviar una prueba a un correo **distinto** del propio y cuidar la cuota mensual
   (plan gratuito: 200 envíos/mes).

> El correo **siempre** se envía desde el backend con el paquete `@emailjs/nodejs`
> (la app nunca lo envía, porque el código de verificación quedaría expuesto).

---

## 7. Despliegue en Render (recomendado)

Cada rama se despliega como una aplicación independiente, con su propia dirección HTTPS.

1. Crear **un Web Service por microservicio** apuntando al repositorio.
2. En **Branch**, seleccionar la rama del servicio (`srv-autenticacion`, `srv-gestion` o `srv-reportes`).
3. **Build Command:** `npm install` · **Start Command:** `npm start`.
4. En **Environment**, cargar todas las variables de la sección 5 (con las credenciales propias).
   Configurar los tres servicios con el **mismo `JWT_SECRET`**.
5. Guardar. Render instala las dependencias y ejecuta `npm start`.
6. Abrir `GET /` de cada servicio para confirmar que responde.

**Notas de la nube (sección 9.3 del enunciado)**

- EmailJS funciona por HTTPS, así que no lo afecta el bloqueo de SMTP del plan gratuito.
- El servicio puede reiniciarse o correr en varias instancias: el `state` de OAuth, los
  códigos de un solo uso y los intentos de verificación se guardan en la **base de datos**.
- No se guardan archivos en el servidor: el PDF se genera y se envía directamente.
- Un servicio gratuito se suspende tras 15 min sin tráfico: dar tiempos de espera suficientes.

### Despliegue en Vercel (alternativa)

1. Crear **un proyecto por microservicio** e importar el repositorio.
2. En **Settings → Environments → Production → Branch Tracking**, seleccionar la rama del servicio
   y usar el **dominio de producción** (las direcciones de vista previa pueden pedir login).
3. Cargar las variables de entorno.
4. **Importante:** usar el **pooler en modo transaction (puerto 6543)** con `{ prepare: false }`.
   La aplicación toma el puerto de la variable `PORT`.

---

## 8. Tabla de endpoints

Todas las respuestas son **JSON**, excepto el PDF y las redirecciones de OAuth. La sesión viaja
en el encabezado `Authorization: Bearer <token>` (sin depender de cookies). El formato de error
es uniforme en los tres servicios: `{ "error": "mensaje", "detalles": [] }`.

### Microservicio de autenticación (`srv-autenticacion`)

| Método y ruta | Entrada | Resultado esperado |
|---|---|---|
| `POST /api/auth/registro` | `correo`, `password`, `nombre` | `201` y envío de la verificación. `409` si el correo ya existe. |
| `POST /api/auth/verificar` | `correo`, `codigo` | `200`. `400` si es inválido, ya se usó o venció. |
| `GET /api/auth/verificar` | `token` (query) | `200`. `400` si es inválido, ya se usó o venció. |
| `POST /api/auth/reenviar-verificacion` | `correo` | `200` (anula la verificación anterior). |
| `POST /api/auth/login` | `correo`, `password` | `200` con el token. `401` (mismo mensaje) para correo inexistente o clave errada. `403` si la clave es correcta pero la cuenta no está verificada. |
| `GET /api/auth/google` | — | Redirección a Google (Authorization Code). |
| `GET /api/auth/google/callback` | `code`, `state` | Regreso con el código de un solo uso. |
| `GET /api/auth/facebook` | — | Redirección a Facebook (Authorization Code). |
| `GET /api/auth/facebook/callback` | `code`, `state` | Regreso con el código de un solo uso. |
| `POST /api/auth/oauth/token` | `codigo` | `200` con el token. `401` si el código es inválido, ya se usó o venció. |
| `GET /api/auth/oauth/resultado` | `codigo` | `200` mostrando el código recibido (prueba sin la app). |
| `GET /api/auth/perfil` | Token | `200` con los datos de la cuenta, sin información sensible. |

### Microservicio de gestión de personal (`srv-gestion`) — todas exigen token

| Recurso | Endpoints |
|---|---|
| Personas | `GET /api/usuarios` · `GET /api/usuarios/:id` (con teléfonos y perfiles) · `POST /api/usuarios` · `PUT /api/usuarios/:id` · `DELETE /api/usuarios/:id` |
| Teléfonos | `GET /api/telefonos` · `GET /api/telefonos/usuario/:usuarioId` · `POST /api/telefonos` · `PUT /api/telefonos/:id` · `DELETE /api/telefonos/:id` |
| Redes sociales | `GET /api/redes-sociales` · `POST /api/redes-sociales` · `PUT /api/redes-sociales/:id` · `DELETE /api/redes-sociales/:id` |
| Perfiles sociales | `GET /api/perfiles-sociales` · `GET /api/perfiles-sociales/usuario/:usuarioId` · `POST /api/perfiles-sociales` · `PUT /api/perfiles-sociales/:redSocialId/:usuarioId` · `DELETE /api/perfiles-sociales/:redSocialId/:usuarioId` |

**Reglas de negocio del CRUD**

- El borrado de personas es **lógico** (`estado = 0`) y los listados muestran solo las activas.
- La **edad** se calcula en el servidor a partir de la fecha de nacimiento (no puede ser futura).
- Tipos de teléfono: `Celular`, `Fijo`, `Trabajo`, `Otro`.
- Una persona no puede tener dos perfiles en la misma red social (`409`).
- No se puede eliminar una red social que tenga perfiles asociados (`409`).

### Microservicio de reportes (`srv-reportes`)

| Método y ruta | Entrada | Resultado esperado |
|---|---|---|
| `GET /api/reportes/personas` | Token | `200` con el PDF. `401` sin token válido. `502`/`503` si gestión no responde. |

---

## 9. Patrones de diseño implementados

Se implementaron **más de tres patrones distintos**, todos usados en el funcionamiento real
(no en ejemplos aislados).

| Patrón | Servicio | Archivo(s) | Problema que resuelve | Justificación |
|---|---|---|---|---|
| **Strategy** | srv-autenticacion | `src/servicios/estrategias/EstrategiaCorreo.js`, `EstrategiaGoogle.js`, `EstrategiaFacebook.js` | Hay tres métodos de ingreso con reglas distintas | Cada método es una estrategia con la misma interfaz `iniciarSesion()`; agregar uno nuevo no toca el código existente. |
| **Factory Method** | srv-autenticacion | `src/servicios/estrategias/FabricaEstrategias.js` | Elegir la estrategia según el tipo pedido | `FabricaEstrategias.crear(tipo)` devuelve la estrategia correcta y desacopla al servicio del tipo concreto. |
| **Observer** | srv-autenticacion | `src/patterns/EventBus.js` + `src/index.js` | El registro no debe conocer el envío de correo | El `AuthService` emite `cuenta.registrada`; un observador suscrito dispara el correo de verificación. |
| **Singleton** | srv-autenticacion / srv-gestion | `src/config/db.js`, `src/patterns/logger.js` | Evitar múltiples pools/loggers | Una sola instancia del pool de conexiones y del logger compartida por toda la aplicación. |
| **Repository** | srv-gestion | `src/repositorios/*.js` | Aislar el SQL de la lógica de negocio | Cada recurso tiene su repositorio; los controladores no contienen SQL y los repositorios no conocen `req`/`res`. |
| **Chain of Responsibility** | srv-gestion | `src/patterns/CadenaValidacion.js` | Encadenar validaciones antes de operar | Cada validador es un eslabón que llama al siguiente; si falla, lanza `400` con los detalles del campo. |
| **Adapter / Mapper** | srv-gestion / srv-reportes | `src/patterns/Mapeador.js`, `src/servicios/AdaptadorPersonal.js` | Unificar formatos | Convierte filas de BD en modelos de dominio y la respuesta de gestión en filas internas uniformes. |
| **Facade** | srv-reportes | `src/servicios/ReporteFacade.js` | Orquestar un proceso complejo | `generarReporte()` consulta, adapta y dibuja el PDF detrás de una única llamada. |
| **Factory Method** | srv-reportes | `src/servicios/generadores/FabricaGeneradores.js` | Elegir el generador de reportes | Devuelve el generador adecuado según el tipo pedido (por defecto PDF). |
| **Decorator** | srv-reportes | `src/patterns/decoradorReintentos.js` | Añadir reintentos y medición a una llamada | Decora la llamada HTTPS a gestión con reintentos y tiempos sin modificar el cliente base. |

---

## 10. Reporte en PDF

- **Paquete de npm elegido:** [`pdfkit`](https://www.npmjs.com/package/pdfkit).
- **Instalación:** `npm install pdfkit` (queda declarado en `dependencies` del
  `package.json` de la rama `srv-reportes`).
- **Contenido del PDF:** título, fecha y hora de generación, correo de la cuenta que lo pidió,
  total de personas, y por cada persona activa: nombre completo, fecha de nacimiento, edad y
  ciudad; sus teléfonos (número, tipo y estado) y sus perfiles sociales (red y dirección).
  Quien no tenga teléfonos o perfiles aparece con el texto **“Sin registros”**. Incluye
  paginación **“Página X de Y”**, tildes y eñes correctas, y ningún texto cortado ni superpuesto.
- **Encabezados:** `Content-Type: application/pdf` y
  `Content-Disposition: attachment; filename="reporte_personas_AAAA-MM-DD.pdf"`.
- Se genera en memoria y se envía directamente (no se guardan archivos en el servidor).

---

## 11. Colección de Postman

Archivo: `postman/coleccion.json` (importar en Postman como *Collection v2.1*).

- Variables: `authUrl`, `gestionUrl`, `reportesUrl`, `token`, `correo`, `password`, `codigo`.
- La petición **“Login (correo)”** guarda automáticamente el JWT en la variable `token`.
- Incluye **casos correctos** (registro, login, CRUD, reporte) y **casos de error**
  (`400`, `401`, `403`, `409`).

---

## 12. Cuenta de prueba

Se dispone de una cuenta **ya verificada** para la revisión en clase.

Según lo exige la especificación, sus credenciales (correo y contraseña) se entregan
al instructor **por un medio privado** y, por lo tanto, **no se escriben en el repositorio**.

La cuenta queda creada al ejecutar `parametrization/authentication.sql` (con su hash y su sal),
así que está lista para usarse una vez cargado el script.

> Si se prefiere partir de cero, también puede registrarse una cuenta nueva desde
> `POST /api/auth/registro` y verificarla con el código que llega por correo.

---

## 13. Entregables y evidencias

- [x] Repositorio Git con las cuatro ramas (`main`, `srv-autenticacion`, `srv-gestion`, `srv-reportes`).
- [x] Código de cada microservicio en su rama, con `.env.example` y `.gitignore`.
- [x] `README.md` (este documento).
- [x] Scripts SQL de PostgreSQL para los dos esquemas, con datos de ejemplo ficticios.
- [x] Colección de Postman con casos correctos y de error.
- [x] PDF de ejemplo del sistema (`docs/reporte_ejemplo.pdf`).
- [ ] Capturas en `docs/evidencias/`: despliegue de cada servicio con su rama, registro y correo
      de verificación recibido, ingreso con Google, ingreso con Facebook, una operación de cada
      recurso, errores controlados y reporte descargado (sin secretos visibles).
- [ ] Direcciones públicas de los tres servicios desplegados (sección 2).

### Antes de la revisión en clase

1. Comprobar que el proyecto de Supabase **no esté pausado**.
2. Abrir la dirección de cada servicio para **activarlo** (Render suspende tras 15 min).
3. Cambiar `APP_REDIRECT_URL` al **enlace profundo** de la app (p. ej. `miapp://auth`).
4. Tener a mano las cuentas de Google, Facebook y correo.

---

## 14. Tecnología

- Node.js 20.12+ y Express.
- PostgreSQL en **Supabase** con el paquete **`postgres`** (consultas con parámetros).
- Supabase se usa **solo como base de datos** (sin Supabase Auth: el registro, la verificación,
  el ingreso con Google y Facebook y el JWT los implementa el proyecto).
- **CommonJS** en todos los servicios.
- `jsonwebtoken` (HS256), `@emailjs/nodejs`, `pdfkit`, `cors`, `dotenv`.
