/* ===== Правила ===== */
const HP=6000,SOLO=5,RUSH=15,AUTONEXT=20;
const mult=r=>r<5?1:1+(r-4)*.5;
const dist=(a,b)=>{const R=Math.PI/180,x=Math.sin((b[0]-a[0])*R/2),y=Math.sin((b[1]-a[1])*R/2);return 12742*Math.asin(Math.sqrt(x*x+Math.cos(a[0]*R)*Math.cos(b[0]*R)*y*y))};
/* Один город: формула GeoGuessr с размером карты, равным городу.
   Несколько городов: до 1000 очков за близость по стране и до 4000 за точность внутри города. */
const points=(km,k,many)=>{if(km<.06)return 5000;const near=Math.exp(-10*km/(2*Math.SQRT2*CITY[k][4]));return Math.round(many?1000*Math.exp(-km/500)+4000*near:5000*near)};

/* ===== Утилиты ===== */
const $=id=>document.getElementById(id);
const store=(s,k,v)=>{try{if(v===undefined)return JSON.parse(s().getItem(k));v===null?s().removeItem(k):s().setItem(k,JSON.stringify(v))}catch{return null}};
const LS=()=>localStorage,SS=()=>sessionStorage;
const rnd=n=>Math.floor(Math.random()*n);
const num=n=>Math.round(n).toLocaleString('ru-RU');
const far=km=>km==null?'без ответа':km<1?Math.round(km*1000)+' м':km.toLocaleString('ru-RU',{maximumFractionDigits:km<100?1:0})+' км';
const mk=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e};
const clean=s=>String(s??'').replace(/\s+/g,' ').trim().slice(0,20)||'Игрок';
const okPin=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&Math.abs(p[0])<=90&&Math.abs(p[1])<=180?p:null;
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newId=n=>Array.from({length:n},()=>ABC[rnd(ABC.length)]).join('');

/* ===== Настройки ===== */
const conf=Object.assign({time:120,move:1,snd:1,vol:70,tick:1,anim:1,cities:['ast','ala','shy','akt','kok','shu']},store(LS,'geostan-conf')||{});
conf.cities=conf.cities.filter(k=>CITY[k]);
const saveConf=()=>store(LS,'geostan-conf',conf);

//@sound
//@account

/* ===== Состояние =====
   S ведёт хозяин комнаты (или соло-игрок), гость получает его целиком.
   ME отправляет каждый игрок: метка, готовность, просьба сменить место. */
let role=null,room=null,S=null,ME=null,myId=store(SS,'geostan-id')||newId(8),endsAt=null,seenFoe=0,lastSeq=0,hostSeen=0,joinAt=0;
store(SS,'geostan-id',myId);
const freshMe=()=>({id:myId,name:clean(acc?.login),pin:null,locked:0,ready:0,skip:0});
const isHost=()=>role!=='guest';

function pickPlace(){
  const seen=new Set(store(LS,'geostan-seen')||[]),k=S.cfg.cities[rnd(S.cfg.cities.length)];
  let free=CITY[k][5].map((_,i)=>i).filter(i=>!seen.has(k+i));
  if(!free.length){CITY[k][5].forEach((_,i)=>seen.delete(k+i));free=CITY[k][5].map((_,i)=>i).filter(i=>!(S.loc&&S.loc.k===k&&S.loc.i===i))}
  const i=free[rnd(free.length)];seen.add(k+i);store(LS,'geostan-seen',[...seen]);
  return{k,i,h:rnd(360),n:(S.loc?.n||0)+1};
}
function startRound(same){
  if(!same)S.round++;
  S.loc=pickPlace();S.phase='round';
  S.players.forEach(p=>{p.pin=null;p.done=false;p.km=null;p.pts=0;p.dmg=0;p.skip=false;p.ready=false});
  endsAt=S.cfg.time?Date.now()+S.cfg.time*1000:null;
  push();
}
function startMatch(){S.round=0;S.hist=[];S.players.forEach(p=>{p.hp=HP;p.total=0});startRound()}
function resolve(){
  const ans=at(S.loc.k,S.loc.i);
  S.players.forEach(p=>{p.km=p.pin?dist(p.pin,ans):null;p.pts=p.pin?points(p.km,S.loc.k,S.cfg.cities.length>1):0;p.total+=p.pts;p.dmg=0;p.ready=false});
  S.over=false;S.win=null;
  if(S.mode==='duel'){
    const[a,b]=S.players,lose=a.pts<b.pts?a:b.pts<a.pts?b:null;
    if(lose){lose.dmg=Math.round(Math.abs(a.pts-b.pts)*mult(S.round));lose.hp=Math.max(0,lose.hp-lose.dmg);
      if(!lose.hp){S.over=true;S.win=S.players.find(p=>p!==lose).id}}
  }else S.over=S.round>=SOLO;
  S.hist.push({loc:S.loc,pins:S.players.map(p=>p.pin),pts:S.players[0].pts,km:S.players[0].km});
  S.phase='result';endsAt=S.mode==='duel'&&!S.over?Date.now()+AUTONEXT*1000:null;
  push();
}

