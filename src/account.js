/* Аккаунты: Supabase Auth напрямую через fetch. Ключ публичный, его можно показывать всем.
   Логин превращается в служебный адрес, писем на него никто не шлёт. */
const API=window.GS_API||{url:'https://rorznhfhjcqqcohfylsu.supabase.co',key:'sb_publishable_41IN8a41f5riQvDDor75kw_m2onD3ro'};
const mail=l=>l+'@geostan.ssshinplug.github.io';
const ERR={user_already_exists:'Такой логин уже занят.',email_exists:'Такой логин уже занят.',invalid_credentials:'Неверный логин или пароль.',weak_password:'Пароль слишком простой, придумай другой.',over_request_rate_limit:'Слишком много попыток, подожди пару минут.',signup_disabled:'Регистрация сейчас выключена.',unexpected_failure:'Регистрация пока не включена. Сейчас можно играть гостем.'};
const api=async(path,{method='POST',body,token}={})=>{
  let r;try{r=await fetch(API.url+'/auth/v1/'+path,{method,headers:{apikey:API.key,'content-type':'application/json',...(token&&{authorization:'Bearer '+token})},body:body&&JSON.stringify(body)})}
  catch{throw{net:1,say:'Нет связи с сервером. Проверь интернет или играй гостем.'}}
  const j=r.status===204?{}:await r.json().catch(()=>({}));
  if(!r.ok)throw{status:r.status,say:ERR[j.error_code||j.code]||'Не получилось, попробуй ещё раз.'};
  return j;
};
const ZERO={solo:0,best:0,sum:0,exact:0,duels:0,wins:0};
const tidyStats=o=>Object.fromEntries(Object.keys(ZERO).map(k=>[k,Math.max(0,Math.floor(+o?.[k]||0))]));
const maxStats=(a,b)=>Object.fromEntries(Object.keys(ZERO).map(k=>[k,Math.max(a[k],b[k])]));
let acc=store(LS,'geostan-acc'); /* {guest,login,at,rt,exp,stats} */
const saveAcc=()=>store(LS,'geostan-acc',acc);
const setSession=j=>{acc={login:j.user.email.split('@')[0],at:j.access_token,rt:j.refresh_token,exp:Date.now()+j.expires_in*1000,stats:tidyStats(j.user.user_metadata?.geostan)};saveAcc()};
let refreshing=null;
const token=()=>refreshing||=(async()=>{
  if(acc.exp-Date.now()>60000)return acc.at;
  const old=acc.stats,login=acc.login,j=await api('token?grant_type=refresh_token',{body:{refresh_token:acc.rt}});
  if(!acc||acc.login!==login)throw{};
  setSession(j);acc.stats=maxStats(acc.stats,old);saveAcc();return acc.at;
})().finally(()=>refreshing=null);
const Acc={
  async up(login,password){const mine=acc?.guest?acc.stats:ZERO,j=await api('signup',{body:{email:mail(login),password,data:{geostan:mine}}});if(!j.access_token)throw{say:'Регистрация пока не включена. Сейчас можно играть гостем.'};setSession(j)},
  async in(login,password){setSession(await api('token?grant_type=password',{body:{email:mail(login),password}}))},
  guest(){acc=store(LS,'geostan-guest')||{guest:1,login:'Гость '+(1000+rnd(9000)),stats:{...ZERO}};saveAcc()},
  out(){const t=acc?.at;if(acc?.guest)store(LS,'geostan-guest',acc);acc=null;store(LS,'geostan-acc',null);if(t)api('logout?scope=local',{token:t}).catch(()=>{})},
  async sync(){if(!acc||acc.guest)return;const l=acc.login;
    try{const t=await token();if(acc?.login!==l)return;await api('user',{method:'PUT',token:t,body:{data:{geostan:acc.stats}}})}
    catch(e){if((e.status===400||e.status===401||e.status===403)&&acc?.login===l&&!role){Acc.out();render();$('aerr').textContent='Войди заново.'}}},
  async pull(){if(!acc||acc.guest)return;const l=acc.login;
    try{const u=await api('user',{method:'GET',token:await token()});if(acc?.login!==l)return;const s=tidyStats(u.user_metadata?.geostan),m=maxStats(s,acc.stats);acc.stats=m;saveAcc();if(JSON.stringify(s)!==JSON.stringify(m))Acc.sync();if(shown==='menu')drawMenu()}
    catch(e){if((e.status===400||e.status===401||e.status===403)&&acc?.login===l&&!role){Acc.out();render();$('aerr').textContent='Войди заново.'}}},
  add(f){if(!acc)return;f(acc.stats);saveAcc();if(acc.guest)store(LS,'geostan-guest',acc);Acc.sync()}
};
