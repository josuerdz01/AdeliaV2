import {CATEGORIES} from './activities';
import {DIAGNOSTIC} from './content';
import type {LessonId,Skill} from './types';

export type DiagnosticTopic=typeof CATEGORIES[number];
export type DiagnosticQuestion={question:string;options:string[];correct:number;skill:Skill;text?:string;halfBar?:boolean;strength:string};
export type TopicObservation={topic:DiagnosticTopic;correct:boolean[]};
type DiagnosticSet={questions:[DiagnosticQuestion,DiagnosticQuestion];lessons:LessonId[]};

// El cliente y el servidor comparten las preguntas: solo el servidor calcula los aciertos.
export const TOPIC_DIAGNOSTICS:Record<DiagnosticTopic,DiagnosticSet>={
 'Matemáticas':{lessons:['patrones','balanza','fracciones'],questions:[
  {...DIAGNOSTIC.math,skill:'fractions',halfBar:true,strength:'Reconociste una fracción equivalente a un medio en el primer ejercicio.'},
  {question:'Tienes 12 fichas y repartes la misma cantidad entre 3 personas. ¿Cuántas recibe cada una?',options:['3 fichas','4 fichas','6 fichas','9 fichas'],correct:1,skill:'logic',strength:'Encontraste un reparto en partes iguales en el segundo ejercicio.'},
 ]},
 'Ciencia':{lessons:['sombras','venus','optica'],questions:[
  {text:'Dos plantas iguales reciben la misma cantidad de agua. Una está junto a una ventana y la otra en un armario oscuro.',question:'¿Qué están cambiando para comparar las plantas?',options:['La cantidad de agua.','La luz que reciben.','El tipo de planta.','El tamaño de la maceta.'],correct:1,skill:'science',strength:'Identificaste qué condición cambia en el experimento de las plantas.'},
  {text:'Un cubo de hielo sobre un plato se convierte poco a poco en agua líquida.',question:'¿Qué observación puedes registrar directamente?',options:['El hielo quería derretirse.','Todos los materiales se derriten igual.','En el plato hay cada vez más agua líquida.','El agua dejó de existir.'],correct:2,skill:'science',strength:'Distinguiste una observación de una suposición en el ejercicio del hielo.'},
 ]},
 'Historia':{lessons:['linea-tiempo','independencia'],questions:[
  {text:'Una biblioteca abrió en 1995. En 2003 amplió su sala de lectura. En 2018 incorporó libros digitales.',question:'¿Qué ocurrió primero?',options:['Llegaron los libros digitales.','Se amplió la sala.','Se inauguró la biblioteca.','Todo ocurrió en el mismo año.'],correct:2,skill:'reading',strength:'Ordenaste los acontecimientos de la biblioteca usando sus fechas.'},
  {text:'Para conocer cómo era una escuela hace cincuenta años, un grupo reúne fotografías de esa época y entrevista a una persona que estudió allí.',question:'¿Qué ayuda más a investigar ese pasado?',options:['Comparar las fotografías con el testimonio.','Imaginar que era igual que hoy.','Usar solo una película de ficción.','Ignorar cuándo se tomaron las fotos.'],correct:0,skill:'reading',strength:'Reconociste dos fuentes que ayudan a investigar un hecho del pasado.'},
 ]},
 'Arte':{lessons:['colores','arte'],questions:[
  {text:'En un dibujo, una persona repite líneas curvas alrededor de una rueda para sugerir que está girando.',question:'¿Qué recurso sugiere movimiento?',options:['El precio del papel.','Las líneas curvas repetidas.','La fecha del dibujo.','El tamaño del marco.'],correct:1,skill:'reading',strength:'Relacionaste las líneas del dibujo con una sensación de movimiento.'},
  {text:'En un cartel de fondo azul oscuro aparece una estrella amarilla brillante. El resto de las figuras también es azul oscuro.',question:'¿Por qué destaca la estrella?',options:['Porque está hecha de papel.','Porque todas las figuras tienen el mismo color.','Porque su color contrasta con el fondo.','Porque el cartel no tiene líneas.'],correct:2,skill:'science',strength:'Identificaste cómo el contraste hace destacar una figura en el cartel.'},
 ]},
 'Geografía':{lessons:['brujula','rios'],questions:[
  {text:'En este mapa, el norte está arriba, el sur abajo, el este a la derecha y el oeste a la izquierda. La escuela está al norte de la plaza.',question:'Desde la plaza, ¿hacia dónde vas para llegar a la escuela?',options:['Al sur.','Al este.','Al oeste.','Al norte.'],correct:3,skill:'logic',strength:'Usaste los puntos cardinales para ubicar la escuela.'},
  {text:'Un río nace en una montaña, cruza un valle y desemboca en el mar.',question:'¿Qué recorrido sigue el agua según la descripción?',options:['Mar, valle, montaña.','Montaña, valle, mar.','Valle, mar, montaña.','Montaña, mar, valle.'],correct:1,skill:'reading',strength:'Reconstruiste el recorrido del río a partir de la descripción.'},
 ]},
 'Deportes':{lessons:['tiros'],questions:[
  {question:'Ana anota 2 de 4 tiros y Luis anota 3 de 6. ¿Quién acertó una parte mayor de sus tiros?',options:['Ana.','Luis.','Ambos acertaron la mitad.','No se puede comparar.'],correct:2,skill:'fractions',strength:'Comparaste la proporción de aciertos de dos rondas de tiros.'},
  {text:'En una carrera, gana quien recorre la misma distancia en menos tiempo. Leo tarda 18 segundos y Mar tarda 16.',question:'¿Quién termina primero?',options:['Mar.','Leo.','Llegan al mismo tiempo.','Quien tenga el número más alto.'],correct:0,skill:'logic',strength:'Aplicaste la regla de la carrera para comparar los tiempos.'},
 ]},
 'Entretenimiento':{lessons:['ritmo'],questions:[
  {question:'Un ritmo repite: palma, tambor, palma, tambor, palma… ¿Qué sigue?',options:['Palma.','Silencio.','Tambor.','Dos palmas.'],correct:2,skill:'logic',strength:'Encontraste el sonido que continúa el patrón del ritmo.'},
  {text:'En un juego avanzas dos casillas y retrocedes una en cada turno. Empiezas en la casilla cero.',question:'¿En qué casilla terminas después de un turno?',options:['Cero.','Uno.','Dos.','Tres.'],correct:1,skill:'logic',strength:'Seguiste los dos pasos de un turno para encontrar la casilla final.'},
 ]},
 'Tecnología':{lessons:['robot'],questions:[
  {text:'Un robot empieza en una casilla. Sigue estas instrucciones: un paso a la derecha y otro paso a la derecha.',question:'¿Dónde termina respecto de su inicio?',options:['Dos casillas a la derecha.','Dos casillas arriba.','En la misma casilla.','Una casilla a la izquierda.'],correct:0,skill:'logic',strength:'Seguiste una secuencia de instrucciones para ubicar al robot.'},
  {text:'Una lámpara automática se enciende solo si está oscuro y detecta movimiento. Está oscuro, pero no hay movimiento.',question:'¿Qué hace la lámpara con esa regla?',options:['Se enciende siempre.','Cambia de color.','Se queda apagada.','Ignora la regla.'],correct:2,skill:'logic',strength:'Aplicaste las dos condiciones de la lámpara automática.'},
 ]},
 'Lectura':{lessons:['rios','pistas-lectura','arte'],questions:[
  {...DIAGNOSTIC.reading,skill:'reading',strength:'Identificaste la idea principal en el texto del huerto.'},
  {text:'Lina guardó un paraguas mojado al entrar. Antes de sentarse, secó sus botas con un trapo.',question:'¿Qué conclusión está mejor apoyada por las pistas?',options:['Lina compró botas nuevas.','Afuera estaba lloviendo.','Era un día muy caluroso.','Lina venía de una piscina.'],correct:1,skill:'reading',strength:'Relacionaste las pistas del paraguas y las botas para sacar una conclusión.'},
 ]},
 'Lógica':{lessons:['puentes','foco','robot'],questions:[
  {question:'La secuencia es 2, 4, 6, 8… Si continúa con la misma regla, ¿qué número sigue?',options:['9','10','12','16'],correct:1,skill:'logic',strength:'Reconociste la regla que continúa una secuencia de números.'},
  {text:'Una puerta se abre solo cuando las dos llaves están activadas. Ahora solo una está activada.',question:'¿Qué ocurre con la puerta?',options:['Se abre siempre.','Se abre a la mitad.','Se queda cerrada.','Ya no necesita llaves.'],correct:2,skill:'logic',strength:'Aplicaste una regla que exige cumplir dos condiciones al mismo tiempo.'},
 ]},
};

export function initialTopic(interests:string[]):DiagnosticTopic{return CATEGORIES.find(topic=>interests[0]===topic)??'Matemáticas';}
