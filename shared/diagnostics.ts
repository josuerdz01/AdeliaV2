import type {LessonId,Skill} from './types';
import {schoolInterests} from './school';
import type {Subject,SchoolStage} from './school';

export type DiagnosticTopic=Subject;
export type DiagnosticQuestion={title:string;text:string;question:string;options:string[];correct:number;skill:Skill;halfBar?:boolean;strength:string};
export type TopicObservation={topic:DiagnosticTopic;correct:boolean[]};
type DiagnosticSet={questions:[DiagnosticQuestion,DiagnosticQuestion];lessons:LessonId[]};
type QuestionPair=DiagnosticSet['questions'];

// Situación → pregunta → opciones. Cliente y servidor usan la misma versión por etapa.
export const TOPIC_DIAGNOSTICS:Record<DiagnosticTopic,DiagnosticSet>={
 'Matemáticas':{lessons:['patrones','balanza','fracciones'],questions:[
  {title:'Una misma mitad',text:'Una barra representa una unidad. Está dividida en dos partes iguales y una está coloreada: la mitad de la barra, o 1/2.',question:'¿Qué fracción representa la misma cantidad que 1/2?',options:['1/3','2/4','2/3','1/4'],correct:1,skill:'fractions',halfBar:true,strength:'Reconociste otra forma de representar la mitad de una unidad.'},
  {title:'La mitad de una receta',text:'Para preparar una receta completa se necesita 1/2 taza de harina. Ana quiere preparar solo la mitad de esa receta.',question:'¿Cuánta harina necesita Ana?',options:['1 taza','1/2 taza','2 tazas','1/4 de taza'],correct:3,skill:'fractions',strength:'Relacionaste la mitad de la receta con la cantidad de harina necesaria.'},
 ]},
 'Español':{lessons:['rios','pistas-lectura','arte'],questions:[
  {title:'Un huerto para aprender',text:'En la escuela instalaron un huerto. Los grupos se turnan para regar las plantas. En clase comparan cuánto crecen y conversan sobre los cuidados que funcionan.',question:'¿Qué idea reúne mejor lo que cuenta el texto?',options:['Las plantas solo necesitan agua.','El huerto permite aprender y colaborar observando las plantas.','Cada grupo tiene una planta distinta.','Las clases se dejaron de impartir.'],correct:1,skill:'reading',strength:'Identificaste una idea que reúne las acciones del texto del huerto.'},
  {title:'Las pistas de Lina',text:'Lina entró al salón, cerró su paraguas mojado y lo dejó junto a la puerta. Antes de sentarse, secó sus botas con un trapo.',question:'¿Qué conclusión está mejor apoyada por estas pistas?',options:['Lina compró botas nuevas.','Afuera estaba lloviendo.','Era un día muy caluroso.','Lina venía de una piscina.'],correct:1,skill:'reading',strength:'Uniste las pistas del paraguas y las botas para sacar una conclusión.'},
 ]},
 'Ciencias':{lessons:['sombras','venus','optica'],questions:[
  {title:'Dos plantas, una comparación',text:'Sofía coloca dos plantas del mismo tipo y tamaño en macetas iguales. Les da la misma cantidad de agua durante una semana. Una recibe luz de una ventana y la otra permanece en un lugar oscuro.',question:'¿Qué condición cambia Sofía entre las dos plantas?',options:['La cantidad de agua.','La luz que reciben.','El tipo de planta.','El tamaño de la maceta.'],correct:1,skill:'science',strength:'Identificaste la condición que cambia en la comparación de las plantas.'},
  {title:'Lo que pasa con el hielo',text:'Un grupo deja un cubo de hielo sobre un plato. Al principio el cubo está sólido. Después de unos minutos, el cubo es más pequeño y hay agua líquida a su alrededor.',question:'¿Cuál de estas frases describe algo que el grupo puede observar?',options:['El hielo quería derretirse.','Todos los materiales se derriten igual.','En el plato aparece agua líquida mientras el hielo se hace más pequeño.','El agua deja de existir.'],correct:2,skill:'science',strength:'Distinguiste una observación del hielo de una suposición.'},
 ]},
};
const PRIMARY:Record<DiagnosticTopic,QuestionPair>={
 'Matemáticas':[
  {title:'Manzanas para compartir',text:'Hay seis manzanas. Luis las reparte entre dos platos y pone la misma cantidad en cada plato.',question:'¿Cuántas manzanas quedan en cada plato?',options:['2 manzanas','3 manzanas','4 manzanas','6 manzanas'],correct:1,skill:'logic',strength:'Encontraste un reparto igual de seis manzanas en dos platos.'},
  {title:'Los lápices de la caja',text:'En una caja hay cuatro lápices azules y tres lápices rojos. Todos están dentro de la misma caja.',question:'¿Cuántos lápices hay en total?',options:['1 lápiz','4 lápices','7 lápices','8 lápices'],correct:2,skill:'logic',strength:'Reuniste las dos cantidades para contar el total de lápices.'},
 ],
 'Español':[
  {title:'Una semilla en la ventana',text:'Eva puso una semilla en una maceta. La regó y la dejó junto a la ventana. Días después apareció una pequeña planta.',question:'¿Qué cuenta principalmente este texto?',options:['Eva cuidó una semilla y nació una planta.','Eva compró una ventana.','La maceta se rompió.','Eva guardó sus zapatos.'],correct:0,skill:'reading',strength:'Reconociste lo que sucede principalmente en el texto de Eva.'},
  {title:'Antes de salir',text:'Tomás miró la lluvia por la ventana. Se puso unas botas y tomó un paraguas antes de salir de casa.',question:'¿Para qué tomó Tomás el paraguas?',options:['Para guardar sus juguetes.','Para protegerse de la lluvia.','Para regar las plantas.','Para decorar su cuarto.'],correct:1,skill:'reading',strength:'Relacionaste la lluvia con la acción de tomar un paraguas.'},
 ],
 'Ciencias':[
  {title:'Un cubo de hielo al sol',text:'Mar deja un cubo de hielo en un plato al sol. Después de un rato, ve agua líquida donde estaba el hielo.',question:'¿Qué cambio ocurrió?',options:['El hielo se convirtió en agua líquida.','El hielo se convirtió en una piedra.','El plato se convirtió en hielo.','El agua desapareció para siempre.'],correct:0,skill:'science',strength:'Reconociste el cambio de hielo a agua líquida en esta situación.'},
  {title:'Una sombra en la pared',text:'Una linterna ilumina una pared. Dani coloca su mano entre la linterna y la pared. En la pared aparece una sombra con la forma de su mano.',question:'¿Qué está bloqueando parte de la luz?',options:['La pared.','La mano de Dani.','El aire del salón.','El color de la linterna.'],correct:1,skill:'science',strength:'Identificaste qué objeto bloquea la luz y forma la sombra.'},
 ],
};
const HIGH_SCHOOL:Record<DiagnosticTopic,QuestionPair>={
 'Matemáticas':[
  {title:'El costo de un envío',text:'Una empresa cobra 20 pesos fijos por preparar un envío y suma 5 pesos por cada kilogramo del paquete. El paquete de Sara pesa 4 kilogramos.',question:'¿Cuánto debe pagar Sara por el envío?',options:['20 pesos','25 pesos','40 pesos','100 pesos'],correct:2,skill:'logic',strength:'Combinaste un costo fijo con una cantidad que depende del peso.'},
  {title:'Una encuesta del grupo',text:'En una encuesta, tres de cada cinco estudiantes eligieron ir caminando a la escuela. Esa proporción se mantiene en todo el grupo.',question:'¿Qué porcentaje de estudiantes eligió ir caminando?',options:['30 %','50 %','60 %','80 %'],correct:2,skill:'fractions',strength:'Relacionaste la proporción tres de cada cinco con un porcentaje.'},
 ],
 'Español':[
  {title:'Una propuesta para el patio',text:'El consejo escolar propone plantar árboles en el patio porque en días soleados hay poca sombra. Para apoyar su propuesta, registró la temperatura en zonas con árboles y sin árboles durante una semana.',question:'¿Para qué se menciona el registro de temperaturas?',options:['Para cambiar el tema del texto.','Para aportar evidencia a favor de la propuesta.','Para afirmar que todas las escuelas son iguales.','Para describir el color de los árboles.'],correct:1,skill:'reading',strength:'Reconociste la función de una evidencia dentro de una propuesta.'},
  {title:'Un dato y una opinión',text:'El periódico escolar publica: «La biblioteca abrió dos horas más esta semana. Es el mejor cambio que ha hecho la escuela».',question:'¿Cuál afirmación del texto puede comprobarse con un registro de horarios?',options:['Es el mejor cambio de la escuela.','Todos prefieren la biblioteca.','La biblioteca abrió dos horas más esta semana.','La escuela nunca había mejorado.'],correct:2,skill:'reading',strength:'Distinguiste un dato comprobable de una valoración personal.'},
 ],
 'Ciencias':[
  {title:'Comparar sin cambiarlo todo',text:'Un equipo quiere investigar si la cantidad de luz cambia el crecimiento de una planta. Usará plantas del mismo tipo y tamaño inicial durante dos semanas.',question:'¿Qué diseño permite comparar mejor el efecto de la luz?',options:['Cambiar la luz, el agua y el tipo de planta a la vez.','Usar distinta luz y mantener iguales el agua, la tierra y el tiempo.','Usar una sola planta y no medir su crecimiento.','Comparar plantas de tipos y edades diferentes.'],correct:1,skill:'science',strength:'Elegiste una comparación que cambia un factor y mantiene los demás iguales.'},
  {title:'Leer el resultado de una prueba',text:'Durante tres pruebas, un equipo observó que una sombra aumentó al acercar la linterna al objeto. En cada prueba mantuvo fijos el objeto y la pantalla.',question:'¿Qué conclusión está respaldada por esas pruebas?',options:['Cualquier cambio hace más grande cualquier sombra.','La sombra no depende de la posición de la luz.','En estas condiciones, acercar la linterna aumentó la sombra.','Una sombra siempre tiene el mismo tamaño.'],correct:2,skill:'science',strength:'Elegiste una conclusión limitada a lo que mostraron las pruebas.'},
 ],
};
export function getDiagnostic(topic:DiagnosticTopic,stage:string):DiagnosticSet{
 const set=TOPIC_DIAGNOSTICS[topic];
 return {...set,questions:stage==='Primaria'?PRIMARY[topic]:stage==='Preparatoria'?HIGH_SCHOOL[topic]:set.questions};
}
export function initialTopic(interests:string[]):DiagnosticTopic{return schoolInterests(interests)[0]??'Matemáticas';}
export type {SchoolStage};
