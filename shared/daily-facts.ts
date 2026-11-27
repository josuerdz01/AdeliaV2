import type {DiscoveryFact} from './facts';
export const DISCOVERY_PLACEHOLDER='discovery-placeholder.jpeg';
// Imágenes adjuntas por el usuario, asociadas a los IDs existentes para conservar guardados y actividad.
export const DISCOVERY_IMAGES:Record<string,string>={
  "daily-receta-doble": "discovery-receta-doble-2bd6dee3.webp",
  "daily-jugo-proporcion": "discovery-jugo-proporcion-3b5efd65.webp",
  "daily-mapa-escala": "discovery-mapa-escala-4ba988c6.webp",
  "daily-precio-unidad": "discovery-precio-unidad-f0385692.webp",
  "daily-descuento-cuarta-parte": "discovery-descuento-cuarta-parte-292af764.webp",
  "daily-descuentos-sucesivos": "discovery-descuentos-sucesivos-797b26c0.webp",
  "daily-media-receta": "discovery-media-receta-6ffc2d81.webp",
  "daily-bateria-porcentaje": "discovery-bateria-porcentaje-f568c9b2.webp",
  "daily-hielo-flota": "discovery-hielo-flota-c3c0f8b5.webp",
  "daily-vaso-frio": "discovery-vaso-frio-84deca9d.webp",
  "daily-espejo-empanado": "discovery-espejo-empanado-0b8e1d80.webp",
  "daily-ropa-seca": "discovery-ropa-seca-def4fd43.webp",
  "daily-charco-desaparece": "discovery-charco-desaparece-4f0b2c71.webp",
  "daily-pavimento-lluvia": "discovery-pavimento-lluvia-a4223717.webp",
  "daily-barrio-cuenca": "discovery-barrio-cuenca-56cd5645.webp",
  "daily-agua-suelo": "discovery-agua-suelo-f2c835e1.webp",
  "daily-cielo-azul": "discovery-cielo-azul-ffc8dae8.webp",
  "daily-atardecer-rojo": "discovery-atardecer-rojo-6a1b7fb4.webp",
  "daily-estaciones-inclinacion": "discovery-estaciones-inclinacion-350a38b6.webp",
  "daily-hemisferios": "discovery-hemisferios-90817a73.webp",
  "daily-fases-luna": "discovery-fases-luna-672642b7.webp",
  "daily-luna-dia": "discovery-luna-dia-e6a0e387.webp",
  "daily-luz-luna": "discovery-luz-luna-d338ac55.webp",
  "daily-relampago-trueno": "discovery-relampago-trueno-e9654df3.webp",
  "daily-byte-ocho": "discovery-byte-ocho-91f069a6.webp",
  "daily-cuatro-bits": "discovery-cuatro-bits-33e028b9.webp",
  "daily-gb-gib": "discovery-gb-gib-af31d4da.webp",
  "daily-bits-bytes": "discovery-bits-bytes-dee9649f.webp",
  "daily-reloj-celular": "discovery-reloj-celular-1558b032.webp",
  "daily-gps-relatividad": "discovery-gps-relatividad-30539df0.webp",
  "daily-lumen-watt": "discovery-lumen-watt-8ceb27e4.webp",
  "daily-luz-calida": "discovery-luz-calida-38037df1.webp",
  "daily-burbuja-colores": "discovery-burbuja-colores-f4717c2a.webp",
  "daily-burbuja-esfera": "discovery-burbuja-esfera-e0532f69.webp",
  "daily-sombras-color": "discovery-sombras-color-69089352.webp",
  "daily-luces-rgb": "discovery-luces-rgb-401e3ace.webp",
  "daily-vias-perspectiva": "discovery-vias-perspectiva-0d94afc4.webp",
  "daily-objetos-lejanos": "discovery-objetos-lejanos-1c2708ae.webp",
  "daily-popote-agua": "discovery-popote-agua-6802abaa.webp",
  "daily-fibra-optica": "discovery-fibra-optica-d8ac2814.webp",
  "daily-palomitas-presion": "discovery-palomitas-presion-60b6bed2.webp",
  "daily-manzana-oxigeno": "discovery-manzana-oxigeno-06c80d0a.webp",
  "daily-limon-manzana": "discovery-limon-manzana-f5700d7f.webp",
  "daily-palomitas-volumen": "discovery-palomitas-volumen-46a1b6d4.webp",
  "daily-promedio-camion": "discovery-promedio-camion-39256d8b.webp",
  "daily-grafica-ejes": "discovery-grafica-ejes-fd9245ce.webp",
  "daily-porcentaje-base": "discovery-porcentaje-base-8529f36b.webp",
  "daily-grafica-pastel": "discovery-grafica-pastel-338699a7.webp"
};
const DISCOVERY_IMAGE_BACKGROUNDS:Record<string,string>={
  "daily-receta-doble": "#c5b49f",
  "daily-jugo-proporcion": "#d2c3a2",
  "daily-mapa-escala": "#b3936d",
  "daily-precio-unidad": "#ded2d0",
  "daily-descuento-cuarta-parte": "#d7cdbe",
  "daily-descuentos-sucesivos": "#e1ceb3",
  "daily-media-receta": "#d6bba0",
  "daily-bateria-porcentaje": "#bbadce",
  "daily-hielo-flota": "#cdccbd",
  "daily-vaso-frio": "#c2af94",
  "daily-espejo-empanado": "#beb4a0",
  "daily-ropa-seca": "#8ba693",
  "daily-charco-desaparece": "#968873",
  "daily-pavimento-lluvia": "#bac1c2",
  "daily-barrio-cuenca": "#888e73",
  "daily-agua-suelo": "#a29a91",
  "daily-cielo-azul": "#528c8a",
  "daily-atardecer-rojo": "#55606d",
  "daily-estaciones-inclinacion": "#0c142a",
  "daily-hemisferios": "#3a3d52",
  "daily-fases-luna": "#060f22",
  "daily-luna-dia": "#9bb0a5",
  "daily-luz-luna": "#0d121e",
  "daily-relampago-trueno": "#425550",
  "daily-byte-ocho": "#c9b8b5",
  "daily-cuatro-bits": "#e5d7c2",
  "daily-gb-gib": "#9ebfcf",
  "daily-bits-bytes": "#e2c9ad",
  "daily-reloj-celular": "#3c3c69",
  "daily-gps-relatividad": "#172236",
  "daily-lumen-watt": "#c3a588",
  "daily-luz-calida": "#bdb3a7",
  "daily-burbuja-colores": "#cec0c6",
  "daily-burbuja-esfera": "#c4d6c8",
  "daily-sombras-color": "#d0c7bd",
  "daily-luces-rgb": "#11182c",
  "daily-vias-perspectiva": "#86927d",
  "daily-objetos-lejanos": "#a7b7a7",
  "daily-popote-agua": "#d8c5ae",
  "daily-fibra-optica": "#1a2c3f",
  "daily-palomitas-presion": "#e0cdb6",
  "daily-manzana-oxigeno": "#d6d9c5",
  "daily-limon-manzana": "#c2ad92",
  "daily-palomitas-volumen": "#c1b79e",
  "daily-promedio-camion": "#a5bfb8",
  "daily-grafica-ejes": "#dcc8ad",
  "daily-porcentaje-base": "#e3d8c7",
  "daily-grafica-pastel": "#e6dac7"
};
const SOURCES={
  "ratios": {
    "name": "OpenStax",
    "url": "https://openstax.org/books/contemporary-mathematics/pages/5-4-ratios-and-proportions",
    "checkedAt": "2026-11-26"
  },
  "percent": {
    "name": "OpenStax",
    "url": "https://openstax.org/books/contemporary-mathematics/pages/6-2-discounts-markups-and-sales-tax",
    "checkedAt": "2026-11-26"
  },
  "density": {
    "name": "USGS",
    "url": "https://www.usgs.gov/water-science-school/science/water-density",
    "checkedAt": "2026-11-26"
  },
  "condensation": {
    "name": "USGS",
    "url": "https://www.usgs.gov/water-science-school/science/condensation-and-water-cycle",
    "checkedAt": "2026-11-26"
  },
  "cycle": {
    "name": "USGS",
    "url": "https://www.usgs.gov/water-science-school/water-cycle",
    "checkedAt": "2026-11-26"
  },
  "runoff": {
    "name": "USGS",
    "url": "https://www.usgs.gov/water-science-school/science/impervious-surfaces-and-flooding",
    "checkedAt": "2026-11-26"
  },
  "watershed": {
    "name": "USGS",
    "url": "https://www.usgs.gov/water-science-school/science/watersheds-and-drainage-basins",
    "checkedAt": "2026-11-26"
  },
  "sky": {
    "name": "NASA",
    "url": "https://spaceplace.nasa.gov/blue-sky/en/",
    "checkedAt": "2026-11-26"
  },
  "seasons": {
    "name": "NASA",
    "url": "https://spaceplace.nasa.gov/seasons/en/",
    "checkedAt": "2026-11-26"
  },
  "moon": {
    "name": "NASA",
    "url": "https://spaceplace.nasa.gov/moon-phases/en/",
    "checkedAt": "2026-11-26"
  },
  "daymoon": {
    "name": "NASA",
    "url": "https://www.nasa.gov/solar-system/why-can-you-see-the-moon-during-the-day-we-asked-a-nasa-scientist-episode-19/",
    "checkedAt": "2026-11-26"
  },
  "thunder": {
    "name": "NOAA",
    "url": "https://www.nesdis.noaa.gov/about/k-12-education/severe-weather/what-causes-lightning-and-thunder",
    "checkedAt": "2026-11-26"
  },
  "byte": {
    "name": "NIST",
    "url": "https://csrc.nist.gov/glossary/term/byte",
    "checkedAt": "2026-11-26"
  },
  "prefixes": {
    "name": "NIST",
    "url": "https://physics.nist.gov/cuu/Units/binary.html",
    "checkedAt": "2026-11-26"
  },
  "clock": {
    "name": "NIST",
    "url": "https://www.nist.gov/atomic-clocks/a-technology-powerhouse/keeping-us-time",
    "checkedAt": "2026-11-26"
  },
  "gps": {
    "name": "NIST",
    "url": "https://www.nist.gov/blogs/taking-measure/putting-einstein-test-worlds-most-accurate-clocks",
    "checkedAt": "2026-11-26"
  },
  "led": {
    "name": "FTC",
    "url": "https://consumer.ftc.gov/articles/shopping-light-bulbs",
    "checkedAt": "2026-11-26"
  },
  "bubbles": {
    "name": "Exploratorium",
    "url": "https://annex.exploratorium.edu/ronh/bubbles/bubbles.html",
    "checkedAt": "2026-11-26"
  },
  "bubblecolor": {
    "name": "Exploratorium",
    "url": "https://dev-annex.exploratorium.edu/science-explorer/bub_dome.html",
    "checkedAt": "2026-11-26"
  },
  "shadows": {
    "name": "Exploratorium",
    "url": "https://annex.exploratorium.edu/xref/exhibits/colored_shadows.html",
    "checkedAt": "2026-11-26"
  },
  "perspective": {
    "name": "National Gallery",
    "url": "https://www.nationalgallery.org.uk/paintings/glossary/perspective",
    "checkedAt": "2026-11-26"
  },
  "refraction": {
    "name": "OpenStax",
    "url": "https://openstax.org/books/physics/pages/16-2-refraction",
    "checkedAt": "2026-11-26"
  },
  "popcorn": {
    "name": "American Chemical Society",
    "url": "https://www.acs.org/education/whatischemistry/adventures-in-chemistry/secret-science-stuff/popcorn.html",
    "checkedAt": "2026-11-26"
  },
  "popcornpressure": {
    "name": "American Chemical Society",
    "url": "https://www.acs.org/content/dam/acsorg/education/whatischemistry/adventuresinchemistry/secretscience/popcorn/secretscience-popcorn.pdf",
    "checkedAt": "2026-11-26"
  },
  "apple": {
    "name": "American Chemical Society",
    "url": "https://www.acs.org/education/whatischemistry/adventures-in-chemistry/science-abc/apples-with-appeal.html",
    "checkedAt": "2026-11-26"
  },
  "data": {
    "name": "OpenStax",
    "url": "https://openstax.org/books/contemporary-mathematics/pages/8-key-concepts",
    "checkedAt": "2026-11-26"
  }
} as const;
const ITEMS=[
  {
    "id": "daily-receta-doble",
    "category": "Cocina",
    "lessonId": "fracciones",
    "title": "Una receta para cuatro puede convertirse en una para ocho.",
    "body": "Duplicar cada ingrediente mantiene la proporción entre ellos. Si usas 3/4 de taza para cuatro porciones, para ocho necesitas 1 1/2 tazas. La cuenta cambia; la mezcla conserva su relación.",
    "source": "ratios",
    "related": [
      "fracciones"
    ]
  },
  {
    "id": "daily-jugo-proporcion",
    "category": "Cocina",
    "lessonId": "fracciones",
    "title": "Más jugo no tiene por qué significar otro sabor.",
    "body": "Una mezcla de una parte de concentrado y tres de agua conserva su proporción al usar dos y seis. Aumentar solo el agua, en cambio, cambia la mezcla.",
    "source": "ratios",
    "related": [
      "fracciones"
    ]
  },
  {
    "id": "daily-mapa-escala",
    "category": "Ciudad y recorridos",
    "lessonId": "fracciones",
    "title": "Un centímetro puede representar un kilómetro.",
    "body": "En un mapa con esa escala, una ruta dibujada de 3 centímetros representa 3 kilómetros. La escala conecta una medida pequeña con una distancia real.",
    "source": "ratios",
    "related": [
      "fracciones",
      "rios"
    ]
  },
  {
    "id": "daily-precio-unidad",
    "category": "Vida cotidiana",
    "lessonId": "fracciones",
    "title": "El paquete más grande no siempre cuesta menos por pieza.",
    "body": "Compara un paquete de 6 lápices por 30 pesos con otro de 10 por 60: cuestan 5 y 6 pesos por lápiz. Dividir permite comparar cantidades diferentes.",
    "source": "ratios",
    "related": [
      "fracciones"
    ]
  },
  {
    "id": "daily-descuento-cuarta-parte",
    "category": "Vida cotidiana",
    "lessonId": "fracciones",
    "title": "Quitar 25% equivale a quitar una cuarta parte.",
    "body": "En un precio de 100 pesos, descontar 25% deja 75. El porcentaje y la fracción describen la misma porción del precio original.",
    "source": "percent",
    "related": [
      "fracciones"
    ]
  },
  {
    "id": "daily-descuentos-sucesivos",
    "category": "Vida cotidiana",
    "lessonId": "patrones",
    "title": "Dos descuentos de 20% no forman uno de 40%.",
    "body": "En un ejemplo de 100 pesos, el primer descuento deja 80. El segundo se calcula sobre esos 80 y deja 64: la reducción total es de 36 pesos.",
    "source": "percent",
    "related": [
      "patrones",
      "fracciones"
    ]
  },
  {
    "id": "daily-media-receta",
    "category": "Cocina",
    "lessonId": "fracciones",
    "title": "La mitad de tres cuartos cabe en tres octavos.",
    "body": "Si una receta pide 3/4 de taza y preparas la mitad, necesitas 3/8. Partir cada cuarto en dos ayuda a visualizar la cantidad sin depender de una regla memorizada.",
    "source": "ratios",
    "related": [
      "fracciones"
    ]
  },
  {
    "id": "daily-bateria-porcentaje",
    "category": "Tecnología cotidiana",
    "lessonId": "fracciones",
    "title": "El 20% de una barra representa una quinta parte.",
    "body": "Dividir la barra en cinco segmentos iguales da 20% a cada uno. Es una representación de la proporción indicada; por sí sola no dice cuántos minutos durará la batería.",
    "source": "percent",
    "related": [
      "fracciones"
    ]
  },
  {
    "id": "daily-hielo-flota",
    "category": "Cocina",
    "lessonId": "rios",
    "title": "Los hielos flotan por algo que cambia al congelarse.",
    "body": "El hielo es menos denso que el agua líquida. Una misma masa ocupa más espacio al congelarse, y esa diferencia explica por qué los cubos quedan en la superficie de tu vaso.",
    "source": "density",
    "related": [
      "rios"
    ]
  },
  {
    "id": "daily-vaso-frio",
    "category": "Cocina",
    "lessonId": "rios",
    "title": "Las gotas de afuera del vaso no atravesaron el vidrio.",
    "body": "El aire contiene vapor de agua. Cuando se enfría junto a un vaso frío, parte de ese vapor puede condensarse en gotas sobre la superficie exterior.",
    "source": "condensation",
    "related": [
      "rios"
    ]
  },
  {
    "id": "daily-espejo-empanado",
    "category": "Casa y ciencia",
    "lessonId": "rios",
    "title": "El espejo empañado también cuenta una historia del agua.",
    "body": "El vapor del aire puede condensarse sobre un espejo más frío y formar gotitas. Es el mismo cambio de gas a líquido que aparece en otros momentos del ciclo del agua.",
    "source": "condensation",
    "related": [
      "rios"
    ]
  },
  {
    "id": "daily-ropa-seca",
    "category": "Casa y ciencia",
    "lessonId": "rios",
    "title": "El agua de la ropa puede irse sin hervir.",
    "body": "La evaporación convierte agua líquida en vapor sin exigir que hierva. Por eso una prenda mojada puede secarse al aire: parte de su agua pasa a la atmósfera.",
    "source": "cycle",
    "related": [
      "rios"
    ]
  },
  {
    "id": "daily-charco-desaparece",
    "category": "Agua y ciudad",
    "lessonId": "rios",
    "title": "Un charco puede desaparecer y el agua seguir viajando.",
    "body": "Parte del agua se evapora y parte puede infiltrarse en el suelo. Que deje de verse en la calle no significa que haya salido del ciclo del agua.",
    "source": "cycle",
    "related": [
      "rios"
    ]
  },
  {
    "id": "daily-pavimento-lluvia",
    "category": "Agua y ciudad",
    "lessonId": "rios",
    "title": "La lluvia toma otra ruta cuando encuentra pavimento.",
    "body": "Los techos y muchas superficies pavimentadas reducen la infiltración. Más agua escurre hacia desagües y cauces: cambiar el suelo también cambia el recorrido del agua.",
    "source": "runoff",
    "related": [
      "rios"
    ]
  },
  {
    "id": "daily-barrio-cuenca",
    "category": "Agua y ciudad",
    "lessonId": "rios",
    "title": "Tu calle forma parte de una cuenca.",
    "body": "Una cuenca reúne el terreno cuyo escurrimiento va hacia una salida común. Seguir el camino de la lluvia permite conectar tu barrio con arroyos, ríos y otros cuerpos de agua.",
    "source": "watershed",
    "related": [
      "rios"
    ]
  },
  {
    "id": "daily-agua-suelo",
    "category": "Agua y ciudad",
    "lessonId": "rios",
    "title": "El agua subterránea también participa en el viaje.",
    "body": "El agua puede infiltrarse y circular bajo la superficie, además de viajar por ríos. El ciclo conecta lugares visibles con otros que no podemos observar directamente desde la calle.",
    "source": "cycle",
    "related": [
      "rios"
    ]
  },
  {
    "id": "daily-cielo-azul",
    "category": "Cielo y clima",
    "lessonId": "optica",
    "title": "El azul del cielo empieza con luz que parecía blanca.",
    "body": "Las moléculas del aire dispersan la luz solar. La luz azul se dispersa más que la roja y llega a nuestros ojos desde muchas direcciones del cielo.",
    "source": "sky",
    "related": [
      "optica"
    ]
  },
  {
    "id": "daily-atardecer-rojo",
    "category": "Cielo y clima",
    "lessonId": "optica",
    "title": "Un atardecer cambia el camino de la luz.",
    "body": "Cuando el Sol está bajo, su luz atraviesa más atmósfera. Gran parte del azul se dispersa fuera del recorrido directo y destacan tonos rojizos y anaranjados.",
    "source": "sky",
    "related": [
      "optica"
    ]
  },
  {
    "id": "daily-estaciones-inclinacion",
    "category": "Cielo y clima",
    "lessonId": "venus",
    "title": "El verano no llega porque estemos mucho más cerca del Sol.",
    "body": "La inclinación del eje terrestre cambia cómo recibe luz cada hemisferio durante el año. La orientación y la duración de la iluminación explican las estaciones.",
    "source": "seasons",
    "related": [
      "venus"
    ]
  },
  {
    "id": "daily-hemisferios",
    "category": "Cielo y clima",
    "lessonId": "venus",
    "title": "Puede ser verano aquí e invierno al otro lado del planeta.",
    "body": "Cuando un hemisferio se inclina hacia el Sol, el otro queda orientado en sentido contrario. Por eso las estaciones del norte y del sur son opuestas.",
    "source": "seasons",
    "related": [
      "venus"
    ]
  },
  {
    "id": "daily-fases-luna",
    "category": "Cielo y clima",
    "lessonId": "venus",
    "title": "La Luna no cambia de forma cada semana.",
    "body": "Al moverse alrededor de la Tierra, vemos distintas porciones de su mitad iluminada por el Sol. Esas apariencias son las fases lunares, no cambios en la forma del satélite.",
    "source": "moon",
    "related": [
      "venus"
    ]
  },
  {
    "id": "daily-luna-dia",
    "category": "Cielo y clima",
    "lessonId": "venus",
    "title": "La Luna también tiene turno de día.",
    "body": "Puede verse de día cuando está sobre el horizonte y su brillo destaca lo suficiente. No pertenece solo a la noche: su posición respecto al Sol y a la Tierra va cambiando.",
    "source": "daymoon",
    "related": [
      "venus"
    ]
  },
  {
    "id": "daily-luz-luna",
    "category": "Cielo y clima",
    "lessonId": "venus",
    "title": "La luz de la Luna empezó en el Sol.",
    "body": "La Luna refleja luz solar. Incluso cuando parece una delgada curva, seguimos viendo la parte iluminada que apunta hacia nosotros desde esa posición.",
    "source": "moon",
    "related": [
      "venus",
      "optica"
    ]
  },
  {
    "id": "daily-relampago-trueno",
    "category": "Cielo y clima",
    "lessonId": "optica",
    "title": "El relámpago y el trueno llegan a ritmos distintos.",
    "body": "El trueno se produce cuando el aire calentado por el rayo se expande rápidamente. Vemos primero el destello porque la luz viaja mucho más rápido que el sonido.",
    "source": "thunder",
    "related": [
      "optica"
    ]
  },
  {
    "id": "daily-byte-ocho",
    "category": "Tecnología cotidiana",
    "lessonId": "foco",
    "title": "Un byte reúne ocho decisiones de dos opciones.",
    "body": "Un byte contiene ocho bits. Cada bit puede representarse con 0 o 1: combinar estados sencillos permite describir información mucho más compleja.",
    "source": "byte",
    "related": [
      "foco"
    ]
  },
  {
    "id": "daily-cuatro-bits",
    "category": "Tecnología cotidiana",
    "lessonId": "foco",
    "title": "Cuatro posiciones binarias permiten dieciséis combinaciones.",
    "body": "Si cada posición admite 0 o 1, hay 2 × 2 × 2 × 2 posibilidades. Un conjunto pequeño de estados puede producir más combinaciones de las que parece.",
    "source": "byte",
    "related": [
      "foco",
      "patrones"
    ]
  },
  {
    "id": "daily-gb-gib",
    "category": "Tecnología cotidiana",
    "lessonId": "foco",
    "title": "GB y GiB no cuentan exactamente lo mismo.",
    "body": "Un gigabyte usa mil millones de bytes; un gibibyte usa 1 073 741 824. Los prefijos distinguen agrupaciones decimales y binarias, aunque sus nombres se parezcan.",
    "source": "prefixes",
    "related": [
      "foco"
    ]
  },
  {
    "id": "daily-bits-bytes",
    "category": "Tecnología cotidiana",
    "lessonId": "fracciones",
    "title": "Megabits y megabytes no son la misma unidad.",
    "body": "Un byte contiene ocho bits. Por eso, antes de comparar una cantidad en MB con otra en Mb, hay que convertir las unidades; una letra cambia la cuenta.",
    "source": "prefixes",
    "related": [
      "fracciones",
      "foco"
    ]
  },
  {
    "id": "daily-reloj-celular",
    "category": "Tecnología cotidiana",
    "lessonId": "foco",
    "title": "La hora de tu celular tiene una red detrás.",
    "body": "Muchos dispositivos reciben la hora mediante redes que se apoyan en referencias atómicas. La sincronización conecta relojes de gran precisión con acciones tan comunes como enviar un mensaje.",
    "source": "clock",
    "related": [
      "foco"
    ]
  },
  {
    "id": "daily-gps-relatividad",
    "category": "Tecnología cotidiana",
    "lessonId": "venus",
    "title": "Para ubicarnos con GPS también cuenta la relatividad.",
    "body": "Los relojes de los satélites no avanzan exactamente al ritmo de los de la superficie. El sistema corrige esos efectos para que sus señales sigan siendo útiles al calcular posiciones.",
    "source": "gps",
    "related": [
      "venus",
      "patrones"
    ]
  },
  {
    "id": "daily-lumen-watt",
    "category": "Casa y ciencia",
    "lessonId": "foco",
    "title": "Más watts no siempre significan más luz.",
    "body": "Los lúmenes permiten comparar cuánta luz produce un foco; los watts expresan su potencia eléctrica. Dos tecnologías pueden dar un brillo parecido usando distinta potencia.",
    "source": "led",
    "related": [
      "foco"
    ]
  },
  {
    "id": "daily-luz-calida",
    "category": "Casa y ciencia",
    "lessonId": "optica",
    "title": "Una luz cálida puede ser tan brillante como una fría.",
    "body": "La apariencia cálida o fría describe el tono de la luz. El brillo se expresa con lúmenes: tono y cantidad de luz son características diferentes.",
    "source": "led",
    "related": [
      "optica"
    ]
  },
  {
    "id": "daily-burbuja-colores",
    "category": "Arte y mirada",
    "lessonId": "optica",
    "title": "Una burbuja puede mostrar colores sin llevar pintura.",
    "body": "La película de jabón tiene un espesor diminuto que va cambiando. La luz que interactúa con esa película produce bandas de colores que se mueven mientras la burbuja cambia.",
    "source": "bubblecolor",
    "related": [
      "optica"
    ]
  },
  {
    "id": "daily-burbuja-esfera",
    "category": "Casa y ciencia",
    "lessonId": "patrones",
    "title": "Una burbuja libre tiende a parecer una esfera.",
    "body": "La tensión superficial favorece reducir la superficie que encierra el aire. Para un volumen dado, una esfera tiene la menor área superficial; otras fuerzas pueden deformarla.",
    "source": "bubbles",
    "related": [
      "patrones"
    ]
  },
  {
    "id": "daily-sombras-color",
    "category": "Arte y mirada",
    "lessonId": "optica",
    "title": "Una sombra no siempre tiene que verse negra.",
    "body": "Si iluminas con varias luces de colores, un objeto puede bloquear una y dejar pasar las otras. La combinación que queda crea sombras de distintos colores.",
    "source": "shadows",
    "related": [
      "optica",
      "arte"
    ]
  },
  {
    "id": "daily-luces-rgb",
    "category": "Arte y mirada",
    "lessonId": "optica",
    "title": "Sumar luces de colores puede producir blanco.",
    "body": "Con intensidades adecuadas, luces rojas, verdes y azules se combinan para verse blancas. Mezclar luz no funciona igual que mezclar pinturas.",
    "source": "shadows",
    "related": [
      "optica",
      "arte"
    ]
  },
  {
    "id": "daily-vias-perspectiva",
    "category": "Arte y mirada",
    "lessonId": "arte",
    "title": "Las vías parecen juntarse, aunque sigan siendo paralelas.",
    "body": "La perspectiva lineal representa profundidad mediante líneas que convergen hacia un punto de fuga. Un dibujo plano puede sugerir una distancia que no tiene físicamente.",
    "source": "perspective",
    "related": [
      "arte"
    ]
  },
  {
    "id": "daily-objetos-lejanos",
    "category": "Arte y mirada",
    "lessonId": "arte",
    "title": "Un objeto pequeño en un cuadro puede sugerir mucha distancia.",
    "body": "La perspectiva usa relaciones de tamaño para representar profundidad. Comparar figuras cercanas y lejanas ayuda a descubrir cómo una imagen de dos dimensiones construye una escena.",
    "source": "perspective",
    "related": [
      "arte"
    ]
  },
  {
    "id": "daily-popote-agua",
    "category": "Casa y ciencia",
    "lessonId": "optica",
    "title": "El popote parece doblarse sin haberse roto.",
    "body": "La luz cambia de dirección al pasar entre agua y aire. Ese cambio, llamado refracción, hace que la parte sumergida parezca desplazada respecto a la que queda fuera.",
    "source": "refraction",
    "related": [
      "optica"
    ]
  },
  {
    "id": "daily-fibra-optica",
    "category": "Tecnología cotidiana",
    "lessonId": "optica",
    "title": "Un cable puede guiar información con luz.",
    "body": "Las fibras ópticas aprovechan la reflexión interna total para guiar luz por su interior. El comportamiento de un rayo también participa en la tecnología con la que nos comunicamos.",
    "source": "refraction",
    "related": [
      "optica",
      "foco"
    ]
  },
  {
    "id": "daily-palomitas-presion",
    "category": "Cocina",
    "lessonId": "patrones",
    "title": "Dentro de una palomita hay agua que ayuda al estallido.",
    "body": "Al calentarse el grano, el agua se transforma en vapor y aumenta la presión interior. Cuando la cubierta cede, el almidón se expande y forma la palomita.",
    "source": "popcornpressure",
    "related": [
      "patrones"
    ]
  },
  {
    "id": "daily-manzana-oxigeno",
    "category": "Cocina",
    "lessonId": "rios",
    "title": "Cortar una manzana abre la puerta a una reacción.",
    "body": "Al romper la piel, el interior entra en contacto con el oxígeno del aire. Algunas sustancias de la fruta reaccionan y aparecen tonos cafés en la superficie.",
    "source": "apple",
    "related": [
      "rios"
    ]
  },
  {
    "id": "daily-limon-manzana",
    "category": "Cocina",
    "lessonId": "rios",
    "title": "El limón puede cambiar la velocidad de una reacción.",
    "body": "La acidez del jugo de limón interfiere con la reacción que oscurece una manzana cortada. Observar dos trozos en condiciones distintas ayuda a comparar qué cambia.",
    "source": "apple",
    "related": [
      "rios"
    ]
  },
  {
    "id": "daily-palomitas-volumen",
    "category": "Cocina",
    "lessonId": "fracciones",
    "title": "El mismo número de granos puede ocupar mucho más espacio.",
    "body": "Al reventar, el interior del maíz se expande. Contar granos y medir el volumen ocupado responde preguntas diferentes: cantidad de piezas y espacio no son lo mismo.",
    "source": "popcorn",
    "related": [
      "fracciones"
    ]
  },
  {
    "id": "daily-promedio-camion",
    "category": "Datos y decisiones",
    "lessonId": "patrones",
    "title": "Un promedio puede esconder una espera muy distinta.",
    "body": "En las esperas 2, 2, 2, 2 y 32 minutos, la media es 8 y la mediana es 2. Un valor extremo cambia mucho la media.",
    "source": "data",
    "related": [
      "patrones"
    ]
  },
  {
    "id": "daily-grafica-ejes",
    "category": "Datos y decisiones",
    "lessonId": "patrones",
    "title": "Una gráfica puede exagerar sin cambiar sus números.",
    "body": "Recortar un eje o modificar el ancho de las barras puede alterar la impresión visual. Leer la escala, las unidades y las etiquetas ayuda a interpretar lo que se está comparando.",
    "source": "data",
    "related": [
      "patrones",
      "arte"
    ]
  },
  {
    "id": "daily-porcentaje-base",
    "category": "Datos y decisiones",
    "lessonId": "fracciones",
    "title": "El mismo 50% puede hablar de cantidades muy diferentes.",
    "body": "Pasar de 2 a 3 añade una unidad; pasar de 100 a 150 añade cincuenta. Ambos aumentos son de 50%: el porcentaje necesita una cantidad de referencia.",
    "source": "percent",
    "related": [
      "fracciones"
    ]
  },
  {
    "id": "daily-grafica-pastel",
    "category": "Datos y decisiones",
    "lessonId": "fracciones",
    "title": "Una gráfica de pastel también habla en fracciones.",
    "body": "Cada sector representa una proporción del total. Si un grupo ocupa la mitad del conjunto, su sector ocupa la mitad del círculo; primero hay que saber qué conjunto se contó.",
    "source": "data",
    "related": [
      "fracciones"
    ]
  }
] satisfies (Omit<DiscoveryFact,'image'|'source'>&{source:keyof typeof SOURCES})[];
export const DAILY_FACTS:DiscoveryFact[]=ITEMS.map(({source,...fact})=>({...fact,image:DISCOVERY_IMAGES[fact.id]??DISCOVERY_PLACEHOLDER,imageBackground:DISCOVERY_IMAGE_BACKGROUNDS[fact.id],source:SOURCES[source]}));
