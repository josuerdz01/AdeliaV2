export const SCHOOL_STAGES=['Primaria','Secundaria','Preparatoria'] as const;
export type SchoolStage=typeof SCHOOL_STAGES[number];
export const SUBJECTS=['Matemáticas','Español','Ciencias'] as const;
export type Subject=typeof SUBJECTS[number];
const legacySubjects:Record<string,Subject>={Ciencia:'Ciencias',Lectura:'Español',Historia:'Español',Arte:'Español','Arte y Lectura':'Español',Geografía:'Ciencias',Deportes:'Matemáticas',Entretenimiento:'Matemáticas',Tecnología:'Matemáticas',Lógica:'Matemáticas'};
export function schoolSubject(value:string):Subject|undefined{return SUBJECTS.find(subject=>subject===value)??legacySubjects[value];}
export function schoolInterests(values:string[]){return [...new Set(values.map(schoolSubject).filter((value):value is Subject=>!!value))];}
export const LEARNING_FORMATS=[
 {label:'Experimentar en un laboratorio',description:'Mueve controles, combina elementos y observa qué cambia.',interactive:true},
 {label:'Leer y responder preguntas',description:'Lee un texto breve y relaciona sus ideas para responder.',interactive:false},
 {label:'Resolver retos con pistas',description:'Prueba una respuesta, pide una pista y explica cómo pensaste.',interactive:null},
] as const;