/* Хозяин применяет действия игрока */
function apply(m){
  const p=S?.players.find(x=>x.id===m.id);if(!p)return;
  let ch=false;
  if(p.name!==m.name){p.name=m.name;ch=true}
  if(S.phase==='round'&&m.n===S.loc.n){
    if(!p.done&&okPin(m.pin))p.pin=m.pin;
    if(m.skip===S.loc.n&&!p.skip){p.skip=true;ch=true}
    if(m.locked===S.loc.n&&!p.done&&p.pin){p.done=true;ch=true;
      if(S.players.every(x=>x.done))return resolve();
      if(S.mode==='duel'){const r=Date.now()+RUSH*1000;endsAt=endsAt?Math.min(endsAt,r):r}}
    if(S.players.every(x=>x.skip))return startRound(true);
  }else if(S.phase==='result'&&m.ready===S.loc.n&&!p.ready){
    p.ready=true;ch=true;
    if(S.players.every(x=>x.ready))return S.over?startMatch():startRound();
  }
  if(ch)push();
}
function push(){if(isHost()){save();send();render()}}
function save(){store(SS,'geostan-room',role==='solo'||!role?null:{role,room,S:isHost()?S:null,endsAt})}

/* ===== Связь: главный путь через Supabase Realtime (обычный порт 443), два публичных MQTT-брокера в запасе.
   Сообщение уходит по всем путям сразу, повторы не мешают. ===== */
let nets=[];
const topic=s=>'geostan-1/'+room+'/'+s;
const RT=window.GS_RT??API.url.replace(/^http/,'ws')+'/realtime/v1/websocket?vsn=1.0.0&apikey='+API.key;
function realtime(room,hear,up,got){
  const T='realtime:geostan-'+room;let w,ref=0,dead=false,hb,again;
  const tx=(topic,event,payload)=>w?.readyState===1&&w.send(JSON.stringify({topic,event,payload,ref:String(++ref),...(topic===T&&{join_ref:'1'})}));
  const n={connected:false,publish(t,d){tx(T,'broadcast',{type:'broadcast',event:t.slice(-1),payload:{d}})},end(){dead=true;clearInterval(hb);clearTimeout(again);w?.close()}};
  const open=()=>{ref=0;w=new WebSocket(RT);
    w.onopen=()=>{tx(T,'phx_join',{config:{broadcast:{ack:false,self:false},presence:{enabled:false},postgres_changes:[],private:false}});clearInterval(hb);hb=setInterval(()=>tx('phoenix','heartbeat',{}),25000)};
    w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}
      if(m.topic!==T)return;
      if(m.event==='phx_reply'&&m.payload?.status==='ok'&&!n.connected){n.connected=true;up()}
      else if(m.event==='broadcast'&&m.payload?.event===hear)got(m.payload.payload?.d);
      else if(m.event==='phx_error'||m.event==='phx_close')w.close()};
    w.onclose=()=>{n.connected=false;clearInterval(hb);if(!dead)again=setTimeout(open,2500)}};
  open();return n;
}
function netOpen(){
  netClose();
  const h=isHost()?'g':'h',hear=topic(h);
  const got=(c,d)=>{if(!role||!nets.includes(c))return;let m;try{m=JSON.parse(String(d))}catch{return}if(m&&typeof m==='object')isHost()?fromGuest(m):fromHost(m)};
  if(RT){const c=realtime(room,h,()=>send(),d=>got(c,d));nets.push(c)}
  (window.GS_BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt']).forEach(u=>{
    const c=mqtt.connect(u,{reconnectPeriod:4000,connectTimeout:12000,clean:true});
    c.on('connect',()=>c.subscribe(hear,()=>send()));
    c.on('message',(t,d)=>got(c,d));
    c.on('error',()=>{});nets.push(c)});
}
function netClose(){nets.forEach(c=>c.end(true));nets=[]}
const online=()=>nets.some(c=>c.connected);
function emit(s,o){const d=JSON.stringify(o);nets.forEach(c=>c.connected&&c.publish(topic(s),d))}
function send(){
  if(!nets.length)return;
  if(isHost()){
    const hide=S.phase==='round';
    emit('h',{...S,seq:Date.now(),left:endsAt?endsAt-Date.now():null,players:S.players.map(p=>({...p,pin:hide?null:p.pin}))});
  }else emit('g',{...ME,n:S?.loc?.n||0});
}
function fromGuest(m){
  if(typeof m.id!=='string'||m.id===myId)return;
  m.name=clean(m.name);
  if(m.bye){if(S.players[1]?.id===m.id){if(S.phase==='lobby'){S.players.length=1;push()}else{seenFoe=1;render()}}return}
  if(!S.players[1]&&S.phase==='lobby'){S.players[1]={id:m.id,name:m.name,hp:HP,total:0};seenFoe=Date.now();return push()}
  if(S.players[1]?.id!==m.id)return;
  const was=foeAway();seenFoe=Date.now();apply(m);if(was)render();
}
function fromHost(m){
  if(m.bye){toMenu('Хозяин закрыл комнату.');return}
  if(!Array.isArray(m.players)||!m.cfg||!(m.seq>lastSeq))return;
  if(m.loc&&!CITY[m.loc.k]?.[5][m.loc.i])return;
  m.cfg.cities=(m.cfg.cities||[]).filter(k=>CITY[k]);
  if(m.players[1]&&!m.players.some(p=>p.id===myId)){toMenu('В этой комнате уже двое игроков.');return}
  lastSeq=m.seq;const was=foeAway();hostSeen=Date.now();
  const sig=x=>x&&JSON.stringify({...x,seq:0,left:0}),same=sig(S)===sig(m);
  S=m;const e=m.left==null?null:Date.now()+m.left;if(e===null||endsAt===null||Math.abs(e-endsAt)>350)endsAt=e;
  if(!same||was){save();render()}
}
const foeAway=()=>role==='solo'||!role?false:Date.now()-(isHost()?seenFoe:hostSeen)>9000;

