/* Звуки собираются на лету через WebAudio, файлов нет */
const SND=(()=>{
  let ac,out,nb;
  const on=()=>conf.snd&&conf.vol>0;
  const init=()=>{if(ac||!on())return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
    ac=new A();out=ac.createGain();const c=ac.createDynamicsCompressor();out.connect(c).connect(ac.destination);
    nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1};
  const env=(g,t,v,a,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
  const tone=(f,at=0,d=.15,v=.25,type='triangle',to)=>{const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);env(g,t,v,.006,d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.05)};
  const hiss=(at,d,v,f0,f1,q=1)=>{const t=ac.currentTime+at,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,t,v,d*.35,d*.65);s.connect(b).connect(g).connect(out);s.start(t);s.stop(t+d+.05)};
  /* щипок домбры: две струны с короткой атакой */
  const pluck=(f,at=0,v=.2)=>{tone(f,at,.5,v,'triangle');tone(f*2.005,at,.22,v*.45,'sawtooth');tone(f*1.5,at+.012,.38,v*.5,'triangle')};
  const FX={
    click(){tone(520,0,.05,.12,'sine',380)},
    toggle(){tone(660,0,.06,.14,'sine',880)},
    pin(){tone(260,0,.09,.3,'sine',620);tone(900,.07,.06,.12,'sine')},
    lock(){pluck(294,0,.2);pluck(440,.09,.2)},
    start(){hiss(0,.55,.35,300,2600);pluck(220,.18,.16);pluck(330,.3,.16)},
    join(){pluck(330,0,.18);pluck(440,.12,.18);pluck(554,.24,.18)},
    alert(){tone(784,0,.12,.25,'square');tone(784,.18,.12,.25,'square')},
    tick(){tone(1200,0,.035,.13,'square')},
    tock(){tone(1700,0,.06,.2,'square')},
    count(){tone(700+Math.random()*60,0,.03,.07,'square')},
    great(){[392,494,587,784].forEach((f,i)=>pluck(f,i*.1,.2));tone(1568,.42,.5,.09,'sine')},
    good(){pluck(392,0,.2);pluck(494,.12,.2)},
    low(){tone(233,0,.22,.2,'triangle',196);tone(196,.2,.35,.2,'triangle',147)},
    hit(){tone(150,0,.28,.5,'sine',46);hiss(0,.2,.5,900,180,.7)},
    deal(){tone(420,0,.12,.3,'square',900);hiss(0,.14,.3,1800,500);pluck(587,.1,.16)},
    win(){[392,494,587,784,587,784,988].forEach((f,i)=>pluck(f,i*.13,.22));tone(196,.8,1,.18,'triangle')},
    lose(){[392,349,311,247].forEach((f,i)=>pluck(f,i*.2,.18))}
  };
  addEventListener('pointerdown',()=>{init();if(ac?.state==='suspended')ac.resume()},true);
  addEventListener('keydown',()=>{init();if(ac?.state==='suspended')ac.resume()},true);
  let log=[];
  return{log,play(n){log.push(n);if(log.length>200)log.shift();if(!on()||!ac||ac.state!=='running')return;out.gain.value=(conf.vol/100)**1.6;try{FX[n]()}catch{}}};
})();
