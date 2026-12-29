/* ===== Экраны ===== */
const hue=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))%997,7);
const AVC=['#0b6fa0','#b3472a','#1f7a55','#7a4a9e','#946200','#3a5bb8','#a82b57'];
const ava=(p,c)=>{const e=mk('span',{className:'ava',textContent:[...p.name][0].toUpperCase()});e.style.setProperty('--c',c||AVC[hue(p.name)%AVC.length]);return e};
const who=p=>mk('div',{},ava(p),mk('span',{textContent:p.name}));
const vs=(a,b)=>mk('div',{className:'vs'},who(a),mk('em',{textContent:'VS'}),who(b));
const fx=m=>'×'+String(m).replace('.',',');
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
let bmap,dots={},tab=store(LS,'geostan-tab')||'solo';
const SIDE={kos:'l',kok:'l',shu:'b',bor:'t',tar:'b',tur:'l',shy:'b',kyz:'l',ala:'b',sem:'l'};
const toggleCity=k=>{conf.cities=conf.cities.includes(k)?conf.cities.filter(x=>x!==k):[...conf.cities,k];saveConf();SND.play('toggle');drawMenu();drawBg()};
/* Карта страны за панелью */
function drawBg(){
  if(!bmap){
    bmap=L.map('bmap',{zoomControl:false,dragging:false,scrollWheelZoom:false,doubleClickZoom:false,boxZoom:false,keyboard:false,touchZoom:false,zoomSnap:.05,zoomAnimation:false,attributionControl:false});L.polygon(OUTLINE,{color:'#4a5562',weight:1.5,fillColor:'#161a20',fillOpacity:1,interactive:false}).addTo(bmap);
    for(const k of KEYS)dots[k]=L.marker([CITY[k][2],CITY[k][3]],{keyboard:false,icon:L.divIcon({className:'dot '+(SIDE[k]||''),html:`<i></i><span>${CITY[k][0]}</span>`})}).addTo(bmap).on('click',()=>shown==='menu'&&toggleCity(k));
    const fit=()=>{if($('bg').hidden)return;const m=innerWidth<=760;bmap.invalidateSize({animate:false});bmap.fitBounds([[40.6,46.5],[55.400,87.300]],m?{paddingTopLeft:[10,14],paddingBottomRight:[10,innerHeight*(shown==='menu'?.72:.6)],animate:false}:{paddingTopLeft:[486,30],paddingBottomRight:[30,30],animate:false})};
    new ResizeObserver(fit).observe($('bmap'));drawBg.fit=fit;fit();
  }
  const on=(role&&S?S.cfg.cities:conf.cities);for(const k of KEYS)dots[k].getElement()?.classList.toggle('on',on.includes(k));
}
function drawMenu(){
  const d=tab==='duel';
  document.querySelectorAll('#mmode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===tab));
  $('psolo').hidden=$('bsolo').hidden=d;$('pduel').hidden=$('fduel').hidden=!d;
  document.querySelectorAll('#segtime button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===conf.time));
  document.querySelectorAll('#segmove button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===conf.move));
  document.querySelectorAll('.city').forEach(b=>b.setAttribute('aria-pressed',conf.cities.includes(b.dataset.k)));
  const n=conf.cities.length;$('ccount').textContent=n||'не выбраны';$('bsolo').disabled=$('bhost').disabled=!n;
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
  const g=role==='guest',f=foe(),slot=(p,t)=>p?mk('div',{className:'slot'},ava(p),mk('span',{textContent:p.name}),mk('small',{textContent:t})):mk('div',{className:'slot wait'},mk('span',{className:'ava',textContent:'?'}),mk('span',{textContent:t}));
  $('lcode').textContent=room;$('ltitle').textContent=g?(S?'Ты в комнате':'Захожу в комнату'):'Комната';
  $('lvs').replaceChildren(slot({name:ME.name},'Ты'),slot(f,f?(foeAway()?'Не на связи':'Готов'):g?'Ищу хозяина…':'Ждём друга…'));
  $('lcfg').textContent=S?cfgText(S.cfg):'';$('lcopy').hidden=g||!!f;$('lstart').hidden=g;$('lstart').disabled=!f||foeAway();
  if(g&&S)lobbyNote(myself()?'Ждём, когда хозяин начнёт дуэль.':'');else if(!g)lobbyNote('');
}
function drawCover(){
  const duel=S.mode==='duel',me=myself(),f=foe();
  $('cover').replaceChildren(...(duel&&S.round===1?[vs(me,f)]:[]),mk('h2',{textContent:`Раунд ${S.round}`}),mk('p',{textContent:duel?S.round===1?'Один на один, 6000 здоровья':`Твой множитель ${fx(me.mult)}, у соперника ${fx(f.mult)}`:`Из ${SOLO}`}));
}
/* Карточка игрока: имя, множитель, полоса здоровья */
function card(el,p,isFoe,hp=p.hp,m=p.mult){
  const nm=mk('div',{className:'nm'},ava(p),mk('b',{textContent:p.name})),st=isFoe&&foeAway()?'не на связи':S.phase==='round'&&p.done?'ответил':'';
  if(st)nm.append(mk('small',{textContent:st}));nm.append(mk('em',{className:m>1?'up':'',textContent:fx(m)}));
  const w=hp/HP*100+'%',i=mk('i'),u=mk('u');i.style.width=u.style.width=w;
  el.replaceChildren(nm,mk('div',{className:'hp'},u,i,mk('strong',{textContent:num(hp)})));
}
function drawGame(){
  const me=myself(),f=foe(),duel=S.mode==='duel';if(!me)return;
  if(panoN!==S.loc.n||shown!=='game'){panoN=S.loc.n;openRound()}
  $('hme').classList.toggle('solo',!duel);$('hfoe').hidden=!f;$('rn').textContent=duel?`Раунд ${S.round}`:`Раунд ${S.round} из ${SOLO}`;
  if(duel){card($('hme'),me);card($('hfoe'),f,true)}
  else $('hme').replaceChildren(mk('div',{className:'tot',textContent:num(me.total)}),mk('div',{className:'dots'},...Array.from({length:SOLO},(_,i)=>mk('i',{className:i+1<S.round?'d':i+1===S.round?'n':''}))));
  const done=me.done||ME.locked===S.loc.n,g=$('bguess');g.disabled=done||!ME.pin;
  g.textContent=done?'Ждём соперника':ME.pin?'Ответить':'Поставь метку на карте';
  $('tback').hidden=!S.cfg.move;$('tskip').hidden=duel;
}
/* Счёт набегает от нуля */
function countUp(e,to,fmt=num){
  if(still()||!to){e.textContent=fmt(to);return}
  const t0=performance.now(),D=900;let beep=0;
  const f=()=>{if(!e.isConnected)return;const t=performance.now(),k=Math.min(1,(t-t0)/D);e.textContent=fmt(to*(1-(1-k)**3));if(k<1){if(t-beep>70){beep=t;SND.play('count')}requestAnimationFrame(f)}};requestAnimationFrame(f);
}
let resN=null;
const at2=(ms,f)=>{const n=S.loc.n;return setTimeout(()=>S?.loc?.n===n&&S.phase==='result'&&f(),still()?0:ms)};
const gLink=()=>{const[a,b]=at(S.loc.k,S.loc.i);return mk('a',{href:`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${a.toFixed(5)},${b.toFixed(5)}`,target:'_blank',rel:'noopener',textContent:'Открыть в Google Картах'})};
/* Дуэль: очки, затем урон, затем здоровье и множитель */
function duelRound(me,f){
  const P=S.players,ix=p=>P.indexOf(p),r=S.res,won=r.win===me.id,W=r.win&&(won?me:f),L=W&&(won?f:me);
  card($('rme'),me,false,r.hp[ix(me)],r.mult[ix(me)]);card($('rfoe'),f,true,r.hp[ix(f)],r.mult[ix(f)]);$('rrn').textContent=`Раунд ${S.round}`;
  const sc=(p,c)=>{const n=mk('strong',{textContent:'0'}),e=mk('div',{className:'sc'},mk('span',{textContent:p.name}),n,mk('small',{textContent:far(p.km)}));e.style.setProperty('--c',c);setTimeout(()=>countUp(n,p.pts),0);if(p===L)at2(1100,()=>e.classList.add('lost'));return e};
  const c1=mk('span',{className:'hide',textContent:W?`${num(r.diff)} ${fx(r.mult[ix(W)])}`:'Поровну'}),c2=mk('b',{className:'hide',textContent:W?'−'+num(r.dmg):'0'}),c3=mk('span',{className:'hide',textContent:W?(won?'урон сопернику':'урон тебе'):'урона нет'}),calc=mk('div',{className:'calc'},c1,c2,c3);
  calc.style.setProperty('--hit',!W?'var(--mut)':won?'#58bdf0':'#ff8a80');
  const bump=mk('div',{className:'bump hide'});
  if(W)bump.append(won?'Твой множитель: ':`Множитель ${f.name}: `,mk('em',{textContent:`${fx(r.mult[ix(W)])} → ${fx(W.mult)}`}));else bump.append('Множители не изменились');
  $('rbody').replaceChildren(mk('div',{className:'duo'},sc(me,MEC),calc,sc(f,FOEC)));$('rbody').append(bump);
  if(!S.over){const i=mk('i',{id:'rbar'}),n=mk('div',{className:'next'},i);n.style.marginTop='14px';$('rbody').append(n)}
  $('rsub').replaceChildren(`${CITY[S.loc.k][0]}. `,gLink());
  at2(1050,()=>[c1,c2,c3].forEach(e=>e.classList.remove('hide')));
  if(W)at2(1700,()=>{const el=$(L===me?'rme':'rfoe'),h=el.querySelector('.hp');h.children[0].style.width=h.children[1].style.width=L.hp/HP*100+'%';countDown(h.children[2],r.hp[ix(L)],L.hp);el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake');SND.play(L===me?'hit':'deal')});
  at2(2500,()=>{bump.classList.remove('hide');if(W){const e=$(W===me?'rme':'rfoe').querySelector('em');e.textContent=fx(W.mult);e.className='up pop'}});
}
function countDown(e,a,b){if(still()){e.textContent=num(b);return}const t0=performance.now(),f=()=>{const k=Math.min(1,(performance.now()-t0)/800);e.textContent=num(a+(b-a)*k);if(k<1&&e.isConnected)requestAnimationFrame(f)};requestAnimationFrame(f)}
function duelFinal(me,f){
  const a=S.players.indexOf(me),z=1-a,won=S.win===me.id;$('rhud').hidden=true;
  const row=(c,...x)=>mk('div',{className:'tr '+c},...x.map(v=>v instanceof Node?v:mk('span',{textContent:v})));
  $('rbody').replaceChildren(mk('h2',{className:'ttl',textContent:won?'Победа!':'Поражение'}),mk('p',{className:'sub',textContent:`${won?'Осталось здоровья':'У соперника осталось'}: ${num(won?me.hp:f.hp)}. Раундов: ${S.round}.`}),
    mk('div',{className:'tb'},row('h','','Город',me.name,f.name,'Урон'),...S.hist.map((h,i)=>row('',i+1,CITY[h.loc.k][0],mk('span',{className:h.win===me.id?'w':'',textContent:num(h.pts[a])}),mk('span',{className:h.win===f.id?'w':'',textContent:num(h.pts[z])}),mk('span',{className:h.win===me.id?'a':h.win?'z':'',textContent:h.dmg?(h.win===me.id?'':'−')+num(h.dmg):'0'})))));
  $('rsub').replaceChildren();$('ract').hidden=false;drawResult(true);SND.play(won?'win':'lose');if(won)confetti();
}
function soloRound(me,fin){
  const n=mk('h2',{className:'ttl',textContent:'0'}),bar=mk('i');bar.style.width=still()?'':'0%';const w=(fin?me.total/250:me.pts/50)+'%';
  const b=mk('div',{className:'solo1'},n,mk('span',{textContent:fin?'из 25 000':far(me.km)}),mk('div',{className:'meter'},bar));$('rbody').replaceChildren(b);
  if(fin)$('rbody').append(mk('div',{className:'sum'},...S.hist.map(h=>mk('div',{},mk('span',{textContent:CITY[h.loc.k][0]}),mk('b',{textContent:num(h.pts[0])}),mk('span',{textContent:far(h.km[0])})))));
  requestAnimationFrame(()=>requestAnimationFrame(()=>bar.style.width=w));countUp(n,fin?me.total:me.pts);
  $('rsub').replaceChildren(fin?(newBest?'Новый рекорд! ':''):`${CITY[S.loc.k][0]}, раунд ${S.round} из ${SOLO}. Всего ${num(me.total)}. `,gLink());
}
function drawRes(){
  const me=myself(),f=foe();if(!me)return;
  const solo=S.mode==='solo',fin=S.over&&solo,key=S.loc.n+'r';
  if(resN!==key||shown!=='res'){
    resN=key;clearTimeout(seq);$('rhud').hidden=solo;$('ract').hidden=!solo;
    if(solo)soloRound(me,fin);else{duelRound(me,f);if(S.over)seq=at2(4300,()=>duelFinal(myself(),foe()))}
    requestAnimationFrame(()=>S?.phase==='result'&&drawResult(fin));
  }
  const n=$('rnext'),rd=me.ready||ME.ready===S.loc.n;n.disabled=rd&&!solo;
  n.textContent=rd&&f?(foeAway()?'Соперник не на связи':'Ждём соперника'):S.over?(f?(f.ready?'Принять реванш':'Реванш'):'Играть ещё'):'Дальше';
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
    if(S.mode==='solo'){SND.play(S.over?'win':top?'great':me.pts>=2000?'good':'low');if(me.pts>=4950||S.over)confetti()}
    const k=(room||'solo')+c.n;
    if(store(SS,'geostan-counted')!==k){store(SS,'geostan-counted',k);newBest=false;
      if(me.pts===5000||S.over)Acc.add(s=>{if(me.pts===5000)s.exact++;if(!S.over)return;if(S.mode==='solo'){s.solo++;s.sum+=me.total;newBest=me.total>s.best;s.best=Math.max(s.best,me.total)}else{s.duels++;if(S.win===myId)s.wins++}})}
  }
}
function confetti(){
  if(still())return;const c=$('conf'),x=c.getContext('2d'),W=c.width=innerWidth,H=c.height=innerHeight,C=['#fff','#1296d4','#ffcf3f','#a3adb9'];
  const P=Array.from({length:130},()=>({x:W/2+(Math.random()-.5)*W*.5,y:H*.55,vx:(Math.random()-.5)*15,vy:-8-Math.random()*13,r:Math.random()*6,s:5+Math.random()*7,c:C[rnd(5)]}));
  c.hidden=false;const t0=performance.now();
  const f=t=>{x.clearRect(0,0,W,H);for(const p of P){p.vy+=.35;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=.12;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()}if(performance.now()-t0<2600)requestAnimationFrame(f);else c.hidden=true};requestAnimationFrame(f);
}
function render(){
  const v=!acc?'auth':!role?'menu':!S||S.phase==='lobby'?'lobby':S.phase==='round'?'game':'res';
  if(S)react();
  for(const id of['auth','menu','lobby','game','res'])$(id).hidden=id!==v;
  document.body.classList.toggle('still',!conf.anim);$('bg').hidden=v==='game'||v==='res';
  if(v==='auth')drawAuth();if(v==='menu')drawMenu();if(v==='lobby')drawLobby();if(v==='game')drawGame();if(v==='res')drawRes();
  if(shown!==v){if(v==='lobby'&&!S)lobbyNote('');if(v!=='menu')document.querySelectorAll('dialog[open]').forEach(d=>d.id!=='dset'&&d.id!=='dblock'&&d.close());$('edge').classList.remove('on');if(shown==='game')$('toast').hidden=true;scrollTo(0,0)}
  const was=shown;shown=v;if(!$('bg').hidden){drawBg();if(was!==v)drawBg.fit()}tick();
}