/* ===== Комнаты ===== */
function solo(){role='solo';room=null;ME=freshMe();S={mode:'solo',cfg:{cities:[...conf.cities],time:0,move:1},players:[{id:myId,name:ME.name}],phase:'lobby',round:0};startMatch()}
function host(){role='host';room=newId(5);ME=freshMe();seenFoe=Date.now();endsAt=null;S={mode:'duel',cfg:{cities:[...conf.cities],time:conf.time,move:conf.move},players:[{id:myId,name:ME.name,hp:HP,total:0}],phase:'lobby',round:0};netOpen();push()}
function join(code){role='guest';room=code;ME=freshMe();S=null;endsAt=null;lastSeq=0;hostSeen=0;joinAt=Date.now();netOpen();save();render()}
function toMenu(msg){
  if(nets.length){const s=isHost()?'h':'g';if(!msg)emit(s,{id:myId,bye:1});const o=nets;nets=[];setTimeout(()=>o.forEach(c=>c.end(true)),400)}
  role=room=S=ME=null;endsAt=null;prev=null;store(SS,'geostan-room',null);if(location.hash)history.replaceState(null,'',location.pathname+location.search);
  $('pano').replaceChildren();shown=null;if(msg)toast(msg);render();
}
function act(o){Object.assign(ME,o);if(isHost())apply({...ME,n:S.loc?.n||0});else send();render()}

/* ===== Такт ===== */
let beat=0;
setInterval(()=>{
  if(!role)return;
  if(isHost()&&S&&endsAt&&Date.now()>=endsAt+(S.phase==='round'&&S.mode==='duel'?600:0)){
    if(S.phase==='round')resolve();else if(S.phase==='result')startRound();
  }
  if(++beat%7===0){send();
    if(role==='guest'&&!S&&Date.now()-joinAt>15000)lobbyNote(online()?'Комната не отвечает. Проверь код и что у друга открыта игра.':'Нет связи с сервером игры. Проверь интернет.');
    const a=foeAway();if(a!==awayShown){awayShown=a;render()}
  }
  tick();
},250);
let awayShown=false,prev=null;
let lastSec=null;
function tick(){
  if(!S)return;
  const l=endsAt?Math.max(0,Math.ceil((endsAt-Date.now())/1000)):null;
  if(S.phase==='round'){
    const c=$('clock'),hot=l!=null&&l<=RUSH,t=l==null?'∞':hot?String(l):Math.floor(l/60)+':'+String(l%60).padStart(2,'0');
    if(c.firstElementChild.textContent!==t)c.firstElementChild.textContent=t;
    c.style.setProperty('--p',l==null?100:hot?l/RUSH*100:Math.min(100,l/(S.cfg.time||l)*100));c.classList.toggle('hot',hot);$('edge').classList.toggle('on',l!=null&&l<=10&&!myself()?.done);
    if(l!==lastSec&&l!=null&&l<=10&&l>0&&conf.tick)SND.play(l<=3?'tock':'tick');lastSec=l;
  }else if(S.phase==='result'&&S.mode==='duel'&&!S.over&&!myself()?.ready)$('rnext').textContent='Дальше'+(l!=null?' ('+l+')':'');
}
const myself=()=>S?.players.find(p=>p.id===myId),foe=()=>S?.players.find(p=>p.id!==myId);

