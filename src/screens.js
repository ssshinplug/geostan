/* ===== Экраны ===== */
const hue=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))%997,7);
const AVC=['#0675a3','#b3472a','#1f7a55','#8a3f8f','#a36a00','#2f52b8','#a82b57'];
const ava=(p,c)=>{const e=mk('span',{className:'ava',textContent:[...p.name][0].toUpperCase()});e.style.setProperty('--c',c||AVC[hue(p.name)%AVC.length]);return e};
const who=(p,wait)=>mk('div',{className:p?'':'wait'},p?ava(p):mk('span',{className:'ava',textContent:'?'}),mk('span',{textContent:p?p.name:wait}));
const vs=(a,b,w)=>[who(a,w),mk('em',{textContent:'VS'}),who(b,w)];
const toast=t=>{const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,4200)};
const still=()=>!conf.anim||matchMedia('(prefers-reduced-motion:reduce)').matches;
const statList=s=>[[num(s.best),'Рекорд соло'],[num(s.solo),'Игр соло'],[num(s.solo?s.sum/s.solo:0),'В среднем за игру'],[num(s.exact),'Точных попаданий'],[num(s.duels),'Дуэлей'],[num(s.wins),'Побед']];
let amode='in';
function drawAuth(){
  const up=amode==='up';document.querySelectorAll('#amode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===amode));
  $('ago').textContent=up?'Создать аккаунт':'Войти';$('apass').autocomplete=up?'new-password':'current-password';
  $('ahint').textContent=up?'Логин: 3–20 латинских букв, цифр, _ или -. Пароль от 6 символов. Запомни его: восстановить пароль нельзя.':'Аккаунт хранит рекорд и победы на всех устройствах.';
  $('invite').hidden=!wantCode;$('invite').textContent=wantCode?`Друг зовёт тебя в дуэль ${wantCode}. Войди или играй гостем.`:'';
}
function drawMenu(){
  document.querySelectorAll('#segtime button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===conf.time));
  document.querySelectorAll('#segmove button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===conf.move));
  document.querySelectorAll('.city').forEach(b=>b.setAttribute('aria-pressed',conf.cities.includes(b.dataset.k)));
  const n=conf.cities.length;$('ccount').textContent=n?'Где играем: '+n:'Выбери город';$('bsolo').disabled=$('bhost').disabled=!n;
  if(!acc)return;
  $('mprof').replaceChildren(ava({name:acc.login}),mk('span',{textContent:acc.login}));
  const L=statList(acc.stats);$('mstats').replaceChildren(...[L[0],L[1],L[5]].map(([b,t])=>mk('div',{},mk('b',{textContent:b}),mk('span',{textContent:t}))));
}
function drawProf(){
  $('pname').textContent=acc.login;$('pstats').replaceChildren(...statList(acc.stats).map(([b,t])=>mk('div',{},mk('b',{textContent:b}),mk('span',{textContent:t}))));
  $('pnote').textContent=acc.guest?'Ты играешь гостем, результаты хранятся только в этом браузере. Зарегистрируйся, и они перейдут в аккаунт.':'Результаты сохраняются в аккаунте.';
  $('pout').textContent=acc.guest?'Войти или зарегистрироваться':'Выйти из аккаунта';
}
const cfgText=c=>(c.cities.length>6?'Городов: '+c.cities.length:c.cities.map(k=>CITY[k][0]).join(', '))+'. '+(c.time?c.time/60+' мин на раунд':'Без лимита времени')+', '+(c.move?'можно ходить':'один кадр')+'.';
function lobbyNote(t){$('lerr').hidden=!t;$('lerr').textContent=t||''}
function drawLobby(){
  const g=role==='guest',f=foe();
  $('lcode').textContent=room;$('ltitle').textContent=g?(S?'Ты в комнате':'Захожу в комнату'):'Код комнаты';
  $('lhint').hidden=g||!!f;$('lvs').replaceChildren(...vs({name:ME.name},f,g?'Ищу хозяина…':'Жду друга…'));
  $('lcfg').textContent=S?cfgText(S.cfg):'';$('lcopy').hidden=g||!!f;$('lstart').hidden=g||!f;$('lstart').disabled=!f||foeAway();
  if(g&&S)lobbyNote(myself()?'Ждём, когда хозяин начнёт дуэль.':'');else if(!g)lobbyNote(f&&foeAway()?f.name+' не на связи.':'');
}
function drawCover(){
  const m=mult(S.round),duel=S.mode==='duel',t=mk('h2',{textContent:`Раунд ${S.round}`+(duel?'':` из ${SOLO}`)}),v=mk('div',{className:'vs'});
  if(duel)v.append(...vs(myself(),foe()));
  const l=mk('div');l.innerHTML=SUN;$('cover').replaceChildren(...(duel?[v]:[]),t,mk('p',{textContent:duel&&m>1?`Урон ×${String(m).replace('.',',')}`:'Едем на случайную улицу…'}),l);
}
function card(el,p,isFoe){
  const duel=S.mode==='duel',b=mk('div'),st=isFoe&&foeAway()?'Не на связи':!duel?'очков всего':p.done?'Ответ дан':p.skip?'Просит другое место':'Ищет место';
  b.append(mk('div',{className:'nm'},mk('b',{textContent:p.name}),mk('strong',{textContent:num(duel?p.hp:p.total)})));
  if(duel){const i=mk('i');i.style.width=p.hp/HP*100+'%';b.append(mk('div',{className:'bar'},i))}
  else b.append(mk('div',{className:'dots'},...Array.from({length:SOLO},(_,i)=>mk('i',{className:i+1<S.round?'d':i+1===S.round?'n':''}))));
  b.append(mk('small',{textContent:st}));el.replaceChildren(ava(p,isFoe?FOEC:MEC),b);
}
function drawGame(){
  const me=myself(),f=foe();if(!me)return;
  if(panoN!==S.loc.n||shown!=='game'){panoN=S.loc.n;openRound()}
  card($('hme'),me);$('hfoe').hidden=!f;if(f)card($('hfoe'),f,true);
  const m=mult(S.round);$('rn').textContent=S.mode==='solo'?`Раунд ${S.round} из ${SOLO}`:`Раунд ${S.round}`+(m>1?`, ×${String(m).replace('.',',')}`:'');
  const done=me.done||ME.locked===S.loc.n,g=$('bguess');g.disabled=done||!ME.pin;
  g.textContent=done?(f?'Ждём друга':'Готово'):ME.pin?'Я здесь!':'Поставь метку на карте';
  $('tback').hidden=!S.cfg.move;const sk=me.skip||ME.skip===S.loc.n;$('tskip').disabled=sk||done;$('tskip').textContent=sk?'Ждём согласия':f?.skip?'Сменить место? Да':'Другое место';
}
/* Счёт набегает от нуля */
function countUp(e,to,fmt=num){
  if(still()||!to){e.textContent=fmt(to);return}
  const t0=performance.now(),D=900;let beep=0;
  const f=t=>{if(!e.isConnected)return;const k=Math.min(1,(t-t0)/D);e.textContent=fmt(to*(1-(1-k)**3));if(k<1){if(t-beep>70){beep=t;SND.play('count')}requestAnimationFrame(f)}};requestAnimationFrame(f);
}
const grow=(w,c)=>{const i=mk('i'),b=mk('div',{className:'bar'},i);b.style.setProperty('--c',c);i.style.width=still()?w+'%':'0%';if(!still())requestAnimationFrame(()=>requestAnimationFrame(()=>i.style.width=w+'%'));return b};
let resN=null;
function drawRes(){
  const me=myself(),f=foe();if(!me)return;
  const solo=S.mode==='solo',fin=S.over&&solo,key=S.loc.n+'r';
  if(resN!==key||shown!=='res'){
    resN=key;requestAnimationFrame(()=>S?.phase==='result'&&drawResult(fin));
    const T=$('rtitle');
    if(fin)countUp(T,me.total,v=>`Итог: ${num(v)} из 25 000`);
    else if(solo)countUp(T,me.pts,v=>`${num(v)} очков`);
    else T.textContent=S.over?(S.win===myId?'Победа!':`${f?.name} побеждает`):me.pts===f.pts?'Ничья в раунде':me.pts>f.pts?'Раунд твой!':`Раунд за игроком ${f.name}`;
    const body=[];
    if(fin)body.push(mk('div',{className:'sum'},...S.hist.map((h,i)=>mk('div',{},mk('span',{textContent:CITY[h.loc.k][0]}),mk('b',{textContent:num(h.pts)}),mk('span',{textContent:far(h.km)})))));
    else{
      body.push(mk('div',{className:'lines'},...[me,f].filter(Boolean).map(p=>{const c=p===me?MEC:FOEC,s=mk('strong'),m=mk('div',{className:'m'},grow(p.pts/50,c));
        const t=mk('span',{textContent:far(p.km)});if(p.dmg)t.append(', ',mk('span',{className:'dmg',textContent:'урон −'+num(p.dmg)}));m.append(t);const l=mk('div',{className:'ln'},ava(p,c),mk('b',{textContent:p.name}),s,m);setTimeout(()=>countUp(s,p.pts),0);return l})));
      if(!solo)body.push(mk('div',{className:'hps'},...[me,f].map(p=>mk('div',{},`Здоровье ${p.name}: ${num(p.hp)}`,grow(p.hp/HP*100,p===me?MEC:FOEC)))));
    }
    $('rbody').replaceChildren(...body);
    const[a,b]=at(S.loc.k,S.loc.i);
    $('rsub').replaceChildren(fin?(newBest?'Новый рекорд! ':''):`${CITY[S.loc.k][0]}, раунд ${S.round}. `+(solo?`Всего ${num(me.total)}. `:''),mk('a',{href:`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${a.toFixed(5)},${b.toFixed(5)}`,target:'_blank',rel:'noopener',textContent:'Открыть место в Google Картах'}));
  }
  const n=$('rnext'),rd=me.ready||ME.ready===S.loc.n;n.disabled=rd&&!solo;
  n.textContent=rd&&f?(foeAway()?f.name+' не на связи':'Ждём друга'):S.over?(f?'Реванш':'Ещё раз'):solo&&S.round===SOLO-1?'Последний раунд':'Дальше';
}
/* Что изменилось с прошлого раза: отсюда звуки, статистика и салют */
let newBest=false;
function react(){
  const me=myself(),f=foe(),c=S&&{ph:S.phase,n:S.loc?.n,f:!!f,fd:!!f?.done},p=prev;prev=c;if(!c||!me)return;
  if(c.f&&p&&!p.f)SND.play('join');
  if(c.ph==='round'&&(!p||p.n!==c.n))SND.play('start');
  else if(c.ph==='round'&&c.fd&&p&&!p.fd&&!me.done){SND.play('alert');toast(f.name+' уже ответил. У тебя 15 секунд!')}
  if(c.ph==='result'&&(!p||p.ph!=='result')){
    const top=me.pts>=4000;
    if(S.over&&S.mode==='duel')SND.play(S.win===myId?'win':'lose');else if(S.over)SND.play('win');
    else if(me.dmg)SND.play('hit');else SND.play(top?'great':me.pts>=2000||f?'good':'low');
    if(top||(S.over&&(S.mode==='solo'||S.win===myId)))confetti();
    const k=(room||'solo')+c.n;
    if(store(SS,'geostan-counted')!==k){store(SS,'geostan-counted',k);newBest=false;
      if(me.pts===5000||S.over)Acc.add(s=>{if(me.pts===5000)s.exact++;if(!S.over)return;if(S.mode==='solo'){s.solo++;s.sum+=me.total;newBest=me.total>s.best;s.best=Math.max(s.best,me.total)}else{s.duels++;if(S.win===myId)s.wins++}})}
  }
}
function confetti(){
  if(still())return;const c=$('conf'),x=c.getContext('2d'),W=c.width=innerWidth,H=c.height=innerHeight,C=['#ffc21a','#13a9c9','#e5362c','#1f8a5f','#fff'];
  const P=Array.from({length:130},()=>({x:W/2+(Math.random()-.5)*W*.5,y:H*.55,vx:(Math.random()-.5)*15,vy:-8-Math.random()*13,r:Math.random()*6,s:5+Math.random()*7,c:C[rnd(5)]}));
  c.hidden=false;const t0=performance.now();
  const f=t=>{x.clearRect(0,0,W,H);for(const p of P){p.vy+=.35;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=.12;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()}if(t-t0<2600)requestAnimationFrame(f);else c.hidden=true};requestAnimationFrame(f);
}
function render(){
  const v=!acc?'auth':!role?'menu':!S||S.phase==='lobby'?'lobby':S.phase==='round'?'game':'res';
  if(S)react();
  for(const id of['auth','menu','lobby','game','res'])$(id).hidden=id!==v;
  document.body.classList.toggle('still',!conf.anim);
  if(v==='auth')drawAuth();if(v==='menu')drawMenu();if(v==='lobby')drawLobby();if(v==='game')drawGame();if(v==='res')drawRes();
  if(shown!==v){if(v==='lobby'&&!S)lobbyNote('');if(v!=='menu')document.querySelectorAll('dialog[open]').forEach(d=>d.id!=='dset'&&d.id!=='dblock'&&d.close());$('edge').classList.remove('on');scrollTo(0,0)}
  shown=v;tick();
}
