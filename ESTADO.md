# ADELia V2 · Avances y pendientes

Actualizado: 26 de noviembre de 2026. Final: sábado 28 de noviembre.

Esta lista reúne las solicitudes de la conversación. Una casilla marcada significa implementado; las comprobaciones y límites se indican al final. Las recomendaciones están separadas de lo solicitado.

## Implementado

### Proyecto y arquitectura

- [x] Crear un repositorio nuevo: `josuerdz01/AdeliaV2`.
- [x] Frontend con React, TypeScript, Vite y Tailwind.
- [x] Backend en Node con Express, SQLite y WebSocket.
- [x] Mantener la primera versión como referencia y recuperar sus recursos sin modificarla.
- [x] Centralizar colores, tipografías, radios, espaciado y movimiento en `src/tokens.css`.
- [x] Separar páginas, componentes, API, estado y contenido compartido.
- [x] Abrir una vista local para revisar el proyecto: `http://127.0.0.1:4173`.

### Identidad visual y navegación

- [x] Recuperar las imágenes originales del sitio de referencia.
- [x] Usar las fuentes originales: Fredoka y Plus Jakarta Sans, alojadas localmente.
- [x] Recuperar la paleta original y sus colores de selección.
- [x] Rehacer la selección de perfil con las dos tarjetas verticales, imágenes, proporciones y botones circulares de la referencia.
- [x] Recuperar las seis pantallas originales de «Conozcámonos mejor», sus opciones y la selección morada con texto blanco.
- [x] Navegación con indicador animado inspirado en Water Wiki, sin liquid glass.
- [x] Integrar Morphicons en navegación, selección, controles y estados de IA/conexión.
- [x] Quitar Guardados de la navegación principal; conservarlos dentro de Mi perfil.
- [x] Mantener Mi perfil en la navegación principal.

### Entrada, perfil e IA

- [x] Comenzar con bienvenida y onboarding, sin exigir inicio de sesión.
- [x] Hacer accesible el inicio de sesión y registro desde Mi perfil.
- [x] Conservar el avance del invitado al registrar una cuenta.
- [x] Mostrar el inicio de sesión en una hoja modal que entra desde abajo, siguiendo la interacción de Water Wiki.
- [x] Usar OpenAI desde el backend para el análisis inicial, reutilizando la configuración autorizada sin subir la clave al repositorio.
- [x] Separar preferencias declaradas y evidencia de dos reactivos; no presentarlas como diagnóstico general.
- [x] Mostrar un loader de IA animado durante el análisis real.
- [x] Mostrar errores de conexión con IA y permitir continuar explorando sin inventar un análisis.
- [x] Consultar intentos, lecciones completadas y guardados desde Mi perfil.

### Descubrimientos y ejercicios

- [x] Crear Descubre como un feed vertical por tema con encaje al desplazarse, animación, botones y teclado.
- [x] Utilizar las imágenes del sitio en las tarjetas del feed.
- [x] Fracciones: manipular representaciones, convertir a piezas del mismo tamaño y comprobar la suma visualmente.
- [x] Incorporar un segundo reto de fracciones para comprobar transferencia.
- [x] Integrar el ejercicio del foco de la primera versión: escena 3D, apagador, estados, secuencia y sonido opcional.
- [x] Adaptar el foco a V2 con predicción de tres cambios y un reto con una regla nueva para los símbolos.
- [x] Integrar óptica con prisma 3D, ángulo y materiales ajustables.
- [x] Incorporar preguntas, explicaciones y pistas progresivas.
- [x] Calcular el acierto en el servidor según la opción elegida, independientemente del contenido de la explicación.

### Profesor y proyección

- [x] Conservar la vista de profesor y destacar el modo de proyección.
- [x] Incluir un grupo de prueba con cuatro alumnos ficticios, intentos y lecciones completadas, identificado como demostración.
- [x] Mostrar señales de lo que necesita reforzar cada alumno.
- [x] Mostrar un resumen de actividad y refuerzo del grupo.
- [x] Consultar las lecciones completadas de cada alumno.
- [x] Crear grupos reales y permitir que los estudiantes se unan mediante código desde Mi perfil.
- [x] Separar el controlador docente de la pantalla pública de proyección.
- [x] Sincronizar la proyección por WebSocket y ocultar la solución hasta que el docente la revele.
- [x] Mostrar fracciones visuales en proyección y permitir discusión y puntos de participación.
- [x] Aislar los grupos y controles por sesión del docente.

