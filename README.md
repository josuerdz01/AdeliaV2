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

El servidor admite `OPENAI_API_KEY`, `OPENAI_DIAGNOSTIC_MODEL` y `OPENAI_TUTOR_MODEL` desde el entorno. También lee un archivo local ignorado `.env.local`, o la ruta indicada por `ADELIA_ENV_FILE`, para reutilizar una configuración existente sin copiar la clave. La clave nunca llega al frontend. `.env.example` documenta las variables sin credenciales.

## Stack y estructura

- React, TypeScript, Vite, Tailwind y React Router.
- Node, Express, SQLite nativo de Node y WebSocket.
- OpenAI Responses API con JSON Schema estricto para el análisis inicial y la revisión independiente del razonamiento.
- Escena de foco y apagador recuperada de ADELia V1 con React Three Fiber/Drei. SVG para fracciones; Three.js, ley de Snell y dispersión aproximada para óptica, cargados bajo demanda.
- Fuentes Fredoka y Plus Jakarta Sans alojadas localmente.

`src/pages` compone las vistas; `src/components` contiene controles y experiencias reutilizables; `src/lib` conecta API, estado y sincronización; `shared` concentra contenido y contratos; `server` aplica autorización, persistencia y análisis. `src/tokens.css` es la colección de colores, fuentes, radios, espaciado y movimiento.

## Flujos

1. Bienvenida → selección de perfil → accesibilidad → etapa educativa → materias y elección inicial → formato de actividad y lectura → dos ejercicios de la materia y etapa elegidas → explicación → ruta sugerida. El progreso se cuenta de forma continua en nueve pasos; se eliminó la pantalla intermedia «Tu aventura comenzará».
2. El análisis combina preferencias declaradas con dos reactivos y una explicación. Es una orientación inicial, no una prueba de dominio general. Si OpenAI falla se muestra el error y se permite explorar sin presentar un análisis simulado.
3. Descubre muestra datos curiosos independientes del catálogo, con etiquetas para abrir ejercicios relacionados. Conserva el desplazamiento vertical con encaje por tema, botones y teclado. Selecciona seis tarjetas por tanda según intentos recientes, temas por reforzar, actividades por completar, intereses y señales de exploración. Cada tercer espacio favorece explorar otros temas; un acierto posterior sustituye el error anterior. Al final se puede actualizar la selección. Los guardados viven en Mi perfil.
4. Fracciones permite convertir 3/4 y 1/6 a doceavos, construir una representación y responder un reto. Para marcar la lección como completada se requiere acertar un segundo ejercicio con cantidades diferentes. La explicación es obligatoria, escrita o dictada; una explicación breve o imprecisa no elimina el acierto lógico. OpenAI revisa el razonamiento por separado, tanto al acertar como al equivocarse. En una respuesta incorrecta ofrece una observación y una minilección con una pregunta para reintentar, sin revelar la respuesta final. Si falla el servicio, el intento se conserva y las pistas se identifican como guía.
5. «Un foco, dos estados» conserva la escena 3D y el sonido opcional de V1. Explorar → predecir tres cambios → cambiar la regla de los símbolos. La transferencia se registra en Lógica y reglas.
6. Mi perfil conserva intentos, lecciones completadas, guardados, tamaño de texto y acceso opcional a la cuenta. Revisar el punto de partida abre directamente el cuestionario con las preferencias guardadas. El acceso destacado a ADELia Aula está al principio del perfil.
7. ADELia Aula permite crear grupos, consultar señales por alumno y por grupo, revisar lecciones completadas y dirigir proyecciones.

## Accesibilidad y voz

El primer paso del cuestionario permite elegir presentación habitual, baja visión o uso sin apoyo visual. La pregunta de lectura con voz y dictado está oculta en el cuestionario; ambos ajustes siguen disponibles en Mi perfil. Elegir lector de pantalla no activa automáticamente la voz de ADELia. Dictar y escuchar son preferencias independientes. La voz está desactivada por defecto y su API exige la preferencia guardada. Los apoyos se guardan antes de continuar y se pueden editar en Mi perfil. Los perfiles anteriores reciben valores por defecto sin perder sus datos.

