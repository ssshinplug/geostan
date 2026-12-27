/* ===== Кнопки ===== */
document.querySelectorAll('.logo').forEach(e=>e.innerHTML=LOGO);
$('rays').innerHTML=Array.from({length:32},(_,i)=>`<path d="M1124 224 1130 ${i%2?176:150} 1136 224z" fill="#ffc21a" opacity=".9" transform="rotate(${i*11.25} 1130 330)"/>`).join('');
document.querySelectorAll('[data-set]').forEach(b=>{b.innerHTML=GEAR;b.onclick=()=>{$('s-snd').checked=!!conf.snd;$('s-vol').value=conf.vol;$('s-tick').checked=!!conf.tick;$('s-anim').checked=!!conf.anim;$('dset').showModal()}});
document.querySelectorAll('[data-close]').forEach(b=>{b.innerHTML=CROSS;b.onclick=()=>b.closest('dialog').close()});
document.querySelector('[data-close2]').onclick=()=>$('dblock').close();
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!b.disabled&&!['bguess','rnext'].includes(b.id)&&!b.matches('.city'))SND.play('click')},true);
$('cities').append(...KEYS.map(k=>{const b=mk('button',{type:'button',className:'city'+(CITY[k][0].length>9?' long':''),title:CITY[k][0],onclick:()=>{conf.cities=conf.cities.includes(k)?conf.cities.filter(x=>x!==k):[...conf.cities,k];saveConf();SND.play('toggle');drawMenu()}});b.innerHTML=svg(ART[k]);b.append(mk('span',{textContent:CITY[k][0]}));b.dataset.k=k;return b}));
$('call').onclick=()=>{conf.cities=[...KEYS];saveConf();drawMenu()};
$('cnone').onclick=()=>{conf.cities=[];saveConf();drawMenu()};
$('segtime').onclick=e=>{if(e.target.dataset.v){conf.time=+e.target.dataset.v;saveConf();drawMenu()}};
$('segmove').onclick=e=>{if(e.target.dataset.v){conf.move=+e.target.dataset.v;saveConf();drawMenu()}};
$('s-snd').onchange=e=>{conf.snd=+e.target.checked;saveConf();SND.play('toggle')};
$('s-vol').oninput=e=>{conf.vol=+e.target.value;saveConf()};$('s-vol').onchange=()=>SND.play('good');
$('s-tick').onchange=e=>{conf.tick=+e.target.checked;saveConf();SND.play('toggle')};
$('s-anim').onchange=e=>{conf.anim=+e.target.checked;saveConf();SND.play('toggle');document.body.classList.toggle('still',!conf.anim)};
/* вход */
const enter=()=>{$('apass').value='';$('aerr').textContent='';shown=null;const c=wantCode;wantCode='';if(c)join(c);else render()};
$('amode').onclick=e=>{if(e.target.dataset.v){amode=e.target.dataset.v;$('aerr').textContent='';drawAuth()}};
$('apeek').onclick=()=>{const p=$('apass'),h=p.type==='password';p.type=h?'text':'password';$('apeek').textContent=h?'Скрыть':'Показать'};
$('fauth').onsubmit=async e=>{e.preventDefault();const l=$('alogin').value.trim().toLowerCase(),p=$('apass').value,b=$('ago'),say=t=>$('aerr').textContent=t;if(b.disabled)return;
  if(!/^[a-z0-9_-]{3,20}$/.test(l))return say('Логин: от 3 до 20 латинских букв, цифр, _ или -.');if(p.length<6)return say('Пароль: хотя бы 6 символов.');
  say('');b.disabled=true;b.textContent='Секунду…';
  try{const g=store(LS,'geostan-guest');if(amode==='up'&&g)acc=g;await Acc[amode](l,p);if(amode==='up'){store(LS,'geostan-guest',null);toast('Аккаунт создан. Привет, '+acc.login+'!')}else toast('Привет, '+acc.login+'!');SND.play('join');enter()}
  catch(x){if(acc?.guest)acc=null;say(x?.say||'Не получилось, попробуй ещё раз.')}
  finally{b.disabled=false;if(!acc)drawAuth()}};