## Implementado: última retroalimentación solicitada

- [x] Conservar el acierto con una explicación breve o imprecisa. Por la solicitud más reciente, la explicación ahora es obligatoria: no se admite vacía ni solo espacios.
- [x] Revisar por separado la explicación y ofrecer una observación concreta cuando no sustente bien la respuesta; el acierto lógico debe conservarse incluso si falla OpenAI.
- [x] Al mostrar una pista nueva, desplazarla a la vista y darle foco.
- [x] Mostrar «Probemos otra manera de verlo» y «Tu idea está tomando forma» en una tarjeta flotante/modal.
- [x] Hacer más vistoso el acierto con celebración, conservando la paleta y respetando movimiento reducido.
- [x] Verificar estos cambios en navegador y actualizar esta lista al subirlos.
- [x] Mantener el contexto de teclado al volver de la retroalimentación y enfocar la pregunta al pasar al reto nuevo.

## Accesibilidad del estudiante y ruta adaptada

- [x] Nuevo primer paso del cuestionario para elegir presentación habitual, baja visión, uso sin apoyo visual y dictado. Las seis pantallas anteriores se conservan después.
- [x] Guardar los apoyos desde ese primer paso, conservarlos al recargar y permitir cambiarlos desde Mi perfil, sin exigir un diagnóstico.
- [x] Baja visión: texto ampliado, mayor contraste, controles y estados de foco visibles; conservar el zoom manual.
- [x] Uso sin apoyo visual: controles por teclado, descripciones textuales del foco y del prisma, representación de fracciones con etiquetas y lectura en voz alta.
- [x] Dictado en explicaciones del cuestionario y de los ejercicios, con inicio/detención, revisión del texto, aviso de permisos/compatibilidad y escritura alternativa. Actualizado: se graba solo al pulsar el micrófono y se transcribe con OpenAI; se procesa en memoria, sin guardarlo en disco de ADELia.
- [x] Tomar los apoyos funcionales y los aciertos observados en cuenta en OpenAI y en una secuencia de aprendizaje progresiva. Los apoyos no cambian el acierto ni excluyen temas.
- [x] Mostrar la secuencia y recomendar el siguiente descubrimiento pendiente conforme se completan actividades.
- [x] Hacer obligatoria «¿Cómo llegaste a esa idea?» en interfaz y servidor, también en el reto de transferencia. Un texto breve o impreciso no elimina un acierto lógico.
- [x] Lectura en «Probemos otra manera de verlo», «Tu idea está tomando forma» y descubrimiento completado. Por la solicitud más reciente, se activa con «Quiero escuchar el contenido» y se controla solo desde el encabezado.
- [ ] Validar con VoiceOver y NVDA y con estudiantes que utilicen estos apoyos; no se afirma una auditoría completa de accesibilidad.
- [ ] Probar dictado con voz y micrófono reales en los navegadores de la presentación. La integración y el tratamiento de transcripciones se han comprobado sin capturar audio del usuario.

## Ajustes de interacción solicitados

- [x] Mantener las acciones del cuestionario, sus resultados, los resultados de la ruleta y los cambios de accesibilidad del perfil en la parte inferior visible.
- [x] Por la indicación más reciente, integrar los CTA de los ejercicios debajo de su explicación y resultado, sin barra flotante.
- [x] Separar el contenido desplazable y el pie de acciones de las hojas de retroalimentación, inicio de sesión y preparación del aula. Mantener visible el pie del controlador docente.
- [x] Transición del indicador entre iniciar sesión y crear cuenta, con aparición gradual del campo de apodo y respeto a movimiento reducido.
- [x] Permitir girar la ruleta al tocarla, además del botón; activación con teclado y bloqueo durante el giro.
- [x] Filtros de Laboratorio de ideas en una sola fila con desplazamiento horizontal.
- [x] Campos de entrada con un mínimo de 16 px para evitar el zoom automático al enfocar, conservando el zoom manual.
- [ ] Confirmar el comportamiento de foco, teclado virtual y zoom en un iPhone/Safari físico.

## Escucha natural, accesibilidad y Descubre personalizado

