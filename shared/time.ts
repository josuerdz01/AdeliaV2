export function learningDay(value:Date|string=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Mexico_City',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(value));
 const field=(type:string)=>parts.find(part=>part.type===type)!.value;return `${field('year')}-${field('month')}-${field('day')}`;
}
