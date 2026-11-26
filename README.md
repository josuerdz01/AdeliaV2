# ADELia V2 · Un pequeño descubrimiento

Webapp para explorar, experimentar y explicar. Conserva las imágenes, colores y tipografías del demo de UniconHub, con una implementación React y un backend Node independiente.

Consulta [ESTADO.md](ESTADO.md) para ver lo implementado, los ajustes en curso y los pendientes de la conversación.

## Ejecutar

Node 24 recomendado; mínimo Node 22.16. pnpm 11.

```sh
pnpm install
pnpm dev
```

La app abre en `http://127.0.0.1:4173`. Empieza en el onboarding, sin pedir una cuenta. El inicio de sesión y el registro solo están disponibles en Mi perfil.

El servidor admite `OPENAI_API_KEY` y `OPENAI_MODEL` desde el entorno. También lee un archivo local ignorado `.env.local`, o la ruta indicada por `ADELIA_ENV_FILE`, para reutilizar una configuración existente sin copiar la clave. La clave nunca llega al frontend. `.env.example` documenta las variables sin credenciales.

## Stack y estructura

- React, TypeScript, Vite, Tailwind y React Router.
- Node, Express, SQLite nativo de Node y WebSocket.
- OpenAI Responses API con JSON Schema estricto para el análisis inicial y la revisión independiente del razonamiento.
- Escena de foco y apagador recuperada de ADELia V1 con React Three Fiber/Drei. SVG para fracciones; Three.js, ley de Snell y dispersión aproximada para óptica, cargados bajo demanda.
- Fuentes Fredoka y Plus Jakarta Sans alojadas localmente.

`src/pages` compone las vistas; `src/components` contiene controles y experiencias reutilizables; `src/lib` conecta API, estado y sincronización; `shared` concentra contenido y contratos; `server` aplica autorización, persistencia y análisis. `src/tokens.css` es la colección de colores, fuentes, radios, espaciado y movimiento.

## Flujos

1. Bienvenida → selección de perfil → Conozcámonos mejor (las seis pantallas originales) → dos reactivos y explicación → ruta sugerida.
2. El análisis combina preferencias declaradas con dos reactivos y una explicación. Es una orientación inicial, no una prueba de dominio general. Si OpenAI falla se muestra el error y se permite explorar sin presentar un análisis simulado.
3. Descubre tiene desplazamiento vertical con encaje por tema, botones y teclado. Los guardados viven en Mi perfil.
4. Fracciones permite convertir 3/4 y 1/6 a doceavos, construir una representación y responder un reto. Para marcar la lección como completada se requiere acertar un segundo ejercicio con cantidades diferentes. Una explicación breve, imprecisa o vacía no bloquea el acierto. OpenAI puede revisar el razonamiento por separado y proponer una mejora; si falla, el acierto sigue registrado.
5. «Un foco, dos estados» conserva la escena 3D y el sonido opcional de V1. Explorar → predecir tres cambios → cambiar la regla de los símbolos. La transferencia se registra en Lógica y reglas.
6. Mi perfil conserva intentos, lecciones completadas, guardados, tamaño de texto y acceso opcional a la cuenta.
7. ADELia Aula permite crear grupos, consultar señales por alumno y por grupo, revisar lecciones completadas y dirigir proyecciones.

## Datos del aula

El grupo de demostración está identificado y contiene alumnos ficticios. Los grupos creados por el usuario comienzan vacíos. Los estudiantes se unen mediante un código desde Mi perfil, y solo el propietario puede consultar los datos de ese grupo.

La señal «Reforzar» se deriva del último intento de una habilidad: respuesta incorrecta o dos o más pistas. «En progreso» describe una observación; no certifica dominio. La explicación se registra y puede recibir una observación con IA que no altera el acierto ni los indicadores del grupo. Los puntos de participación del proyector no alteran el avance individual.

Las cuentas usan contraseñas con scrypt y sesiones HttpOnly. El registro conserva el progreso del invitado. Este MVP no incluye verificación de correo ni recuperación de contraseña. No se deben usar datos reales de menores en el grupo de demostración.

## Modo proyección