- [x] Hacer más sutil «Escuchar»: control de texto e icono, sin borde dominante, conservando foco y acción de detener.
- [x] Simplificar la pregunta de accesibilidad, añadir su icono y usar opciones que describen apoyos con lenguaje cotidiano.
- [x] Unificar las opciones seleccionadas con el resto del cuestionario: fondo morado, texto blanco e indicador de selección.
- [x] Integrar lectura natural con OpenAI Realtime, voz Marin y español de México, reutilizando la API autorizada desde el backend. Identificar la voz de IA y ofrecer voz del dispositivo si falla.
- [x] Cancelar la lectura al detenerla o cambiar de pantalla; reutilizar audio por usuario y limitar las solicitudes y memoria.
- [x] Personalizar las tarjetas por intentos, errores/aciertos recientes, refuerzo por habilidad, actividades por terminar, intereses, guardados y exploración.
- [x] Reservar espacios para curiosidad, variar materias y reducir la repetición reciente. Un acierto posterior reemplaza el peso del error anterior.
- [x] Registrar vistas con la pestaña visible y aperturas, deduplicadas y aisladas por estudiante; estas señales no cambian el progreso académico.
- [x] Añadir actualización al final del feed, con una nueva selección del catálogo actual de ocho temas.

## Correcciones de interacción solicitadas después de la revisión

- [x] Conservar el encaje y el desplazamiento del feed en el modo sin apoyo visual; evitar que sus tarjetas queden recortadas por un contenedor sin desplazamiento.
- [x] Medir la tarjeta activa por su posición dentro del feed para admitir texto ampliado; limitar la navegación al contenedor del feed y volver al inicio al actualizar.
- [x] Sustituir la reducción global a `.01ms` por la detención de animaciones en el modo sin apoyo visual, evitando ciclos acelerados. El loader normal conserva su órbita de cuatro segundos.
- [x] Reconstruir los rayos del prisma al cambiar de presentación y proteger el tamaño inicial del lienzo.
- [x] Colocar las acciones de práctica, transferencia y continuación dentro de la tarjeta del ejercicio, sin CTA flotante.
- [x] Comprobar fracciones (partición y once doceavos), foco (cambio de estado), prisma (materiales y reinicio), retroalimentación real con IA y paso al reto nuevo.
- [ ] Probar deslizamiento táctil y audio natural en iPhone/Safari y Android físicos.
- [ ] Ajustar la mezcla del feed con observaciones de estudiantes y ampliar el catálogo si se desea más variedad; la actualización actual no genera temas nuevos.

## Pendientes de lo solicitado

- [ ] Completar la revisión visual, pantalla por pantalla, contra el sitio y el video: espaciado, proporciones, gráficos y todos los estados. La selección de perfil y el cuestionario ya recibieron ajustes específicos; todavía no se afirma fidelidad completa de toda la app.
- [ ] Repasar el recorrido completo del demo original y documentar cualquier diferencia restante antes de la final.

## Corrección del análisis inicial con IA

- [x] Reproducir el fallo intermitente local: una explicación generada incumplía el límite del servidor y terminaba como `400` de datos del usuario.
- [x] Generar el esquema enviado a OpenAI desde el mismo contrato Zod del backend, incluidos los límites de textos y listas.
- [x] Distinguir errores de entrada de respuestas inválidas de IA; conservar la ruta anterior y no consumir el cupo diario cuando falla el proveedor.
- [x] Añadir códigos de error y registros de diagnóstico sin claves ni respuestas del estudiante.
- [x] Verificar seis análisis reales consecutivos en local, distintas combinaciones de aciertos y el recorrido completo del cuestionario en navegador.
- [x] Confirmar el mismo fallo en producción: una llamada exitosa y otra rechazada en `focus.0`. La clave del servicio funciona.
- [x] Aplicar esta corrección al backend de producción mediante el despliegue automático desde GitHub y repetir la verificación: seis análisis reales consecutivos con `200`, entre dos y cuatro segundos, y cuestionario completo con resultado visible en navegador. Corrección publicada en `0615fd7`.

## Recomendaciones para la final

- [ ] Ensayar un recorrido breve: error → representación visual → acierto → reto nuevo → evidencia docente → proyección.
- [x] Publicar V2 con HTTPS: `https://josueomarm25.sg-host.com/`. El endpoint de salud responde y se comprobó una llamada real a OpenAI.
- [ ] Confirmar el almacenamiento persistente de SQLite en el servicio de producción y verificarlo después de un reinicio.
- [ ] Probar controlador y proyector desde dos dispositivos conectados al servidor que se utilizará en la presentación.
- [ ] Preparar un video de respaldo y comprobar el acceso a OpenAI antes de presentar.
- [ ] Hacer una pasada final de teclado, móvil, contraste, tiempos de carga y errores de red en los flujos del pitch.
- [ ] Validar el contenido y el alcance de las afirmaciones educativas con un docente. Los datos de demostración no acreditan impacto medido.

