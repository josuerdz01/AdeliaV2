# Descubre: banco y desplazamiento continuo

Actualizado: 26 de noviembre de 2026.

El banco contiene 65 ítems: 17 curiosidades anteriores y 48 de vida cotidiana. Cada ítem tiene ID estable, título, explicación, categoría, ejercicio de referencia e imagen. Los nuevos conservan también nombre y enlace de su fuente primaria y fecha de consulta. Su contenido está en `shared/daily-facts.ts`; el catálogo completo y la búsqueda por ID, en `shared/facts.ts`.

## Imágenes de las tarjetas

Los 48 ítems de vida cotidiana tienen una ilustración propia, recibida del usuario y vinculada a su ID estable en `DISCOVERY_IMAGES`. Las versiones WebP conservan la resolución y composición de los originales. `public/assets/discovery-images.json` registra el número de la lista, tarjeta, archivo de origen, dimensiones y hashes. Las cuatro imágenes adjuntas de categorías también sustituyen sus referencias en Inicio y el catálogo.

Las ilustraciones se muestran completas dentro del espacio de imagen para conservar comparaciones y diagramas. El fondo se aproxima al color de sus bordes para acompañar los márgenes cuando cambia la proporción del contenedor. La imagen provisional queda como alternativa para futuras tarjetas sin imagen asignada. Para sustituir una ilustración:

1. Añadir el archivo optimizado a `public/assets`.
2. Añadir una entrada en `DISCOVERY_IMAGES` de `shared/daily-facts.ts`, usando el ID existente y el nombre del archivo. Por ejemplo: `'daily-vaso-frio': 'discovery-vaso-frio-nueva.webp'`.
3. Mantener el ID para conservar guardados y actividad. Solo los ítems futuros que no tengan entrada usarán la imagen provisional.

## Continuidad y selección

El servidor prepara una secuencia por usuario combinando intentos recientes, intereses, guardados y actividad. Los apoyos no se usan para inferir capacidad ni excluir temas. La última respuesta sustituye errores anteriores; se reserva un espacio de cada tres para explorar fuera del refuerzo cuando hay candidatos disponibles. Se varían las categorías y las conexiones con ejercicios.

Cada petición entrega hasta seis tarjetas y el cursor siguiente. El orden de una vuelta queda almacenado, por lo que reintentar un cursor no altera ni duplica sus resultados. Una vuelta recorre todos los ítems elegibles antes de preparar otra selección; el banco es finito y el desplazamiento es continuo. Los cursores pertenecen a la sesión del usuario y caducan tras 48 horas.

El cliente precarga con tres tarjetas de margen, añade resultados sin volver al principio, ignora respuestas canceladas y deduplica por vuelta/ítem. Conserva hasta 72 tarjetas y ajusta el ancla cuando retira las más antiguas. El usuario puede retroceder dentro de esa ventana. Solo la tarjeta actual y las contiguas registran lectura de voz para no preparar todo el banco de golpe.

Una precarga no genera actividad. Una vista requiere 2.5 segundos con la pestaña visible. Las aperturas de ejercicios son señales distintas; ninguna de estas acciones crea un intento ni cambia aciertos. Los guardados usan el ID de la curiosidad y se muestran en Mi perfil junto a los ejercicios guardados anteriores.

## Validación

Las pruebas cubren recorrido sin repeticiones durante una vuelta, continuación entre vueltas, reintentos, privacidad y caducidad de cursores, actividad por ítem, guardados, reapertura de un ítem y conservación de la posición absoluta al acotar la ventana. La comprobación visual debe recorrer más de un lote en móvil y escritorio y superar 72 tarjetas para comprobar el retiro de contenido antiguo.

La revisión local recorrió hasta la tarjeta 78, superó el límite de 72 elementos y conservó la tarjeta actual alineada al borde del feed. Se comprobó la carga de más lotes y la reapertura de un guardado en móvil y escritorio, sin errores de consola ni desbordamiento horizontal.
