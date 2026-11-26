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

- [x] Permitir confirmar el acierto aunque la explicación sea breve, vacía o imprecisa, sin bloquear por un mínimo de caracteres.
- [x] Revisar por separado la explicación y ofrecer una observación concreta cuando no sustente bien la respuesta; el acierto lógico debe conservarse incluso si falla OpenAI.
- [x] Al mostrar una pista nueva, desplazarla a la vista y darle foco.
- [x] Mostrar «Probemos otra manera de verlo» y «Tu idea está tomando forma» en una tarjeta flotante/modal.
- [x] Hacer más vistoso el acierto con celebración, conservando la paleta y respetando movimiento reducido.
- [x] Verificar estos cambios en navegador y actualizar esta lista al subirlos.
- [x] Mantener el contexto de teclado al volver de la retroalimentación y enfocar la pregunta al pasar al reto nuevo.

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
- 27 pruebas automatizadas aprobadas: sesiones, progreso, transferencia, aislamiento docente, cuentas, proyección, OpenAI y cálculos de los laboratorios. Incluyen explicaciones vacías/breves, conservación del acierto, límites de salida del análisis inicial, errores del proveedor y recuperación del cupo tras fallos.
- Revisión en navegador de onboarding, análisis real con OpenAI, feed, fracciones, foco 3D, óptica, perfil, modal inferior, aula y proyección.
- Última retroalimentación revisada en móvil y escritorio: pista nueva enfocada y visible, reintento en hoja flotante, celebración con confeti, transferencia y avance en Mi perfil. OpenAI distinguió una explicación imprecisa de fracciones y una secuencia breve correcta del foco (`0,1,0,1`) sin alterar los aciertos.
- La revisión de la última retroalimentación no sustituye la comparación visual completa de todas las pantallas con el demo original, que sigue pendiente.
- El backend persiste datos localmente en SQLite. Un despliegue necesita un volumen persistente.
- El manifiesto web está incluido. No está implementado el funcionamiento completo sin conexión ni se ha verificado la instalación en todos los dispositivos.
- Las cuentas no incluyen todavía recuperación de contraseña ni verificación de correo; son ampliaciones posteriores al alcance solicitado.

Los detalles para ejecutar y desplegar están en [README.md](README.md).