## Verificación realizada y límites

- Compilación de frontend y backend y comprobación de TypeScript aprobadas.
- 53 pruebas automatizadas aprobadas: sesiones, progreso, transferencia, aislamiento docente, cuentas, proyección, OpenAI y cálculos de los laboratorios. Incluyen explicación obligatoria, conservación del acierto con texto breve, preferencias de accesibilidad, perfiles anteriores, progresión de rutas, dictado sin duplicados, límites de salida de IA y recuperación tras fallos.
- Revisión en navegador de onboarding, análisis real con OpenAI, feed, fracciones, foco 3D, óptica, perfil, modal inferior, aula y proyección.
- Última retroalimentación revisada en móvil y escritorio: pista nueva enfocada y visible, reintento en hoja flotante, celebración con confeti, transferencia y avance en Mi perfil. La explicación vacía se comprobó bajo la regla anterior; la nueva validación la rechaza. OpenAI distinguió una explicación imprecisa de fracciones y una secuencia breve correcta del foco (`0,1,0,1`) sin alterar los aciertos.
- Accesibilidad e interacción revisadas en navegador a 390 px y 1440 px: guardado de apoyos, texto ampliado sin desbordamiento, ruta con IA real, explicación obligatoria, lectura de retroalimentación, foco por teclado, prisma textual, CTA fijos, filtros y ruleta táctil. Preparación del aula y controlador mantienen sus acciones visibles.
- Producción: rutas reales con IA para baja visión y uso sin apoyo visual aprobadas; secuencias de ocho actividades con complejidad progresiva y rechazo de explicación vacía.
- Nueva verificación local: lectura real con OpenAI Realtime (WAV de 4.3 segundos generado en 2.2 segundos), reproducción y detención en navegador, opciones moradas con texto blanco, feed en móvil y escritorio sin desbordamiento, actualización de tarjetas, navegación por teclado sin apoyo visual y CTA de ejercicios en posición estática. Pruebas nuevas de ranking, sustitución del error por acierto, variedad, aislamiento, deduplicación, voz, cancelación y caché.
- La revisión de la última retroalimentación no sustituye la comparación visual completa de todas las pantallas con el demo original, que sigue pendiente.
- El backend persiste datos localmente en SQLite. Un despliegue necesita un volumen persistente.
- El manifiesto web está incluido. No está implementado el funcionamiento completo sin conexión ni se ha verificado la instalación en todos los dispositivos.
- Las cuentas no incluyen todavía recuperación de contraseña ni verificación de correo; son ampliaciones posteriores al alcance solicitado.

Los detalles para ejecutar y desplegar están en [README.md](README.md).

## Incidencia de caché en producción · 26 de noviembre

- Causa reproducida: el proxy de SiteGround devolvía `304` con `x-proxy-cache: HIT` al pedir JavaScript y CSS sin cabeceras condicionales. Con una URL nueva devolvía `200` y el cuerpo completo. El backend, bootstrap y Descubre seguían respondiendo.
- Corrección: nuevas rutas de archivos compilados para evitar las entradas de caché afectadas; archivos estáticos sin ETag ni Last-Modified y HTML con `Cache-Control: no-store`.
- Prueba de regresión: peticiones a archivos de producción con validadores antiguos devuelven `200` con contenido; el HTML no se almacena.
- La comprobación de despliegue debe incluir los cuerpos del JavaScript y CSS y la carga en navegador, además del endpoint de salud.

## Flujos de presentación, Aula y voz opcional

