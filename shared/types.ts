import type {TopicObservation} from './diagnostics';
export type Skill = 'fractions' | 'reading' | 'science' | 'logic';
export type AccessibilityPreferences={vision:'standard'|'low-vision'|'nonvisual';dictation:boolean;readAloud?:boolean};
export type LessonId='fracciones'|'rios'|'venus'|'arte'|'optica'|'independencia'|'patrones'|'foco'|'balanza'|'sombras'|'linea-tiempo'|'colores'|'brujula'|'tiros'|'ritmo'|'robot'|'pistas-lectura'|'puentes';
export type LearningStep={lessonId:LessonId;level:1|2|3;support:string};
export type RoutePlan = {welcome:string; strengths:string[]; focus:string[]; nextLesson:string; explanation:string; evidence:string; source:'openai'; model:string;learningPath?:LearningStep[];observed?:{mathCorrect?:boolean;readingCorrect?:boolean;diagnostic?:TopicObservation}};
export type Profile = {id:string; alias:string; stage:string; interests:string[]; preference:string; readingEnjoyment?:string;readingConfidence?:string;onboarded:boolean; email:string|null; assessment:RoutePlan|null; textScale:number;accessibility:AccessibilityPreferences};
export type Attempt = {id:string; lessonId:string; skill:Skill; correct:boolean; hints:number; explanation:string; createdAt:string; completed:boolean};
export type Progress = {attempts:Attempt[]; completed:string[]; saved:string[]};
export type ReasoningFeedback = {status:'clear'|'developing'|'unavailable';feedback:string;source:'openai'|'guide';miniLesson?:{explanation:string;prompt:string}};
export type AttemptResult = {correct:boolean;completed:boolean;feedback:string;reasoning:ReasoningFeedback|null};
export type Bootstrap = {profile:Profile; progress:Progress; aiAvailable:boolean; classCode:string|null};
export type Lesson = {id:string; title:string; category:string; skill:Skill; image:string; color:string; minutes:number; eyebrow:string; description:string; text:string; question:string; options:string[]; correct:number; why:string; hints:string[]};
export type ClassroomStudent = {id:string; alias:string; completed:string[]; attempts:number; correct:number; hints:number; focus:{skill:Skill; label:string; evidence:string; status:'practice'|'progress'|'none'}[]; lastActivity:string|null;activity?:{daysActive:number;discoveriesViewed:number;exercisesOpened:number;week:{date:string;attempts:number;correct:number}[];recent:Attempt[];skills:{skill:Skill;attempts:number;correct:number}[]}};
export type Classroom = {id:string; name:string; code:string; isDemo:boolean; students:ClassroomStudent[]; summary:{studentCount:number; activeCount:number; completedCount:number; focus:{skill:Skill; label:string; count:number}[]}};
export type ProjectionState = {code:string; title:string; questionIndex:number; revealed:boolean; phase:'question'|'discussion'|'answer'|'finished'; question:{title:string; options:string[]; image:string; category:string; answer?:number; explanation?:string}; participants:number; total:number; scores:{alias:string; points:number}[]};

export type AppNotification={id:string;title:string;body:string;href:string;read:boolean;createdAt:string};
