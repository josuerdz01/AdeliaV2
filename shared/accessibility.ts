import type {AccessibilityPreferences,LearningStep,LessonId,Profile,Progress} from './types';

export const DEFAULT_ACCESSIBILITY:AccessibilityPreferences={vision:'standard',dictation:false};
export const VISION_OPTIONS=[
 {value:'standard',title:'Presentación habitual',description:'Conserva los colores y el tamaño de texto actuales.'},
 {value:'low-vision',title:'Baja visión',description:'Texto más grande, mayor contraste y controles más visibles.'},
 {value:'nonvisual',title:'Uso sin apoyo visual',description:'Para personas ciegas o que usan lector de pantalla: descripciones, teclado y lectura en voz alta.'},
] as const;
const levels:Record<LessonId,1|2|3>={patrones:1,foco:1,rios:1,fracciones:2,venus:2,arte:2,independencia:2,optica:3};
export function buildLearningPath(accessibility:AccessibilityPreferences,mathCorrect:boolean,readingCorrect:boolean):LearningStep[]{
 const supported=accessibility.vision!=='standard';
 const first=!mathCorrect?(supported?'patrones':'fracciones'):!readingCorrect?'rios':supported?'foco':'patrones';
 const all:LessonId[]=['patrones','foco','rios','fracciones','venus','arte','independencia','optica'];
 const order=[first,...all.filter(id=>id!==first)] as LessonId[];
 return order.map(lessonId=>({lessonId,level:levels[lessonId],support:[
  accessibility.vision==='nonvisual'?'Escucha o lee la descripción y usa los controles con teclado.':accessibility.vision==='low-vision'?'Usa el texto ampliado, el contraste alto y la lectura en voz alta.':'Puedes leer o escuchar las indicaciones.',
  levels[lessonId]===1?'Comienza con una regla o un texto breve.':levels[lessonId]===2?'Relaciona lo aprendido con una representación o un reto nuevo.':'Explora varias variables con su descripción textual.',
  accessibility.dictation?'Puedes dictar tu explicación y revisarla antes de enviarla.':'Explica con tus palabras cómo llegaste a tu idea.',
 ].join(' ')}));
}
export function nextLearningLesson(profile:Profile|undefined,progress:Progress|undefined){
 return profile?.assessment?.learningPath?.find(step=>!progress?.completed.includes(step.lessonId))?.lessonId??profile?.assessment?.nextLesson??'fracciones';
}