- [x] Centro de notificaciones dentro de Adelia, con contador, lectura persistente y enlaces a la actividad.
- [x] Quitar «Volver a elegir perfil» e «Ir a Inicio» del cuestionario y sus resultados.
- [x] Revisar el punto de partida desde la primera tarjeta de bienvenida, conservando el avance.
- [x] Menú docente de resumen, alumnos, lecciones y proyección, con navegación hasta el contenido elegido.
- [x] Acceso llamativo a ADELia Aula al principio de Mi perfil y regreso destacado a la vista alumno desde el Aula.
- [x] Formularios de cuenta, unión y creación de grupo con valores precargados. Operaciones de presentación aisladas por sesión y propietario.
- [x] Eliminar de la interfaz los avisos de que el grupo es una demostración; conservar su clasificación interna.
- [x] Reporte visual del alumno: aciertos, completadas, días activos, pistas, semana, habilidades, exploración y últimos intentos. Agrupación por día de México.
- [x] Descubre con 17 datos curiosos, separados de los títulos del catálogo, y etiquetas que abren ejercicios relacionados.
- [x] Voz como opción explícita del formulario inicial; altavoz fijo en el encabezado, sin botones entre el contenido. Voz y dictado independientes.
- [x] Preparación asíncrona de audios de secciones y próximas preguntas, caché en navegador y caché persistente del servidor. Prueba de reutilización después de reiniciar sin una nueva llamada a OpenAI.
- [x] Diagnóstico y tutor con GPT-6 Luna sin razonamiento adicional, salidas estructuradas y modelos configurables por separado.
- [x] Comparación real con el modelo anterior y siete casos reales adicionales de validación; el acierto no depende del modelo.
- [x] Revisión móvil y escritorio de perfil, notificaciones, cuenta, unión, bienvenida, voz, feed, aula, reporte de alumno, creación de grupo y preparación de proyección.
- [ ] Validar voz precargada y almacenamiento en iPhone/Safari y Android físicos. Un texto nuevo aún puede requerir preparación; no se promete retardo cero.

Las notificaciones implementadas son internas de la app. Los datos precargados del Aula son ficticios y las métricas de la presentación no acreditan impacto educativo.

## Header, imágenes y dictado · última revisión

- [x] Eliminar el avatar repetido en Inicio y Descubre y alinear marca, altavoz opcional y campana dentro del mismo header.
- [x] Reutilizar la hoja modal de la app para notificaciones. Mostrar tres recientes, con ejemplos iniciales de bienvenida, punto de partida y curiosidades, y lectura persistente.
- [x] Reemplazar recursos visuales con los 20 adjuntos: bienvenida, inicio, roles, mundos, guía, aula, ejercicios y curiosidades. Optimizar el conjunto de 27.2 MB a 5.9 MB.
- [x] Dictado con grabación explícita y transcripción de OpenAI, sin depender del servicio de reconocimiento del navegador. Admisión de audio MP4/Safari y WebM/Ogg, límite de un minuto, permisos claros y revisión del texto.
- [x] Reintentar una transcripción fallida conservando el audio en memoria; cancelar micrófono/petición al salir. El reconocimiento alternativo conserva las frases provisionales y sale de estados de espera/error.
- [x] Compilación y 49 pruebas aprobadas, incluidas preferencias/sesión, formatos, tamaño, cancelación antes del permiso y durante la grabación, reintento, cancelación de respuesta y texto sin duplicados.
- [x] Transcripción real de audio sintético: frase en español recuperada completa con HTTP 200 en 0.58 segundos. No se capturó el micrófono del usuario.
- [x] Revisión renderizada a 390 y 1440 px: una marca en el header, imágenes cargadas, modal habitual, feed y actualización sin desbordamiento horizontal.
- [ ] Mantener la prueba pendiente con micrófonos físicos de Safari/iPhone y Chrome/Android; los formatos y el ciclo de grabación se probaron con dobles, la API con audio sintético.

## Icono de app y accesibilidad

- [x] Usar PersonStanding de Lucide junto al encabezado de accesibilidad y en las opciones de apoyo.
- [x] Usar el icono adjunto en la marca de la app. Actualización posterior: toda la guía usa el pingüino aprobado con birrete, sin cabello.
- [x] Favicon ICO con 16/32/48 px y alternativas PNG; iconos Apple Touch 120/152/167/180 px; iconos de manifest 192/512 px y variante maskable con margen seguro.
- [x] Conservar una sola fila de controles en los encabezados; retirar los controles que habían quedado dentro de MascotNote.
- [x] Compilación y revisión visual a 390 y 1440 px. Dimensiones PNG, entradas ICO y referencias de HTML/manifest válidas.
- [ ] Comprobar el icono al añadir a pantalla de inicio en un iPhone y Android físicos; recursos y referencias se verifican en web.

## Descubre continuo y banco ampliado