Desde Aula, prepara una dinámica y abre la pantalla en otra ventana. Conserva el controlador en tu dispositivo. El proyector recibe el estado por WebSocket y reconecta si se pierde la conexión; el servidor incorpora la respuesta y su explicación al estado público solo después de revelarla.

Para conectar dos dispositivos, ambos deben poder alcanzar el servidor Node. En una red local, inicia con `HOST=0.0.0.0` y abre la IP del equipo servidor. Un despliegue HTTPS permite usarlo por Internet. El código del proyector da acceso a la pantalla pública de esa dinámica, no al panel privado del docente.

## Verificación y producción

```sh
pnpm test
pnpm build
pnpm start
```

La suite comprueba aislamiento entre docentes, persistencia de intentos, transferencia en fracciones, acceso a cuentas, sincronización y ocultación de respuestas, contratos de OpenAI y cálculo óptico.

El build produce `dist/client` y `dist/server/index.js`; Node sirve ambos desde un solo proceso. Hay un Dockerfile para un servidor Node con volumen persistente `/data`. Configura `OPENAI_API_KEY` como secreto, `DATABASE_PATH` en almacenamiento persistente y `COOKIE_SECURE=true` cuando sirvas mediante HTTPS. La aplicación usa una única instancia Node/SQLite; varias réplicas requerirían base compartida y distribución de eventos.

En producción, configura las variables en el servicio que ejecuta Node. `ADELIA_ENV_FILE` es una comodidad local; una ruta de tu computadora no estará disponible en el servidor.

| Variable | Configuración de producción |
| --- | --- |
| `OPENAI_API_KEY` | Clave como secreto del backend, sin comillas envolventes ni prefijo `VITE_`. |
| `OPENAI_MODEL` | `gpt-4.1-mini`, o el modelo compatible configurado en tu proyecto. |
| `NODE_ENV` | `production`. |
| `HOST` | `0.0.0.0`. |
| `PORT` | Puerto asignado por el proveedor; por defecto `4173`. |
| `DATABASE_PATH` | Ruta en un volumen persistente; en Docker, `/data/adelia.sqlite`. |
| `COOKIE_SECURE` | `true` al servir por HTTPS. |

Comprueba `/api/health`: `ok: true` confirma que el servidor responde y `aiAvailable: true` indica que hay una clave configurada. Para comprobar también su validez, prueba el análisis o una explicación en la app.

El contrato del análisis inicial se genera desde el esquema Zod del servidor: los límites de texto y listas enviados a OpenAI son los mismos que se validan al guardar. Una salida inválida del proveedor devuelve `502` con `code: AI_INVALID_RESPONSE`; un `400` con `fields` indica datos de entrada inválidos. Los errores de IA conservan la ruta anterior y liberan el cupo para reintentar. Los registros `[adelia:ai]` incluyen el código, el estado del proveedor y, cuando existe, su identificador de solicitud; no registran la clave ni las respuestas del estudiante.

Si actualizas el backend, reinicia o vuelve a desplegar el proceso Node: la recarga de Vite solo actualiza el frontend. Los códigos distinguen límite temporal (`AI_RATE_LIMITED`), saldo o cuota (`AI_QUOTA_EXCEEDED`), autenticación (`AI_AUTHENTICATION_FAILED`), configuración (`AI_CONFIGURATION_ERROR`), tiempo de espera (`AI_TIMEOUT`) y conexión (`AI_CONNECTION_FAILED`).

El manifiesto web está incluido. Esta versión necesita conexión al backend para iniciar sesión, sincronizar datos y analizar con OpenAI; no promete funcionamiento completo sin conexión.

## Procedencia visual

Los assets se recuperaron del sitio de referencia suministrado por el usuario. `public/assets/provenance.json` registra su origen. Las imágenes se conservan; los componentes e interacciones fueron reconstruidos. Los colores y las fuentes se verificaron contra los estilos del original.

## Para el pitch

Mostrar un solo recorrido: error de fracciones → piezas del mismo tamaño → explicación → reto nuevo → evidencia para el profesor → discusión proyectada. Separar ejemplos de actividad real y no atribuir impacto educativo medido a una demostración de producto.