Baja visión amplía el texto y aumenta el contraste. El modo sin apoyo visual ofrece descripciones y controles por teclado para el foco y el prisma, sin depender del lienzo 3D. Fracciones mantiene etiquetas y una lectura de su estado. Los ejercicios, las pistas, el cuestionario y la retroalimentación registran sus textos para el altavoz del encabezado. Solo se prepara y muestra la voz si se eligió escuchar; no requiere un perfil de discapacidad.

La evaluación ofrece dos ejercicios propios por cada combinación de las tres etapas (Primaria, Secundaria y Preparatoria) y las tres materias (Matemáticas, Español y Ciencias). Si se eligen varios intereses, el estudiante indica con cuál empezar. El servidor valida la materia y las dos respuestas, calcula los aciertos con el catálogo compartido y envía únicamente esa evidencia al análisis. La ruta comienza con actividades de la materia evaluada; los apoyos modifican su presentación sin desviar al estudiante a otra materia. Los perfiles y peticiones anteriores conservan compatibilidad. Completar una actividad actualiza la recomendación al siguiente paso pendiente. Las preferencias no se usan para inferir menor capacidad ni para cambiar aciertos.

El dictado graba al pulsar el micrófono y transcribe al detenerlo, usando `MediaRecorder` y OpenAI `gpt-transcribe` desde el servidor. Admite WebM, MP4 (Safari), Ogg y WAV; cada grabación dura como máximo un minuto y el endpoint limita el audio a 6 MB. Solo funciona con la preferencia de dictado guardada. El audio se procesa en memoria y se envía a OpenAI; no se guarda en disco en ADELia. Ante un error de conexión se puede reintentar la misma grabación. Cambiar de pantalla o desactivar el apoyo cierra el micrófono y cancela la petición. Si no hay grabación/API disponible, se usa el reconocimiento del navegador conservando las palabras provisionales, con salida de espera y errores recuperables. Siempre se revisa el texto antes de enviar la respuesta. La integración sigue la [documentación oficial de transcripción](https://developers.openai.com/api/docs/guides/speech-to-text).

La lectura usa OpenAI Realtime con `gpt-realtime-2.1-mini` y la voz `marin`, con indicaciones para leer en español de México. El texto se envía al backend y a OpenAI; esta función no captura audio. El control está fijo y discreto en el encabezado; dentro de una ventana se ubica en su propio encabezado. No se muestran botones de escucha entre el contenido. La interfaz identifica la voz de IA. Si OpenAI no responde o el navegador no puede reproducirla, se intenta la voz del dispositivo y se indica ese cambio. Se puede detener también durante la preparación. Cambiar de pantalla detiene la reproducción; la preparación en segundo plano conserva el audio para futuras lecturas. Desactivar la voz cancela la cola y las solicitudes.

Las explicaciones de los ejercicios son obligatorias y se validan también en el servidor, incluyendo transferencia. Se acepta texto breve; la IA revisa la coherencia por separado. Las acciones de los ejercicios están integradas debajo de la explicación, sin barra flotante. Los CTA de resultados y los pies de las hojas permanecen visibles; los campos conservan al menos 16 px y no se bloquea el zoom manual.

Queda validar con lectores de pantalla, micrófonos y dispositivos físicos de la presentación. Consulta ESTADO.md para las comprobaciones pendientes.

## Personalización de Descubre

La selección se calcula en el servidor, por sesión de estudiante, sin una llamada a IA. Combina el último intento de cada tema y su habilidad con intereses, guardados, aperturas y tarjetas vistas durante al menos 2.5 segundos con la pestaña visible. Las vistas se deduplican por tanda y no crean intentos, aciertos ni progreso. Los apoyos de accesibilidad no alteran el orden por capacidad.

El banco tiene 65 curiosidades independientes: 17 anteriores y 48 nuevas sobre situaciones cotidianas, con fuentes primarias consultables. Los ocho ejercicios siguen disponibles como actividades relacionadas. Las 48 tarjetas de vida cotidiana tienen una ilustración propia adjunta por el usuario, optimizada a WebP y vinculada por ID en `DISCOVERY_IMAGES` de `shared/daily-facts.ts`. El mapa y la procedencia están en `public/assets/discovery-images.json`.

El feed carga lotes de seis por cursores privados. Cada vuelta conserva un orden estable y recorre el banco sin repetir ítems; al agotarlo, prepara otra vuelta con una selección nueva. Solicita más contenido cuando quedan tres tarjetas, mantiene la tarjeta actual al añadir resultados y permite reintentar un fallo de red. El scroll conserva el encaje y el texto ampliado puede aumentar la altura. La ventana retiene hasta 72 tarjetas; al retirar las antiguas se conserva el ancla visual y la numeración absoluta. No se promete contenido único ilimitado: la continuidad mezcla de nuevo el banco revisado.

La actividad por curiosidad se guarda en SQLite, se deduplica por vuelta/ítem y se mantiene aislada por usuario. Precargar tarjetas no cuenta como vista; la vista requiere 2.5 segundos con la pestaña visible. Los guardados de curiosidades son independientes de los ejercicios y vuelven a abrir el ítem elegido desde Mi perfil. Las claves de eventos se conservan hasta 2 000 por estudiante y las selecciones caducan a las 48 horas. Véase `DESCUBRE.md` para ampliar contenido y sustituir imágenes.

La lectura conserva una caché temporal de audio por usuario en el servidor (hasta 24 MB en total), limita concurrencia y solicitudes, y evita repetir la llamada al escuchar el mismo texto. El navegador conserva hasta 24 audios en memoria y hasta 40 en CacheStorage, por perfil. El servidor conserva audio por usuario en `speech-cache` junto al archivo SQLite, con un máximo de 128 MB en disco y 24 MB en memoria. La cola prepara las secciones y las dos próximas preguntas del formulario sin reproducirlas. La primera generación de un texto nuevo sigue dependiendo de la red; la precarga no garantiza latencia cero.

## Datos del aula

La presentación precarga alumnos ficticios y actividad para recorrer el panel. La interfaz omite las etiquetas y avisos de demostración solicitados; el backend conserva la clasificación interna y el aislamiento por propietario. La creación de grupo de la interfaz usa `/presentation/group` y precarga sus miembros. `/classrooms` conserva la creación de grupos vacíos. Los estudiantes se unen mediante un código desde Mi perfil, y solo el propietario puede consultar los datos de ese grupo.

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
| `OPENAI_DIAGNOSTIC_MODEL` | Por defecto `gpt-6-luna`, con razonamiento `none` y salida estructurada. |
| `OPENAI_TUTOR_MODEL` | Por defecto `gpt-6-luna`, independiente del diagnóstico. |
| `OPENAI_SPEECH_MODEL` | Opcional: `gpt-realtime-2.1-mini`, independiente del modelo de análisis. |
| `OPENAI_SPEECH_VOICE` | Opcional: `marin`. |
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

## Presentación: cuenta, grupos y notificaciones

Los formularios de cuenta y grupo traen valores de presentación desde `shared/presentation.ts`. Sus rutas `/api/presentation/*` operan sobre la sesión actual: no permiten acceder a la cuenta ni a los grupos de otra persona. El acceso conserva el progreso y usa una dirección `adelia.example` propia de esa sesión. Los endpoints de autenticación convencional siguen disponibles si se cambian los valores del formulario.

El centro de notificaciones vive dentro de la app, con estado leído persistente y aislado por usuario. Incluye ruta preparada, retos correctos, cuenta y grupo; repetir un intento con el mismo identificador no duplica su aviso. No solicita permisos del sistema ni envía notificaciones push.

El menú docente incluye resumen, alumnos, lecciones y proyección. El reporte de cada alumno muestra días con intentos, actividad de los últimos siete días, aciertos por habilidad, pistas y pasos recientes, además de vistas y aperturas desde Descubre. Los días se agrupan en la zona `America/Mexico_City`. No se calcula tiempo de uso ni dominio a partir de vistas.

## Comparación de latencia de IA

En una comparación local con las mismas entradas, `gpt-4.1-mini` tardó 3.34 s en diagnóstico y 1.42 s en revisión; `gpt-6-luna` tardó 2.56 s y 1.34 s. Se validaron después cuatro combinaciones de aciertos en diagnóstico (2.40–3.40 s) y tres explicaciones de tutor, incluidas una no relacionada y dos coherentes (0.89–1.82 s). Todas cumplieron el resultado esperado y el contrato. Es una muestra de comprobación, no una garantía de latencia o calidad general. El acierto continúa calculándose de forma determinista; el modelo redacta la orientación y revisa la explicación.

## Revisión de header, dictado e imágenes · 26 de noviembre

El header comparte una sola marca y los controles de voz/notificaciones dentro de su fila. La campana abre el componente Modal en variante sheet; muestra las tres notificaciones más recientes y empieza con bienvenida, punto de partida y curiosidad. La lectura se conserva por sesión de usuario. Los avisos de actividad siguen registrándose y sustituyen a los más antiguos en la vista.

Se integraron las 20 imágenes adjuntas, optimizadas de 27.2 MB a 5.9 MB, en bienvenida, roles, inicio, mundos, guía, ejercicios, aula y variantes de Descubre. Los originales de referencia se conservan; los recursos actuales y su procedencia están en `public/assets/provenance.json`. Las imágenes de órbitas y cine ilustran curiosidades relacionadas; no crean laboratorios inexistentes.

## Iconos de la app

La marca usa el pingüino adjunto por el usuario, separado del avatar del tutor. `public/icons` contiene el original cuadrado, PNG de navegador, Apple Touch y manifest, además de una variante maskable con margen seguro. `public/favicon.ico` incluye 16/32/48 px y `public/apple-touch-icon.png` es la alternativa de raíz para iOS. Las etiquetas de `index.html` siguen la [configuración de web apps de Apple](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/ConfiguringWebApplications/ConfiguringWebApplications.html) y el manifest declara los [iconos y sus propósitos](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/icons).

## Catálogo y experiencia de exploración

El catálogo reúne 18 ejercicios. Diez son nuevos, uno por categoría del perfil: Matemáticas (balanza), Ciencia (sombras), Historia (línea del tiempo), Arte (mezcla de pinturas), Geografía (mapa), Deportes (proporción de aciertos), Entretenimiento (ritmo), Tecnología (instrucciones para un robot), Lectura (pistas de una historia) y Lógica (dos condiciones para abrir un puente). Conservan la pregunta de cuatro opciones, explicación obligatoria, pistas, retroalimentación, guardados y progreso del sistema actual. Los modelos interactivos tienen descripciones que cambian con los controles y admiten teclado.

Labs muestra el catálogo completo. La búsqueda en `shared/lab-search.ts` combina nombre, tema, categoría y texto, ignora tildes y mayúsculas y propone coincidencias por sinónimos o una letra de diferencia. «IA» e «inteligencia artificial» remiten al ejercicio del robot. Las sugerencias son locales: no se presenta una búsqueda generada por IA ni se realizan llamadas nuevas al proveedor. Una búsqueda sin relación conocida muestra un estado vacío y permite volver al catálogo. Búsqueda y categoría se conservan en la URL. La ruta inicial mantiene sus ocho pasos de aprendizaje existentes; los ejercicios nuevos están disponibles en Labs y la ruleta.

La ruleta incluye las diez categorías con emojis. Elige una categoría y luego uno de sus ejercicios al azar, alinea el resultado con el indicador y muestra la tarjeta reutilizada del catálogo. `ActionDock` comprueba si la navegación está visible: las acciones flotan sobre ella; sin navegación quedan pegadas al borde inferior a todo lo ancho. El paso final del perfil usa una ilustración SVG, temas con emojis y tarjetas de preferencias. Descubre reduce el espacio de información y coloca el guardado sobre la imagen, conservando el texto completo, las fuentes y los ejercicios relacionados.

Verificación de esta ampliación: 59 pruebas automatizadas, compilación de cliente y servidor, y revisión renderizada a 390 y 1440 px. Se probaron los controles de las diez actividades nuevas, prisma, foco, fracciones, búsqueda por IA, resultado de ruleta, perfil visual y CTA móvil. Los proveedores de IA se verificaron con los dobles de la suite; esta ampliación no ejecutó llamadas reales nuevas a OpenAI.

## Identidad de la guía y ventanas del perfil

Usar siempre el pingüino aprobado con birrete y moño, sin cabello. La referencia compartida está en `src/lib/brand.ts`; no reutilizar `penguin_tutor_avatar.png`, la variante anterior con cabello. La marca y los iconos de instalación ya usan la identidad aprobada.

Biblioteca y Accesibilidad y aprendizaje se abren desde Mi perfil en las hojas modales de la app. La biblioteca conserva pestañas para completadas y guardados, incluidas las curiosidades. Los cambios de accesibilidad se guardan explícitamente; cancelar o cerrar descarta el borrador local. El buscador de Labs muestra el foco en el contenedor completo.

## Portadas definitivas de Labs

Las ocho portadas que usaban SVG (foco, balanza, sombras, brújula, tiros, ritmo, robot y puentes) usan ahora los adjuntos del usuario en WebP. Las referencias viven en el catálogo compartido y se reutilizan en Labs, ruleta y biblioteca. `public/assets/lab-images.json` registra la correspondencia por ID, archivos originales, dimensiones y hashes. Las imágenes conservan su resolución y composición; el conjunto pasa de 11.4 MB a 647 KB.

## Navegación estable y limpieza de código

Las pantallas principales aparecen directamente al cambiar de pestaña. La transición del indicador de navegación y las animaciones de controles permanecen independientes del contenedor de la página, para no ocultar el contenido ni transformar el marco de las acciones fijas. El scroll y el destino del enlace para saltar al contenido se preparan juntos antes de pintar cada ruta.

Las notificaciones pertenecen a la sesión mediante `NotificationsProvider`: se conservan al navegar y se actualizan con la actividad, al cambiar de perfil y al abrir la campana. Las peticiones anteriores se cancelan y el estado de otra cuenta no se muestra. Los contextos de aplicación y voz mantienen referencias estables para evitar renders provocados únicamente por una notificación temporal o un cambio de ruta.

TypeScript comprueba `noUnusedLocals` y `noUnusedParameters` durante `pnpm check` y `pnpm build`. Se retiraron 19 importaciones sin uso, el manejo duplicado del scroll y 130 selectores obsoletos de versiones anteriores de onboarding, voz, perfil y Aula. Las clases construidas dinámicamente conservan sus reglas.


## Bienvenida, retroalimentación y vista móvil · 28 de noviembre

La bienvenida es un carrusel de tres tarjetas con gesto táctil, arrastre de ratón, flechas del teclado, indicadores y botón de avance. Conserva las ilustraciones y tokens de ADELia. El bloque verde del cuestionario explica la acción de cada pantalla; accesibilidad añade iconos y tres tarjetas en escritorio. «Recordar mis respuestas» comienza abierto.

En escritorio, el botón de móvil de la esquina alterna entre la vista normal y un viewport móvil de 390 px. La app conserva el mismo documento al cambiar el ancho, de modo que las explicaciones escritas y los laboratorios no se reinician. La dirección sigue la navegación interna y se mantienen micrófono y pantalla completa. En pantallas pequeñas no se muestra el botón.

Labs ofrece solo los 13 ejercicios interactivos. Las cinco actividades de lectura siguen disponibles en las rutas de aprendizaje y en otros recorridos de la app.

Referencia de producto: [cómo enseña Brilliant](https://brilliant.org/about/). Se tomaron como referencia la participación activa y el feedback específico según la respuesta: Labs prioriza la manipulación y la nueva retroalimentación señala un punto concreto, explica brevemente la idea y propone un siguiente paso. Se conserva la identidad y el contenido propios de ADELia.

La configuración local puede contener `ADELIA_ENV_FILE` como referencia a un archivo existente autorizado. El cargador resuelve la referencia después de leer `.env.local` y solo importa los ajustes de OpenAI de ese archivo: no modifica el puerto ni la base de datos de ADELia V2. No es necesario duplicar la clave.


## Etapas escolares y laboratorios inmersivos · 28 de noviembre

La experiencia se dirige a Primaria, Secundaria y Preparatoria. Inicio, Labs, ruleta, Descubre y Aula usan únicamente Matemáticas, Español y Ciencias como materias. Los perfiles anteriores conservan su orientación y progreso; sus categorías se adaptan a las tres materias y una etapa fuera del alcance se vuelve a elegir en el cuestionario.

El paso «¿Cómo quieres leer y responder?» está oculto. La pregunta sobre cómo empezar muestra formatos reales y la cantidad de actividades disponibles en la materia: experimentar en un laboratorio, leer y responder preguntas o resolver retos con pistas. La recomendación inicial respeta la materia y, cuando se elige laboratorio o lectura, prioriza ese formato.

El diagnóstico contiene 18 preguntas: dos por cada combinación de materia y etapa. Cada una presenta un título breve, la situación completa, la pregunta y las cuatro opciones, en ese orden. El servidor evalúa exactamente las preguntas de la etapa seleccionada y genera las fortalezas a partir de esos aciertos.

Los trece laboratorios abren con un área inmersiva que ocupa al menos el viewport. Los controles y la observación del modelo aparecen primero, con una invitación específica a actuar. «Entender lo que pasó» lleva a la explicación debajo del experimento y el reto continúa después. El botón de pantalla completa usa la capacidad del navegador cuando está disponible; salir conserva el estado del modelo. Las actividades de lectura mantienen su composición habitual.

## Integración de tres laboratorios · 28 de noviembre

Se incorporaron los ejercicios de `diorama-fracciones`: fracciones con dos pasteles y una charola, balanza con pesas que se quitan y devuelven, y robot en un plano cartesiano. Conservan las materias escolares y la vista inmersiva de `main`, la evaluación en el servidor y el reto de transferencia de fracciones. Las escenas 3D se cargan bajo demanda y ofrecen controles de teclado y respaldo 2D; `?modo=2d` permite abrir ese respaldo directamente.

Verificación: 95 pruebas automatizadas aprobadas y compilación de cliente y servidor. Revisión en navegador de las tres escenas a 1440 y 390 px, controles de teclado, los tres respaldos 2D y registro de aciertos con la IA desactivada en un servidor local de prueba. La revisión no incluye dispositivos físicos ni una nueva validación de OpenAI.

## Control de demostración en escritorio

En la esquina superior derecha, el selector permite elegir Fracciones (Secundaria) o El misterio de la caja (Preparatoria). Play comienza en la selección de perfil, elige estudiante, completa el cuestionario y escribe las explicaciones. Se detiene antes de «Preparar mi ruta». Otro Play activa ese botón real y pausa al mostrar el resultado; el siguiente abre el ejercicio elegido desde la ruta y automatiza el laboratorio. Se pausa nuevamente antes de comprobar la idea. Fracciones también permite automatizar el reto de transferencia.

Pausa detiene las acciones pendientes; intervenir con ratón, teclado o rueda también pausa la demo. Puedes navegar libremente y retomar con Play. Replay reinicia el caso seleccionado desde el perfil de estudiante. El control permanece fuera del iframe del prototipo y se oculta por debajo de 980 px. No modifica las reglas, el diseño de las pantallas, las recomendaciones ni las llamadas normales a IA: utiliza los controles existentes y conserva sus efectos habituales sobre el perfil y el progreso.

Verificado con los dos casos en navegador, escritura progresiva, pausa/reanudación, Replay, generación manual seguida de navegación libre, prácticas de ambos laboratorios y reto de transferencia. Las pruebas de navegador usaron un servidor local con IA simulada; no se ejecutaron llamadas nuevas a OpenAI para esta revisión.