- [x] Pasar de una selección con final/actualización a scroll infinito asíncrono, con precarga de lotes de seis cuando quedan tres tarjetas.
- [x] Identidad por curiosidad: 65 ítems independientes, 48 nuevos, con categorías cotidianas y fuentes primarias visibles.
- [x] Una sola imagen provisional para los 48 nuevos; mapa por ID para sustituir cada foto oficial después.
- [x] Mantener personalización, variedad y refuerzo; recorrer el banco completo antes de iniciar otra vuelta.
- [x] Cursores estables, privados y con caducidad; reintentos sin duplicar resultados y recuperación de una selección caducada.
- [x] Ventana acotada a 72 tarjetas, conservando ancla y numeración al retirar las antiguas. Preparación de voz limitada a la tarjeta activa y sus vecinas.
- [x] Guardar cada curiosidad por separado y volver a ella desde Mi perfil; conservar ejercicios guardados y progreso anterior.
- [x] Actividad por ítem sin contar la precarga como vista ni convertirla en intentos o aciertos.
- [x] 53 pruebas automatizadas aprobadas.
- [x] Revisión en navegador a 390 y 1440 px: carga de varios lotes hasta la tarjeta 78, continuidad de una vuelta a otra, máximo de 72 nodos, ancla conservada y reapertura de un guardado. Sin errores de consola.
- [x] Sustituir las imágenes provisionales de los 48 ítems nuevos por las ilustraciones adjuntas del usuario.

## Catálogo por categorías y ajustes de experiencia

- [x] Diez ejercicios interactivos nuevos: balanza, sombras, línea del tiempo, colores, brújula, tiros, ritmo, robot, pistas de lectura y puente con dos llaves. Total: 18.
- [x] Añadir Lógica a intereses y permitir guardar las diez categorías juntas.
- [x] Reutilizar validación, explicación, pistas, guardados, retroalimentación y progreso en los ejercicios nuevos.
- [x] Simplificar el lenguaje de los ejercicios existentes y definir los términos necesarios para aprender. Añadir la normal punteada al prisma.
- [x] Controles junto a la representación en actividades nuevas, prisma, fracciones y foco; detalles después de los controles.
- [x] Perfil de explorador con ruta SVG, guía, intereses y preferencias visuales.
- [x] Ruleta de diez categorías con emojis y tarjeta del ejercicio elegido.
- [x] CTA flotante solo con navegación visible; barra de borde inferior a todo lo ancho en los demás casos, incluido Comenzar mi aventura.
- [x] Búsqueda local en Labs por nombre, texto, tema y categoría, con sinónimos, tolerancia a errores y sugerencias relacionadas. IA e inteligencia artificial recomiendan el robot; no se usa un proveedor remoto en el buscador.
- [x] Tarjetas de Descubre más compactas, con más espacio para la imagen, texto completo y guardado sobre la foto.
- [x] 59 pruebas aprobadas, compilación y revisión visual a 390 y 1440 px. Prueba funcional de las diez actividades nuevas y regresión de foco, prisma, fracciones, ruleta y onboarding.

La ampliación conserva la ruta inicial curada de ocho pasos. No se atribuye una evaluación nueva de dominio a las actividades añadidas ni se afirma haber probado llamadas reales nuevas a OpenAI en esta revisión.

## Resultado compacto de la ruleta

- [x] Tarjeta horizontal de dos columnas: imagen a la izquierda y categoría, título y duración a la derecha.
- [x] Reducir espacios y retirar la descripción repetida del resultado. La ficha completa sigue disponible al abrir el ejercicio.
- [x] Reutilizar una variante de LessonCard y conservar las CTA sobre la navegación.
- [x] Compilación aprobada y revisión renderizada a 390, 486 y 1440 px, sin desbordamiento horizontal.

## Ilustraciones definitivas de Descubre y categorías

- [x] Asignar las 48 imágenes numeradas a sus tarjetas por ID estable, sin cambiar textos, fuentes, guardados ni actividad.
- [x] Actualizar las cuatro ilustraciones de categorías en Inicio, catálogo y ejercicios que las reutilizan.
- [x] Optimizar los 52 originales de 70.4 MB a 3.6 MB en WebP, conservando la resolución y composición. Usar nombres con hash para evitar versiones antiguas en caché.
- [x] Mostrar las ilustraciones completas, con fondo tomado de sus bordes para acompañar los cambios de proporción.
- [x] Registrar procedencia, correspondencia, dimensiones y hashes en public/assets/discovery-images.json.
- [x] Verificar 48 imágenes únicas, cero provisionales y cero archivos ausentes. Compilación y 59 pruebas aprobadas. Revisión renderizada a 390 y 1440 px, sin imágenes rotas ni errores de consola.

## Perfil en modales e identidad de la guía

