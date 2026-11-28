import type {AccessibilityPreferences,LearningStep,LessonId,Profile,Progress} from './types';
import {TOPIC_DIAGNOSTICS,initialTopic} from './diagnostics';
import type {TopicObservation} from './diagnostics';
import {LEARNING_FORMATS,schoolSubject} from './school';
import {isInteractiveLesson} from './activities';

export const DEFAULT_ACCESSIBILITY:AccessibilityPreferences={vision:'standard',dictation:false,readAloud:false};
export const VISION_OPTIONS=[
 {value:'standard',title:'Así está bien para mí',description:'Usar el tamaño de letra y los colores actuales.'},
 {value:'low-vision',title:'Necesito ver todo más grande',description:'Aumentar las letras y el contraste para ver mejor.'},
 {value:'nonvisual',title:'Uso un lector de pantalla',description:'Usar descripciones y controles de teclado compatibles con mi lector de pantalla.'},
] as const;
const levels:Record<LessonId,1|2|3>={patrones:1,foco:1,rios:1,fracciones:2,venus:2,arte:2,independencia:2,optica:3,balanza:2,sombras:1,'linea-tiempo':1,colores:1,brujula:1,tiros:2,ritmo:1,robot:2,'pistas-lectura':2,puentes:1};
export function buildLearningPath(accessibility:AccessibilityPreferences,mathCorrect?:boolean,readingCorrect?:boolean,diagnostic?:TopicObservation,preference?:string):LearningStep[]{
 const supported=accessibility.vision!=='standard';
 const first=!mathCorrect?(supported?'patrones':'fracciones'):!readingCorrect?'rios':supported?'foco':'patrones';
 const all:LessonId[]=['patrones','foco','rios','fracciones','venus','arte','independencia','optica'];
 // Las rutas anteriores conservan su orden. Las nuevas empiezan por el tema evaluado;
 // los apoyos cambian la presentación, sin desviar a otra materia.
 const subject=diagnostic?schoolSubject(diagnostic.topic):undefined;
 const format=LEARNING_FORMATS.find(item=>item.label===preference);
 const topicLessons=subject?[...TOPIC_DIAGNOSTICS[subject].lessons].sort((a,b)=>format?.interactive===null||!format?0:Number(isInteractiveLesson(b)===format.interactive)-Number(isInteractiveLesson(a)===format.interactive)):undefined;
 const order=topicLessons?[...topicLessons,...(Object.keys(levels) as LessonId[]).filter(id=>!topicLessons.includes(id)).sort((a,b)=>levels[a]-levels[b])]:[first,...all.filter(id=>id!==first)] as LessonId[];
 return order.map(lessonId=>({lessonId,level:levels[lessonId],support:[
  accessibility.vision==='nonvisual'?'Usa las descripciones y los controles con teclado.':accessibility.vision==='low-vision'?'Usa el texto ampliado y el contraste alto.':'Lee las indicaciones a tu ritmo.',accessibility.readAloud?'También puedes escuchar con la voz de ADELia.':'',
  levels[lessonId]===1?'Comienza con una regla o un texto breve.':levels[lessonId]===2?'Relaciona lo aprendido con una representación o un reto nuevo.':'Prueba los controles y lee qué cambia.',
  accessibility.dictation?'Puedes dictar tu explicación y revisarla antes de enviarla.':'Explica con tus palabras cómo llegaste a tu idea.',
 ].join(' ')}));
}
export function nextLearningLesson(profile:Profile|undefined,progress:Progress|undefined){
 return profile?.assessment?.learningPath?.find(step=>!progress?.completed.includes(step.lessonId))?.lessonId??profile?.assessment?.nextLesson??TOPIC_DIAGNOSTICS[initialTopic(profile?.interests??[])].lessons[0];
}
