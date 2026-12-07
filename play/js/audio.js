'use strict';
/* ================= ÂM THANH (WebAudio, không dùng file) ================= */
let AC=null;function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function dest(p=0){const a=AC;if(!a)return null;if(!a.createStereoPanner||!p)return a.destination;const n=a.createStereoPanner();n.pan.value=cl(p,-1,1);n.connect(a.destination);return n}
function tone(f,d=.12,t='sine',v=.1,w=0,p=0){const a=ac();if(!a)return;const o=a.createOscillator(),gn=a.createGain(),s=a.currentTime+w;o.type=t;o.frequency.value=f;gn.gain.setValueAtTime(v,s);gn.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(gn).connect(dest(p));o.start(s);o.stop(s+d+.02)}
let NBUF=null;function nb(){const a=AC;if(!NBUF){const n=a.sampleRate*2;NBUF=a.createBuffer(1,n,a.sampleRate);const c=NBUF.getChannelData(0);for(let i=0;i<n;i++)c[i]=Math.random()*2-1}return NBUF}
function nz(d=.2,v=.2,fr=600,w=0,p=0,type='lowpass'){const a=ac();if(!a)return;const s=a.createBufferSource(),f=a.createBiquadFilter(),gn=a.createGain(),t=a.currentTime+w;s.buffer=nb();f.type=type;f.frequency.value=fr;gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f).connect(gn).connect(dest(p));s.start(t,Math.random());s.stop(t+d+.05)}
const LOOPS={};
function loopSnd(name,on,vol,freq,type){const a=AC;if(!a)return;let L=LOOPS[name];
  if(!L){const s=a.createBufferSource(),f=a.createBiquadFilter(),gn=a.createGain();s.buffer=nb();s.loop=true;f.type=type||'lowpass';f.frequency.value=freq;gn.gain.value=0;s.connect(f).connect(gn).connect(a.destination);s.start();L=LOOPS[name]={gn}}
  L.gn.gain.setTargetAtTime(on?vol:0,a.currentTime,.4)}
let DRONE=null;function drone(v){const a=AC;if(!a)return;if(!DRONE){const gn=a.createGain();gn.gain.value=0;const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=200;f.connect(gn).connect(a.destination);[41.2,41.8,61.8].forEach((fq,i)=>{const o=a.createOscillator();o.type=i<2?'sine':'triangle';o.frequency.value=fq;const og=a.createGain();og.gain.value=i<2?.5:.15;o.connect(og).connect(f);o.start()});DRONE=gn}DRONE.gain.setTargetAtTime(v,a.currentTime,1.2)}
function scuff(p,v){const a=ac();if(!a)return;const s=a.createBufferSource(),f=a.createBiquadFilter(),gn=a.createGain(),t=a.currentTime;s.buffer=nb();f.type='bandpass';f.frequency.value=R(700,1100);f.Q.value=.8;gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(Math.max(.0002,v),t+.08);gn.gain.exponentialRampToValueAtTime(.0001,t+.45);s.connect(f).connect(gn).connect(dest(p));s.start(t,Math.random());s.stop(t+.5)}
function beat(v){const a=ac();if(!a)return;const t=a.currentTime;[0,.17].forEach((d,i)=>{const o=a.createOscillator(),e=a.createGain();o.frequency.setValueAtTime(62,t+d);o.frequency.exponentialRampToValueAtTime(38,t+d+.12);e.gain.setValueAtTime(.0001,t+d);e.gain.exponentialRampToValueAtTime(v*(i?.7:1),t+d+.005);e.gain.exponentialRampToValueAtTime(.0001,t+d+.17);o.connect(e).connect(a.destination);o.start(t+d);o.stop(t+d+.25)})}
function sting(){const a=ac();if(!a)return;const t=a.currentTime,o=a.createOscillator(),e=a.createGain();o.frequency.setValueAtTime(90,t);o.frequency.exponentialRampToValueAtTime(30,t+1);e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(.5,t+.005);e.gain.exponentialRampToValueAtTime(.0001,t+1.1);o.connect(e).connect(a.destination);o.start(t);o.stop(t+1.2);
  [1320,1398].forEach(fq=>{const o2=a.createOscillator(),e2=a.createGain();o2.type='sawtooth';o2.frequency.setValueAtTime(fq,t);o2.frequency.linearRampToValueAtTime(fq*.93,t+.9);e2.gain.setValueAtTime(.0001,t);e2.gain.exponentialRampToValueAtTime(.03,t+.01);e2.gain.exponentialRampToValueAtTime(.0001,t+1);o2.connect(e2).connect(a.destination);o2.start(t);o2.stop(t+1.1)})}