- [x] Foco del buscador de Labs sobre el contenedor completo, sin marco interior duplicado y conservando la señal de foco para teclado.
- [x] Biblioteca en la hoja modal compartida: completadas, guardados y enlaces a cada ejercicio o curiosidad.
- [x] Accesibilidad y voz en hoja modal, con acciones visibles para guardar o cancelar. Cancelar descarta el borrador y guardar persiste las preferencias.
- [x] Sustituir todas las apariciones del avatar con cabello por el pingüino aprobado con birrete y moño; centralizar la referencia en src/lib/brand.ts y documentar que la variante anterior no debe reutilizarse.
- [x] Restituir el foco al control que abrió un modal, también al cerrarlo con Escape.
- [x] Identificar ocho portadas de Labs que aún usan SVG: foco, balanza, sombras, brújula, tiros, ritmo, robot y puentes.
- [x] Revisión renderizada a 390 y 1440 px, apertura y cierre, pestañas de biblioteca y cancelación/guardado de apoyos en base local de prueba. Compilación, TypeScript y 59 pruebas aprobadas.

## Ocho portadas definitivas de Labs

- [x] Asignar los ocho adjuntos a foco, balanza, sombras, brújula, tiros, ritmo, robot y puentes desde el catálogo compartido.
- [x] Convertir a WebP a resolución original, con nombres con hash. Reducción de 11.4 MB a 647 KB (94.3%).
- [x] Registrar procedencia y correspondencia en public/assets/lab-images.json y provenance.json.
- [x] Verificar las ocho imágenes cargadas y cero portadas SVG en Labs; comprobar que el resto del contenido del catálogo se conserva exactamente.
- [x] Compilación y TypeScript aprobados. Revisión renderizada a 390 y 1440 px y resultado horizontal de ruleta con la nueva portada del puente, sin errores de consola.

## Optimización y parpadeo entre pestañas

- [x] Reproducir la entrada de toda la página desde opacidad cero; eliminar esa animación global y su transformación temporal, conservando las animaciones de controles.
- [x] Unificar scroll y preparación de main-content en un solo efecto previo al pintado; retirar los controles de carga duplicados de la ruta raíz.
- [x] Conservar las notificaciones entre pantallas y actualizar al abrir la campana o cambiar actividad/perfil. Cancelar consultas obsoletas y mantener aislamiento por usuario.
- [x] Estabilizar valores y acciones de los contextos de aplicación y voz; liberar la promesa de bootstrap tras completarse.
- [x] Retirar 19 importaciones sin uso y 130 selectores obsoletos, unos 8.5 KB de estilos. CSS compilado: 128.26 a 119.74 KB; gzip: 25.25 a 23.76 KB.
- [x] Activar noUnusedLocals y noUnusedParameters como comprobaciones permanentes de TypeScript.
- [x] Compilación y 59 pruebas aprobadas. Veinte cambios consecutivos entre las cinco pestañas, a 390 y 1440 px, con opacidad uno, sin animación global ni desbordamiento horizontal en móvil.
- [x] Medir una consulta inicial de notificaciones durante esos veinte cambios y otra al abrir la campana. Verificar lectura persistente, biblioteca, accesibilidad, bienvenida, selección de perfil, cuestionario, Aula y detalle del alumno. Sin errores de consola.


## Coherencia del recorrido · 28 de noviembre

- [x] Conservar la identidad visual de ADELia: tipografía, paleta, pingüino, tarjetas y controles existentes.
- [x] Ordenar accesibilidad → etapa educativa → apoyos para aprender (lectura con voz y dictado). Separar ambos grupos también en Mi perfil; el lector de pantalla no activa la voz de ADELia automáticamente.
- [x] Eliminar la pantalla intermedia «Tu aventura comenzará» y mantener un contador continuo de diez pasos.
- [x] Ofrecer dos ejercicios de cada una de las diez materias. Si hay varios intereses, elegir explícitamente el tema inicial. Compartir preguntas entre cliente y servidor y calcular los aciertos en el servidor.
- [x] Conservar la materia elegida en la ruta, al cambiar apoyos y al continuar sin análisis. Limpiar las respuestas al cambiar de materia y recuperar las preferencias al revisar el cuestionario.
- [x] Ajustar bienvenida, selección de perfil, inicio y resultados para que sus acciones describan el siguiente destino. Distinguir una primera actividad de una actividad para retomar.
- [x] Ajustar la narrativa de Aula: preparar preguntas, escuchar explicaciones, consultar intentos y cerrar con una reflexión. Mostrar orden y límite de diez preguntas. Retirar respuesta y puntuación del controlador al finalizar. Conservar el recorrido de presentación existente.
- [x] Comprobar 63 pruebas automatizadas, TypeScript, compilación de cliente/servidor y ausencia de errores en el diff.
- [x] Recorrer la interfaz a 390 y 1440 px: accesibilidad, apoyos, evaluación de matemáticas, ruta, Mi perfil, Aula y cierre de dinámica, sin desbordamiento ni errores de JavaScript. Comprobar cambio de materia, voz independiente del lector de pantalla y recuperación al fallar el análisis.

