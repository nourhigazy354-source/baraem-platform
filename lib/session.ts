export type Session={access_token:string;refresh_token?:string;expires_at?:number;email?:string};
export const SESSION_KEY="baraem-session";
export const TEACHER_KEY="baraem-teacher";
export function emailFromToken(token:string):string{
  try{
    const p=token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");
    const json=JSON.parse(decodeURIComponent(escape(atob(p))));
    return String(json.email||"").toLowerCase();
  }catch{return "";}
}
export function getSession():Session|null{
  try{
    const raw=localStorage.getItem(SESSION_KEY);if(!raw)return null;
    const s=JSON.parse(raw) as Session;
    if(!s.access_token)return null;
    if(s.expires_at&&Date.now()/1000>s.expires_at){localStorage.removeItem(SESSION_KEY);return null;}
    if(!s.email)s.email=emailFromToken(s.access_token);
    return s;
  }catch{return null;}
}
export function saveSession(s:Session){
  const session={...s,email:(s.email||emailFromToken(s.access_token)).toLowerCase()};
  try{localStorage.setItem(SESSION_KEY,JSON.stringify(session));}catch{}
  return session;
}
export function getTeacher():{email:string;name:string}{
  const s=getSession();const email=(s?.email||"").toLowerCase();
  try{
    const t=JSON.parse(localStorage.getItem(TEACHER_KEY)||"{}");
    if(t.email&&String(t.email).toLowerCase()===email&&t.name)return{email,name:String(t.name)};
  }catch{}
  return{email,name:email?email.split("@")[0]:""};
}
export function saveTeacher(email:string,name:string){
  try{localStorage.setItem(TEACHER_KEY,JSON.stringify({email:email.toLowerCase(),name}));}catch{}
}
export function clearSession(){
  try{localStorage.removeItem(SESSION_KEY);}catch{}
}
