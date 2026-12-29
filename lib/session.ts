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
    // Keep an expired session when it still has a refresh_token so the
    // dashboard can renew it (GIS/magic-link access tokens last ~1h).
    if(s.expires_at&&Date.now()/1000>s.expires_at&&!s.refresh_token){localStorage.removeItem(SESSION_KEY);return null;}
    if(!s.email)s.email=emailFromToken(s.access_token);
    return s;
  }catch{return null;}
}
export function saveSession(s:Session){
  const session={...s,email:(s.email||emailFromToken(s.access_token)).toLowerCase()};
  try{localStorage.setItem(SESSION_KEY,JSON.stringify(session));}catch{}
  return session;
}
export async function refreshSession(sbUrl:string,sbKey:string):Promise<Session|null>{
  const s=getSession();if(!s?.refresh_token)return null;
  try{
    const r=await fetch(`${sbUrl}/auth/v1/token?grant_type=refresh_token`,{
      method:"POST",headers:{apikey:sbKey,"Content-Type":"application/json"},
      body:JSON.stringify({refresh_token:s.refresh_token})});
    const data=await r.json().catch(()=>null);
    if(!r.ok||!data?.access_token)return null;
    return saveSession({access_token:data.access_token,
      refresh_token:data.refresh_token||s.refresh_token,
      expires_at:data.expires_at?Number(data.expires_at):(data.expires_in?Math.floor(Date.now()/1000)+Number(data.expires_in):undefined),
      email:String(data.user?.email||s.email||emailFromToken(data.access_token)).toLowerCase()});
  }catch{return null;}
}
export function nameFromToken(token:string):string{
  try{
    const p=token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");
    const json=JSON.parse(decodeURIComponent(escape(atob(p))));
    const m=json.user_metadata||{};
    return String(m.teacher_name||m.full_name||m.name||"").trim();
  }catch{return "";}
}
export function surnameFromToken(token:string):string{
  try{
    const p=token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");
    const json=JSON.parse(decodeURIComponent(escape(atob(p))));
    const m=json.user_metadata||{};
    return String(m.teacher_surname||m.family_name||"").trim();
  }catch{return "";}
}
export function getTeacher():{email:string;name:string;surname:string}{
  const s=getSession();const email=(s?.email||"").toLowerCase();
  // Name saved at signup lives in Supabase user metadata (inside the JWT),
  // so it shows after password login on any device, not only this browser.
  const metaName=s?.access_token?nameFromToken(s.access_token):"";
  const metaSurname=s?.access_token?surnameFromToken(s.access_token):"";
  try{
    const t=JSON.parse(localStorage.getItem(TEACHER_KEY)||"{}");
    const localOk=t.email&&String(t.email).toLowerCase()===email;
    const name=metaName||(localOk?String(t.name||""):"");
    let surname=metaSurname||(localOk?String(t.surname||""):"");
    // Google gives only a full name ("Nour Higazy") with no separate surname:
    // derive it from the last word so the dashboard does not warn it is missing.
    if(!surname&&name.trim().split(/\s+/).length>1)surname=name.trim().split(/\s+/).pop()||"";
    if(name){saveTeacher(email,name,surname);return{email,name,surname};}
  }catch{}
  return{email,name:email?email.split("@")[0]:"",surname:metaSurname};
}
export function saveTeacher(email:string,name:string,surname=""){
  try{localStorage.setItem(TEACHER_KEY,JSON.stringify({email:email.toLowerCase(),name,surname}));}catch{}
}
export function clearSession(){
  try{localStorage.removeItem(SESSION_KEY);}catch{}
}

export function userIdFromToken(token:string):string{
  try{
    const p=token.split(".")[1].replace(/-/g,"+").replace(/_/g,"/");
    return String(JSON.parse(decodeURIComponent(escape(atob(p)))).sub||"");
  }catch{return "";}
}
