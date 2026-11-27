export const DEFAULT_TEXT_MODEL='gpt-6-luna';
export function fastSettings(model:string){return /^gpt-[56]/.test(model)?{reasoning:{effort:'none'}}:{temperature:.2};}