const SFX={knock:(p=0)=>{nz(.12,.5,400,0,p);nz(.12,.5,400,.22,p);nz(.12,.5,400,.44,p)},bang:(p=0)=>{nz(.3,.7,300,0,p);tone(60,.3,'square',.15,0,p)},scratch:()=>nz(.5,.15,2500),drag:()=>nz(.6,.25,250),door:()=>{nz(.25,.35,500);tone(110,.2,'triangle',.08)},
 drink:()=>{for(let i=0;i<3;i++)tone(300+i*40,.08,'sine',.06,i*.15)},cook:()=>nz(1.2,.08,3000),zalo:()=>{tone(150,.1,'square',.06);tone(150,.1,'square',.06,.16)},
 loa:()=>[523,659,784,659].forEach((f,i)=>tone(f,.25,'square',.04,i*.27)),step:()=>nz(.05,.04,350),ok:()=>{tone(660,.07,'triangle',.07);tone(880,.09,'triangle',.07,.07)},groan:(p=0,v=1)=>{if(!playSample(pick(['zombienoise1','zombienoise2','zombienoise3','darsycho__zombie-moans']),p,.32*v,R(.8,1.15)))tone(R(70,95),.7,'sawtooth',.05,0,p)},
 swing:()=>nz(.12,.18,1800),hit:()=>{nz(.12,.5,250);tone(90,.12,'square',.12)},hurt:()=>{tone(220,.15,'sawtooth',.1);tone(160,.2,'sawtooth',.08,.1)},block:()=>{nz(.1,.4,900);tone(180,.08,'square',.06)},
 chain:()=>{for(let i=0;i<4;i++)tone(R(1800,2600),.05,'square',.03,i*.07)},pick:()=>{tone(520,.06,'triangle',.08);tone(780,.08,'triangle',.08,.06)},
 glass:(p=0)=>{nz(.35,.5,5000,0,p,'highpass');for(let i=0;i<6;i++)tone(R(2500,5200),.12,'triangle',.05,i*.03,p)},whoosh:()=>nz(.25,.12,1200,0,0,'bandpass'),
 cough:()=>{nz(.18,.35,900);nz(.15,.3,800,.25)},tape:()=>nz(.45,.18,3500,0,0,'highpass')};
function ambient(){if(!AC)return;const E=G.ent;loopSnd('rain',G.rain,.05,1400,'bandpass');loopSnd('fan',G.sc==='room'&&E.fan.spd>.3,.025*E.fan.spd,180,'lowpass');loopSnd('fire',G.sc==='room'&&E.stove.fire>.1,.04,3500,'highpass');loopSnd('blaze',(G.fires&&(G.fires[G.sc]||0)>0),.06+(G.fires&&G.fires[G.sc]||0)*.08,2500,'highpass');loopSnd('smoke',smokeEff()>10,.015+smokeEff()/100*.03,300,'lowpass')}


/* Tiếng zombie thật (CC0, OpenGameArt: Darsycho, ianzazz). Chưa tải xong thì dùng tiếng tổng hợp. */
const SAMPLES={};
function loadSamples(){const a=ac();if(!a||loadSamples.done)return;loadSamples.done=1;
  for(const n of['zombienoise1','zombienoise2','zombienoise3','darsycho__zombie-moans','fastzombie1'])
    fetch('snd/'+n+'.ogg').then(r=>r.arrayBuffer()).then(b=>a.decodeAudioData(b)).then(buf=>SAMPLES[n]=buf).catch(()=>{})}
function playSample(n,p=0,v=.3,rate=1){const a=AC,b=SAMPLES[n];if(!a||!b)return false;const s=a.createBufferSource(),gn=a.createGain();s.buffer=b;s.playbackRate.value=rate;gn.gain.value=v;s.connect(gn).connect(dest(p));
  // đoạn dài (nhiều tiếng rên) thì cắt lấy một khúc ngẫu nhiên
  const off=b.duration>3?R(0,b.duration-2.2):0;s.start(0,off,b.duration>3?2.2:undefined);return true}
addEventListener('pointerdown',()=>loadSamples(),{once:false});addEventListener('keydown',()=>loadSamples());
