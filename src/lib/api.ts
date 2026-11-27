export class ApiError extends Error{constructor(message:string,public status:number,public code?:string){super(message);}}
export async function api<T>(path:string,options:RequestInit={}):Promise<T>{
 const response=await fetch(`/api${path}`,{credentials:'same-origin',...options,headers:{'Content-Type':'application/json',...options.headers}});
 const data=await response.json().catch(()=>({error:'La conexión con ADELia se interrumpió.'}));if(!response.ok)throw new ApiError(data.error??'No pudimos completar la operación.',response.status,data.code);return data as T;
}
export const post=<T,>(path:string,body:unknown)=>api<T>(path,{method:'POST',body:JSON.stringify(body)});