La comprobación de IA usó respuestas simuladas y no ejecutó solicitudes reales. El estado de conexión se actualizó en la revisión siguiente.


## Tarjetas, minilecciones y OpenAI · 28 de noviembre

- [x] Benchmark de Brilliant: participación activa, feedback específico y siguiente paso breve, conservando el estilo de ADELia.
- [x] Bienvenida deslizable con tacto, ratón, teclado y controles explícitos.
- [x] Iconos de presentación habitual, texto ampliado y lector de pantalla; tarjetas en tres columnas en escritorio.
- [x] Mensajes verdes específicos de cada pantalla y respuestas anteriores abiertas automáticamente.
- [x] Revisión de razonamientos incorrectos con IA, observación concreta y minilección con pregunta para reintentar. El resultado lógico y el progreso se conservan ante errores del proveedor.
- [x] Vista móvil de 390 px desde un botón discreto en escritorio, manteniendo las respuestas al alternar.
- [x] Labs limitado a trece ejercicios interactivos.
- [x] Reutilización autorizada de la configuración anterior de ADELia mediante referencia local, sin copiar la clave. El servidor informa `aiAvailable: true`.
- [x] Tres comprobaciones reales con OpenAI: ruta inicial, razonamiento incorrecto con minilección y razonamiento correcto desde el endpoint de la app.
- [x] 66 pruebas automatizadas y compilación de cliente/servidor aprobadas.
- [x] Revisión renderizada y funcional a 390 y 1440 px: gesto táctil, arrastre, teclado, accesibilidad, simulador, conservación de texto, respuestas abiertas, trece Labs y minilección ante error. Sin errores de JavaScript ni desbordamiento horizontal. Comprobadas navegación atrás, recarga y persistencia de la vista móvil.


## Alcance escolar y experiencia inmersiva · 28 de noviembre

- [x] Actualizar `main` con los cambios anteriores antes de iniciar esta revisión.
- [x] Limitar etapas a Primaria, Secundaria y Preparatoria, y materias a Matemáticas, Español y Ciencias en los recorridos de estudiantes y profesores. Adaptar categorías de perfiles anteriores sin perder su orientación.
- [x] Ocultar el paso de lectura con voz y dictado en el cuestionario, conservándolo en Mi perfil. Contador continuo de nueve pasos.
- [x] Mostrar formatos reales con cantidades disponibles y priorizar la elección en la ruta de la materia.
- [x] Diagnóstico de dieciocho preguntas compartidas entre cliente y servidor: situación → pregunta → opciones, con dos preguntas por etapa y materia.
- [x] Trece laboratorios inmersivos con controles en primer plano, explicación debajo y reto después; conservar el estado al recorrer estas secciones y al salir de pantalla completa.
- [x] 70 pruebas automatizadas aprobadas y comprobación real con OpenAI de un diagnóstico de Primaria y Español.
- [x] Revisión funcional de los trece laboratorios a 390 y 1440 px, sin errores de JavaScript ni desbordamiento horizontal. Comprobados controles, representación seleccionada en fracciones, escena 3D, pantalla completa, explicación debajo y regreso conservando el estado.

## Integración de la rama de ejercicios · 28 de noviembre

- [x] Integrar desde `diorama-fracciones` únicamente fracciones con pasteles, balanza de pesas y robot en coordenadas, con sus modelos, escenas, pruebas y entradas del catálogo.
- [x] Resolver los conflictos de catálogo y página de lección conservando las tres materias escolares y la vista inmersiva de `main`.
- [x] Adaptar instrucciones y escenas a la vista actual y mostrar controles 2D cuando falle la carga de una escena.
- [x] 95 pruebas automatizadas aprobadas y compilación de TypeScript, cliente y servidor.
- [x] Revisar las tres escenas en navegador a 1440 y 390 px, resolver sus prácticas con teclado, probar los tres respaldos 2D y registrar los aciertos con el backend local sin IA. Fracciones conserva el paso a su reto de transferencia.
- La revisión se hizo en el navegador del equipo; no sustituye pruebas táctiles en dispositivos físicos ni validación nueva con OpenAI.