$('aguest').onclick=()=>{Acc.guest();enter()};
$('mprof').onclick=()=>{drawProf();$('dprof').showModal()};
$('pout').onclick=()=>{const g=acc.guest;$('dprof').close();Acc.out();amode=g?'up':'in';render()};
/* игра */
$('bsolo').onclick=solo;$('bduel').onclick=()=>{$('jerr').textContent='';$('dduel').showModal()};$('bhost').onclick=host;
$('fjoin').onsubmit=e=>{e.preventDefault();const c=$('code').value.trim().toUpperCase();if(/^[A-Z0-9]{5}$/.test(c))join(c);else $('jerr').textContent='В коде 5 латинских букв и цифр.'};
$('lcopy').onclick=async()=>{const u=location.href.split('#')[0]+'#'+room;if(!/^http/.test(u))return toast('Ссылка появится, когда игра будет на сайте. Пока отправь код '+room+'.');try{await navigator.clipboard.writeText(u);toast('Ссылка скопирована')}catch{lobbyNote('Ссылка: '+u)}};
$('lstart').onclick=()=>S.players[1]&&startMatch();
$('lexit').onclick=$('rmenu').onclick=()=>toMenu();
let sure=0;$('texit').onclick=()=>{if(sure){sure=0;$('texit').textContent='Выйти';toMenu();return}sure=1;$('texit').textContent='Точно выйти?';setTimeout(()=>{sure=0;$('texit').textContent='Выйти'},3000)};
$('tback').onclick=()=>loadPano(true);
$('tskip').onclick=()=>act({skip:S.loc.n});
$('bguess').onclick=()=>{if(ME.pin){SND.play('lock');act({locked:S.loc.n})}};
$('rnext').onclick=()=>{SND.play('click');act({ready:S.loc.n})};
$('mapbtn').onclick=()=>{$('dock').classList.add('open');gmap.invalidateSize();if(!touched)fitCities()};
$('closemap').onclick=()=>$('dock').classList.remove('open');
const dock=$('dock');let shrink;
dock.onpointerenter=e=>{if(e.pointerType!=='touch'){clearTimeout(shrink);dock.classList.add('big')}};
dock.onpointerleave=e=>{if(e.pointerType!=='touch')shrink=setTimeout(()=>dock.classList.remove('big'),500)};
dock.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')dock.classList.add('big')});
$('lock').onpointerdown=()=>dock.classList.remove('big');
addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement?.tagName==='IFRAME')dock.classList.remove('big')},0));
addEventListener('keydown',e=>{if(e.repeat||document.querySelector('dialog[open]')||/INPUT|BUTTON|^A$/.test(e.target.tagName))return;if(e.key===' '||e.key==='Enter'){if(shown==='game'&&!$('bguess').disabled){e.preventDefault();$('bguess').click()}else if(shown==='res'&&!$('rnext').disabled){e.preventDefault();$('rnext').click()}}});
/* Окна предпросмотра запрещают чужие картинки и фреймы: говорим об этом сразу */
const blocked=()=>{if(!$('dblock').open)$('dblock').showModal()};
document.addEventListener('securitypolicyviolation',e=>{if(/google\.com\/maps|openstreetmap/.test(e.blockedURI)||/^(frame|child)-src/.test(e.effectiveDirective))blocked()});
new Image().src='https://tile.openstreetmap.org/5/22/10.png';

/* ===== Старт: вернуться в дуэль после обновления страницы или войти по ссылке ===== */
const hash=location.hash.slice(1).toUpperCase(),old=store(SS,'geostan-room');
if(/^[A-Z0-9]{5}$/.test(hash)&&hash!==old?.room)wantCode=hash;
if(location.hash)history.replaceState(null,'',location.pathname+location.search);
if(!acc)render();
else if(!wantCode&&old?.role==='host'&&old.S){role='host';room=old.room;S=old.S;endsAt=old.endsAt;ME=freshMe();const p=myself();if(p&&S.phase==='round'){if(p.done)ME.locked=S.loc.n;if(p.skip)ME.skip=S.loc.n}seenFoe=Date.now();netOpen();render()}
else if(!wantCode&&old?.role==='guest')join(old.room);
else enter();
Acc.pull();