/* ===== Карты ===== */
const tiles=()=>L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'Leaflet, '+'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'});
const pinIcon=(c,flag)=>L.divIcon({className:'pin',iconSize:[30,40],iconAnchor:[15,39],html:`<svg viewBox="0 0 30 40"><path d="M15 1.500C7.500 1.500 1.500 7.500 1.500 15 1.500 25 15 38.500 15 38.500S28.500 25 28.500 15C28.500 7.500 22.500 1.500 15 1.500z" fill="${c}" stroke="#fff" stroke-width="2.500"/>${flag?'<path d="M11 8v15M11 8.500h10l-3 3.700 3 3.800H11" fill="none" stroke="#0a2a3a" stroke-width="2.400" stroke-linejoin="round"/>':'<circle cx="15" cy="15" r="5" fill="#fff"/>'}</svg>`});
const MEC='#0675a3',FOEC='#e5362c';
const cityBox=k=>{const[,,a,b,r]=CITY[k],y=r/111.3,x=y/Math.cos(a*Math.PI/180);return L.latLngBounds([a-y,b-x],[a+y,b+x])};
let touched=false,gmap,rmap,mark,rlay,shown=null,panoN=null;
function fitCities(){const b=S.cfg.cities.map(cityBox).reduce((x,y)=>x.extend(y));gmap.invalidateSize();gmap.fitBounds(b,{animate:false})}
function openRound(){
  if(!gmap){gmap=L.map('gmap',{zoomControl:true,worldCopyJump:true});gmap.attributionControl.setPrefix(false);tiles().addTo(gmap);
    gmap.on('click',e=>{if(!S||S.phase!=='round'||myself()?.done||ME.locked===S.loc.n)return;place([e.latlng.lat,e.latlng.lng]);SND.play('pin');act({pin:ME.pin})});
    for(const ev of['pointerdown','wheel'])$('gmap').addEventListener(ev,()=>touched=true,{capture:true,passive:true});
    new ResizeObserver(()=>{if(S?.phase==='round'&&!touched&&$('gmap').clientWidth)fitCities();else gmap.invalidateSize({animate:false})}).observe($('gmap'))}
  mark?.remove();mark=null;ME.pin=null;touched=false;$('dock').classList.remove('open','big');
  fitCities();loadPano();
  $('jump').replaceChildren(...(S.cfg.cities.length>1?S.cfg.cities.map(k=>mk('button',{type:'button',textContent:CITY[k][0],onclick:()=>{touched=true;gmap.fitBounds(cityBox(k))}})):[]));
}
function place(p){ME.pin=p;mark?mark.setLatLng(p):mark=L.marker(p,{icon:pinIcon(MEC),keyboard:false}).addTo(gmap)}
function loadPano(back){
  const[a,b]=at(S.loc.k,S.loc.i),cov=$('cover'),n=S.loc.n,t0=Date.now(),hold=back?0:S.mode==='duel'?1900:900;if(!back)drawCover();cov.classList.remove('off');
  const f=mk('iframe',{title:'Панорама улицы',allow:'fullscreen; accelerometer; gyroscope',src:`https://maps.google.com/maps?layer=c&cbll=${a.toFixed(5)},${b.toFixed(5)}&cbp=12,${S.loc.h},0,0,0&hl=ru&output=svembed`});
  const off=()=>{if(S?.loc?.n===n)cov.classList.add('off')};
  f.onload=()=>setTimeout(off,Math.max(500,hold-(Date.now()-t0)));setTimeout(off,7000);
  $('pano').replaceChildren(f);$('lock').hidden=!!S.cfg.move;if(!S.cfg.move)f.tabIndex=-1;
}
function drawResult(all){
  if(!rmap){rmap=L.map('rmap',{zoomControl:true});rmap.attributionControl.setPrefix(false);tiles().addTo(rmap);rlay=L.layerGroup().addTo(rmap);new ResizeObserver(()=>rmap.invalidateSize({pan:false})).observe($('rmap'))}
  rmap.invalidateSize();rlay.clearLayers();const b=L.latLngBounds([]);
  (all?S.hist:S.hist.slice(-1)).forEach(h=>{const ans=at(h.loc.k,h.loc.i);b.extend(ans);
    h.pins.forEach((p,i)=>{if(!p)return;b.extend(p);const me=S.players[i].id===myId;
      L.polyline([p,ans],{color:me?MEC:FOEC,weight:4,className:'draw'}).addTo(rlay);
      L.marker(p,{icon:pinIcon(me?MEC:FOEC),title:S.players[i].name}).addTo(rlay)});
    L.marker(ans,{icon:pinIcon('#ffc21a',true),title:'Правильное место',zIndexOffset:500}).addTo(rlay)});
  rmap.fitBounds(b,{padding:[60,60],maxZoom:16,animate:false});
}

//@screens
//@buttons
