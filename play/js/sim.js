'use strict';
/* ================= ĐIỀU KHIỂN ================= */
let pendingObj=null,hoverObj=null;
const objs=()=>SC[G.sc].obj;
function syncObjs(){if(G.sc!=='room')return;const c=SC.room.obj.find(o=>o.id==='chair');if(G.ent.chair.at===1){c.r=[652,420,747,560];c.st=[620,590]}else{c.r=[570,430,645,550];c.st=[600,575]}}
const hitObj=(ix,iy)=>{let best=null,ba=1e9;for(const o of objs()){if(ix>=o.r[0]&&ix<=o.r[2]&&iy>=o.r[1]&&iy<=o.r[3]){const a=(o.r[2]-o.r[0])*(o.r[3]-o.r[1]);if(a<ba){ba=a;best=o}}}return best};
const hitZ=(ix,iy)=>zIn(G.sc).find(z=>{const k=SC[G.sc].k(z.y);return Math.abs(ix-z.x)<16*k&&iy<z.y+4*k&&iy>z.y-50*k});
const objC=o=>[(o.r[0]+o.r[2])/2,(o.r[1]+o.r[3])/2];
function nearObj(){const p=G.p;let best=null,bd=1e9;for(const o of objs()){const d=Math.hypot(o.st[0]-p.x,o.st[1]-p.y);if(d<bd){bd=d;best=o}}return bd<(G.sc==='hall'?110:120)?best:null}
function openMenu(o,sx,sy){const A=acts(o);if(!A.length)return;const m=$('menu');
  const head=o.id==='bag'?`🎒 Ba lô · 📦${G.inv.carton} 🧻${G.inv.bangkeo} 🧣${G.inv.khan} 🍾${G.inv.chai} 🪵${G.boards}`:o.n;
  m.innerHTML=`<h4>${head}</h4>`+A.map((a,i)=>`<button data-i="${i}" ${a.ok?'':'disabled'}><b>${a.t}</b>${a.s?`<small>${a.s}</small>`:''}</button>`).join('');
  m.classList.add('on');const mw=250,mh=m.offsetHeight;m.style.left=cl(sx-mw/2,8,W-mw-8)+'px';m.style.top=cl(sy-mh-10,50,H-mh-8)+'px';
  m.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();ac();const a=A[+b.dataset.i];if(a.ok){SFX.ok();a.go()}})}
function closeMenu(){$('menu').classList.remove('on')}
cv.addEventListener('pointerdown',e=>{ac();if(!G||G.over||G.busy)return;closeMenu();const[ix,iy]=toImg(e.clientX,e.clientY);
  if(aiming){throwAt(ix,iy);return}
  const z=hitZ(ix,iy);if(z){const d=Math.hypot(z.x-G.p.x,(z.y-G.p.y)*1.4);if(d<WPN[G.wpn].reach*1.3){faceTo(z.x-G.p.x,z.y-G.p.y);attack();return}const[cx,cy]=SC[G.sc].walk.clamp(z.x,z.y);G.p.tx=cx;G.p.ty=cy;pendingObj=null;return}
  const hit=hitObj(ix,iy);
  if(hit){pendingObj=hit;G.p.tx=hit.st[0];G.p.ty=hit.st[1];G.click={x:e.clientX,y:e.clientY}}else{pendingObj=null;const[cx,cy]=SC[G.sc].walk.clamp(ix,iy);G.p.tx=cx;G.p.ty=cy}});
cv.addEventListener('pointermove',e=>{if(!G)return;const[ix,iy]=toImg(e.clientX,e.clientY);hoverObj=hitObj(ix,iy);cv.style.cursor=aiming?'crosshair':hitZ(ix,iy)?'crosshair':hoverObj?'pointer':'default'});
const K={};addEventListener('keydown',e=>{K[e.code]=1;if(e.code==='Escape'){closeMenu();aiming=false;$('thr').classList.remove('on')}
  if(!G||G.over)return;
  if(e.code==='KeyF'&&!e.repeat){e.preventDefault();attack()}
  if(e.code==='KeyC'&&!e.repeat){toggleSneak()}
  if(e.code==='KeyG'&&!e.repeat){toggleAim()}
  if(e.code==='KeyB'&&!e.repeat){openBag()}
  if((e.code==='KeyE'||e.code==='Space'||e.code==='Enter')&&!e.repeat&&!G.busy){e.preventDefault();ac();const o=nearObj();if(o){const c=objC(o);faceTo(c[0]-G.p.x,c[1]-G.p.y);const[sx,sy]=toScr(c[0],o.r[1]);openMenu(o,sx,sy+40)}}});
addEventListener('keyup',e=>{K[e.code]=0});
function toggleSneak(){if(!G)return;G.sneak=!G.sneak;$('sneak').classList.toggle('on',G.sneak);say('',G.sneak?'🤫 Rón rén: đi chậm, không ai nghe tiếng bước, khó bị nhìn thấy. Đánh lén từ sau lưng gây ×3.':'Đi bình thường.',2500)}
function openBag(){if(!G||G.over||G.busy)return;ac();openMenu({id:'bag',n:'Ba lô'},W-150,H-160)}
$('zBtn').onclick=e=>{e.stopPropagation();zOpen?closeZalo():openZalo()};$('atk').onclick=e=>{e.stopPropagation();attack()};$('sneak').onclick=e=>{e.stopPropagation();toggleSneak()};$('thr').onclick=e=>{e.stopPropagation();toggleAim()};$('bag').onclick=e=>{e.stopPropagation();openBag()};
document.querySelectorAll('#speed button').forEach(b=>b.onclick=e=>{e.stopPropagation();G&&(G.speed=+b.dataset.s);document.querySelectorAll('#speed button').forEach(x=>x.classList.toggle('on',x===b))});

/* ================= MÔ PHỎNG ================= */
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(G&&!G.over)update(dt);draw(now/1000);requestAnimationFrame(loop)}
function faceTo(dx,dy){const p=G.p;if(Math.abs(dx)>Math.abs(dy)*1.1)p.dir=dx>0?'right':'left';else p.dir=dy>0?'down':'up'}
const kAt=(sc,y)=>SC[sc].k(y);
function update(dt){
  const p=G.p,sc=SC[G.sc],E=G.ent;syncObjs();
  if(p.anim)p.animT+=dt;if(p.anim==='atk'&&p.animT>.45)p.anim=null;if(p.anim==='throw'&&p.animT>.7)p.anim=null;
  G.atkCd=Math.max(0,G.atkCd-dt);p.hurt=Math.max(0,p.hurt-dt);G.grace=Math.max(0,(G.grace||0)-dt);G.flash=Math.max(0,(G.flash||0)-dt);G.stingT=(G.stingT||0)-dt;
  G.fx=G.fx.filter(f=>(f.life-=dt)>0);if(G.ring){G.ring.t+=dt;if(G.ring.t>1.2)G.ring=null}
  if(G.proj){G.proj.t+=dt*1.8;if(G.proj.t>=1)landProj()}
  // đồ vật trong phòng
  E.fan.spd+=((G.fan?1:0)-E.fan.spd)*Math.min(1,dt*1.5);E.fan.ang+=E.fan.spd*dt*22;E.win.curt+=((G.curtain?1:0)-E.win.curt)*Math.min(1,dt*3);
  E.stove.fire=G.busy&&G.busy.kind==='cook'?1:Math.max(0,E.stove.fire-dt*2);E.stove.steam=Math.max(0,E.stove.steam-dt*.05);E.phone.glow=p.anim==='phone'?1:Math.max(0,E.phone.glow-dt*.8);
  if(E.tub.on){const pt=prog('tub');E.tub.lv=pt!==null?pt:Math.max(0,E.tub.lv-dt*.02);if(pt===null&&!G.rain)E.tub.on=false}
  if(E.bubble){E.bubble.life-=dt;if(E.bubble.life<=0)E.bubble=null}
  ambient();
  // đi lại
  const sp=170*kAt(G.sc,p.y)/3.4*(G.sneak?.45:1);
  let kx=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),ky=(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0);let walking=false;
  if(!G.busy&&(kx||ky)){pendingObj=null;const[nx,ny]=sc.walk.clamp(p.x+kx*sp*dt,p.y+ky*sp*dt*.8);p.tx=nx;p.ty=ny;if(p.anim!=='atk')faceTo(kx,ky);p.x=nx;p.y=ny;p.wt+=dt*6*(G.sneak?.6:1);walking=true;closeMenu()}
  else if(!G.busy){const dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy);
    if(d>3){const s=Math.min(d,sp*dt);p.x+=dx/d*s;p.y+=dy/d*s;if(p.anim!=='atk')faceTo(dx,dy);p.wt+=dt*6*(G.sneak?.6:1);walking=true}
    else if(pendingObj){const o=pendingObj,c=objC(o);faceTo(c[0]-p.x,c[1]-p.y);const[sx,sy]=toScr(...o.st);openMenu(o,G.click?G.click.x:sx,G.click?G.click.y:sy);pendingObj=null}}
  if(walking){G.stepT=(G.stepT||0)-dt;if(G.stepT<=0){G.stepT=G.sneak?.7:.4;if(!G.sneak){SFX.step();G.noiseNow=Math.max(G.noiseNow,14)}}}
  updateZ(dt);updateTraps(dt);naTick(dt);tipsTick();
  // tim đập, drone, bước chân zombie theo vị trí
  {let nd=1e9;for(const z of zIn(G.sc)){const d=Math.hypot(z.x-p.x,(z.y-p.y)*1.3);if(z.st==='chase')nd=Math.min(nd,d);
      if(z.moving&&z.st!=='dormant'){z.stepT=(z.stepT||R(0,.6))-dt;if(z.stepT<=0){z.stepT=z.st==='chase'?.42:.75;scuff((z.x-p.x)/350,cl(.09*(1-d/700),.004,.09))}}}
    drone(nd<600?.16*(1-nd/600)+.03:G.sc==='room'?0:.03);
    if(nd<380){G.beatT=(G.beatT||0)-dt;if(G.beatT<=0){G.beatT=.38+nd/380*.7;beat(.25+.35*(1-nd/380))}}}
  // thời gian: bận/ngủ thì trôi nhanh
  let gm=dt*G.speed*(G.busy?(G.busy.sleep?60:12):1);
  if(G.busy){G.busy.left-=gm;if(G.busy.left<=0){const d=G.busy.done;G.busy=null;G.p.anim=null;$('busy').classList.remove('on');d()}}
  tick(gm);hud();
}
function updateZ(dt){
  const p=G.p;
  for(const z of G.z){
    if(z.dead){z.deadT=(z.deadT||0)+dt;continue}
    if(z.stun>0){z.stun-=dt;z.moving=false;continue}
    if(z.rise>0){z.rise-=dt;z.moving=false;continue}
    z.hurtT=Math.max(0,z.hurtT-dt);z.atkT=Math.max(0,z.atkT-dt);z.swing=Math.max(0,(z.swing||0)-dt);
    if(z.st==='pending'){z.arrive-=dt;if(z.arrive<=0){const via=DOOR[z.from+'|'+z.dest];
        if(z.dest==='room'||(via&&via!=='d904'&&!G.doors[via].open)){ // cửa đóng: đứng lại đập cửa
          const side=z.from;z.sc=side;z.st='bang';if(side==='r902'||side==='r906'){G.stats=G.stats||{};G.stats.trapped=(G.stats.trapped||0)+1}z.door=via;[z.x,z.y]=BANGPOS[via+'@'+side];z.bangT=R(1,3);
          if(G.sc===z.dest||G.sc===side){SFX.bang();G.shake=.3}}
        else{const e=ENTRY[z.from+'>'+z.dest]||[505,720];z.sc=z.dest;[z.x,z.y]=e;z.st='chase';if(G.sc===z.dest){SFX.groan();say('bad','','Nó theo vào!',2500)}}}
      continue}
    if(z.st==='bang'){
      if(z.sc===G.sc&&G.grace<=0&&Math.hypot(z.x-p.x,z.y-p.y)<260){z.st='chase';continue}
      z.bangT=(z.bangT||0)-dt*G.speed*(G.busy?6:1);if(z.bangT<=0){z.bangT=R(3,7);
        const hear=G.sc===z.sc||(G.sc==='room'&&z.door==='d904')||(DPAIR[z.door]&&DPAIR[z.door].includes(G.sc));
        if(hear){SFX.bang(G.sc===z.sc?(z.x-p.x)/350:0);if(G.sc!==z.sc||G.sc==='room')G.shake=.35;G.doorHit=z.door}
        if(z.door==='d904'){G.door=Math.max(0,G.door-R(1.2,3));if(G.door<=0){if(G.sc==='room'){z.sc='room';[z.x,z.y]=[725,560];z.st='chase';say('bad','','Cửa sắt bật bản lề! Nó vào rồi!',3500)}}}
        else{const d=G.doors[z.door];d.hp-=R(1.5,3.5);if(d.hp<=0){d.open=true;d.locked=false;d.broken=true;
          const pr=DPAIR[z.door],other=z.sc===pr[0]?pr[1]:pr[0];for(const y of G.z)if(!y.dead&&y.st==='bang'&&y.door===z.door){y.sc=other;[y.x,y.y]=BANGPOS[z.door+'@'+other];y.st='chase'}
          if(G.sc===pr[0]||G.sc===other)say('bad','','Cánh cửa vỡ toang!',3000);if(z.door==='d801'&&!G.ev.tuDead){G.ev.tuDead=1;say('bad','','Tiếng bà Tư hét lên trong bếp. Rồi im bặt.',6000)}}}}
      continue}
    if(z.sc!==G.sc)continue;
    if(z.name==='Minh'&&G.day<minhDay())continue;
    const sc=SC[z.sc],dx0=p.x-z.x,dy0=p.y-z.y,d=Math.hypot(dx0,dy0*1.3),k=kAt(z.sc,z.y);
    // nhìn: phía trước rõ, sau lưng mờ; rón rén & ban đêm khó thấy
    const fv=DV[z.dir]||[0,1],front=(dx0*fv[0]+dy0*fv[1])>0;
    const range=(G.sc==='hall'?200:250)*(isNight()?.75:1)*(G.sneak?.5:1)*(front?1:.4);
    const sees=G.grace<=0&&d<range;const hears=G.grace<=0&&G.noiseNow*7>d;
    const alert=()=>{z.st='chase';z.lost=0;SFX.groan((z.x-p.x)/350);if(G.stingT<=0){sting();G.stingT=8;G.flash=.5}
      if(ZTYPES[z.type].shriek&&!z.shrieked){z.shrieked=1;shriek(z)}};
    if(z.st==='dormant'){if(G.grace<=0&&(d<150||G.noiseNow>28)){alert();z.rise=1.6;if(z.name==='Minh')say('bad','','Minh ngồi dậy. Mắt trắng dã. Cái miệng há ra không thành tiếng.',5000)}continue}
    if(z.st==='idle'){if(sees||hears){alert()}else if(Math.random()<dt*.15)SFX.groan((z.x-p.x)/350);continue}
    if(z.st==='wander'||z.st==='investigate'){
      if(sees||hears){alert();continue}
      if(z.st==='investigate'){mv(z,z.tx,z.ty,z.spd*.7*k/3.4*dt);if(!z.moving){z.inv-=dt;if(z.inv<=0)z.st='wander'}continue}
      z.t-=dt;if(z.t<=0){z.t=R(3,7);const[tx,ty]=sc.walk.clamp(z.x+R(-160,160),z.y+R(-90,90));z.tx=tx;z.ty=ty}
      mv(z,z.tx,z.ty,z.spd*.45*k/3.4*dt)}
    else if(z.st==='chase'){
      if(!sees&&!hears&&d>120){z.lost+=dt;if(z.lost>5){z.st='investigate';z.tx=p.x;z.ty=p.y;z.inv=4;z.lost=0}}else z.lost=0;
      if(d<52*k/3.4*1.3){faceZ(z,dx0,dy0);
        if(z.atkT<=0&&G.grace<=0){z.atkT=1.35;z.swing=.5;setTimeout(()=>{if(!G||G.over||z.dead||z.hurtT>0||z.sc!==G.sc)return;const dd=Math.hypot(p.x-z.x,(p.y-z.y)*1.3);if(dd<70*k/3.4*1.3)bite(z)},380)}}
      else if(z.hurtT<=0)mv(z,p.x,p.y,z.spd*k/3.4*dt)}
    if(Math.random()<dt*.06)SFX.groan((z.x-p.x)/350);
  }
}
function bite(z){const p=G.p;
  if(G.armor>0){G.armor--;const dmg=RI(1,2);G.hp-=dmg;SFX.block();fx('🛡️ ĐỠ',p.x,p.y-190,'#cfe3ff');G.shake=.2;if(G.armor===0)say('bad','','Lớp carton bung rách. Tay trần rồi.',3000);return}
  const dmg=RI(7,13);G.hp-=dmg;G.stress+=6;p.hurt=.4;SFX.hurt();G.shake=.4;fx('-'+dmg+' ❤️',p.x,p.y-190,'#ff6a55');interrupt('Bị tấn công! Đang làm phải bỏ dở.');woundOnHit(z);
  if(G.hp<=0)die(z.name==='Minh'?'Minh. Cậu sinh viên ở cuối hành lang.':'Bị cắn ở tầng 9, cách cửa nhà mấy bước chân.')}
function faceZ(z,dx,dy){if(Math.abs(dx)>Math.abs(dy)*1.1)z.dir=dx>0?'right':'left';else z.dir=dy>0?'down':'up'}
function mv(z,tx,ty,s){const dx=tx-z.x,dy=ty-z.y,d=Math.hypot(dx,dy);if(d<3){z.moving=false;return}const st=Math.min(d,s);const[nx,ny]=SC[z.sc].walk.clamp(z.x+dx/d*st,z.y+dy/d*st);z.x=nx;z.y=ny;faceZ(z,dx,dy);z.wt+=s*.05;z.moving=true}
function tick(m){
  if(m<=0)return;const h=m/60,prevDay=G.day;
  G.min+=m;G.day=Math.floor(G.min/1440)+1;
  const hr=hh(),night=isNight(),hot=hr>=11&&hr<=16,inRoom=G.sc==='room';
  G.hunger+=h*3.2;G.thirst+=h*(hot?5.5:4);G.tired+=h*(G.busy&&G.busy.sleep?0:3.4);
  // nóng: trưa hầm, đêm dịu. Quạt, gió cửa sổ, mưa tạt, rèm che nắng đều làm mát. Sốt thì cộng thêm (health.js).
  {const win=inRoom&&G.winOpen,shade=inRoom&&G.curtain&&hot;
   const rate=(hot?9:night?-6:2)+Math.min(4,(G.day-1)*.6)-(G.fan&&inRoom?8:0)-(win?5:0)-(G.rain?(win||!inRoom?9:4):0)-(shade?3:0)+(inRoom&&!win&&hot?2:0);
   const before=G.heat;G.heat=cl(G.heat+h*rate,0,100);G.heatTrend=rate;
   if(G.heat>70){G.tired+=h*1.5;G.thirst+=h*2}}
  G.stress+=h*(1.2+(bangers('d904').length&&inRoom?4:0)+(zIn(G.sc).some(z=>z.st==='chase')?6:0)+(G.heat>70?2:0));
  if(G.fan){G.fanT=(G.fanT||0)+m;if(G.fanT>=60){G.fanT=0;G.bat=Math.max(0,G.bat-4);if(G.bat<=0){G.fan=false;say('','Quạt tắt. Hết pin.')}}if(inRoom)G.noiseNow=Math.max(G.noiseNow,8)}
  // khói
  const sm=smokeEff();G.mask=Math.max(0,(G.mask||0)-m);const smk=G.mask>0?sm*.45:sm;
  if(smk>35){G.coughT=(G.coughT||0)-m;if(G.coughT<=0){G.coughT=R(15,40);SFX.cough();noise(18);fx('khụ khụ',G.p.x,G.p.y-190,'#c9c9c9')}}
  let dmg=0;if(G.thirst>90)dmg+=h*8;if(G.hunger>95)dmg+=h*5;if(G.tired>95)dmg+=h*3;if(G.heat>85)dmg+=h*3;if(smk>45)dmg+=h*(smk-45)/55*9;
  G.hp=cl(G.hp-dmg+(dmg===0&&G.hunger<60&&G.thirst<60&&!bleeding()?h*1.5:0),0,100);
  healthTick(m);if(G.over)return;pressureTick(m);baseTick(m);if(G.over)return;G.hp=cl(G.hp,0,100);
  ['hunger','thirst','tired','stress'].forEach(k=>G[k]=cl(G[k],0,100));
  // ánh sáng, mùi, tiếng ồn trong phòng → zombie hành lang kéo tới đập cửa 9.04
  if(inRoom){const light=(night&&!G.curtain&&G.win<1?35:0)+G.lightNow;G.attn+=h*light*.6}
  G.lightNow=Math.max(0,G.lightNow-m*.5);G.smell=Math.max(0,G.smell-h*6);G.attn+=h*G.smell*.16;
  G.noiseNow=Math.max(0,G.noiseNow-m*2.5);G.attn=Math.max(0,G.attn-h*(night?2:5))+h*(night?1.6:0);
  if(inRoom){const want=Math.floor(G.attn/18),nb=bangers('d904').length;
    if(want>nb&&Math.random()<h*1.5){const z=G.z.find(z=>!z.dead&&z.sc==='hall'&&z.st==='wander');if(z){z.st='bang';z.door='d904';[z.x,z.y]=BANGPOS['d904@hall'];z.bangT=R(2,5)}else{const nz=Z('hall',400,720);nz.st='bang';nz.door='d904';G.z.push(nz)}SFX.groan();if(!nb)say('bad','','Tiếng dép lê dừng lại ngay trước cửa 9.04.')}
    if(want<nb-1&&Math.random()<h*.6){const z=bangers('d904')[0];if(z){z.st='wander';z.x=600;z.y=760}}}
  // mưa
  G.rainT-=m;if(G.rainT<=0){G.rain=!G.rain&&Math.random()<.45*(1-(G.drought||0))&&hr>=13&&hr<=19;G.rainT=G.rain?R(60,150):R(120,300);if(G.rain)say('','Trời đổ mưa. Tiếng mưa che hết mọi tiếng động.')}
  if(G.rain)G.attn=Math.max(0,G.attn-h*4);
  // ban đêm thêm zombie bò ra từ giếng thang máy
  G.spawnT=(G.spawnT||0)+m;if(G.spawnT>=60){G.spawnT=0;if(night&&zIn('hall').length<3&&Math.random()<.3){G.z.push(Z('hall',540,700,{type:pick(['walker','crawler','crawler','bloat','shrieker'])}));if(G.sc==='hall')say('bad','','Tiếng cào sột soạt trong giếng thang máy… thêm một con.',4000)}}
  // cốt truyện
  zTick();if(zOpen)G.lightNow=Math.max(G.lightNow,15);
  if(G.day>=2&&hr>=15&&!G.ev.minhKnock){G.ev.minhKnock=1;SFX.knock();if(inRoom){say('','Cốc cốc cốc. Có người gõ cửa. (bấm vào cửa)',8000);G.ent.bubble={t:'Anh 9.04 ơi… em Minh 9.06 đây. Em hết nước rồi, cho em xin một ít…',life:14,feet:true}}else say('','Minh 9.06 thò đầu ra: "Anh ơi… cho em xin ít nước…" rồi đóng cửa lại.',6000)}
  if(G.min>=fireAt()-60&&!G.ev.fire){G.ev.fire=1;say('bad','','Mùi khét. Có tiếng la hét từ tầng dưới. Tầng 7 cháy rồi.',7000);setGoal()}
  if(G.day>=minhDay()&&!G.ev.minhTurn){G.ev.minhTurn=1;if(G.sc==='hall'||inRoom)say('bad','','Một tiếng hét dài trong phòng 9.06. Rồi im bặt.',6000)}
  if(G.day>=5&&!G.ev.loa2){G.ev.loa2=1;SFX.loa();say('l','📢 Loa phường','Alo alo… điểm sơ tán Sân vận động Thống Nhất… xe cuối 6 giờ sáng Chủ nhật…',7000)}
  if(G.day!==prevDay){save();say('',`Ngày ${G.day}. Nước ${G.water}L · đồ ăn ${G.food} · gas ${G.gas} · pin ${G.bat}%.`)}
  if(G.door<=0&&inRoom&&!bangers('d904').length&&!zIn('room').length){}
  if(G.hp<=0)return die(smk>45?'Ngạt khói. Khói đen từ tầng 7 lấp đầy '+SC[G.sc].n.toLowerCase()+'.':G.thirst>90?'Chết khát.':G.heat>85?'Sốc nhiệt. Sài Gòn tháng Tư, không điện, không quạt.':'Kiệt sức. Nằm xuống và không dậy nữa.');
}
function save(){try{if(!G||G.over)return;const c=JSON.parse(JSON.stringify(G));c.busy=null;c.p.anim=null;c.fx=[];c.proj=null;localStorage.setItem('lob_v2',JSON.stringify(c))}catch(e){}}
function load(){try{const c=JSON.parse(localStorage.getItem('lob_v2')||'null');if(!c)return false;G=c;G.inv=Object.assign(newInv(),G.inv||{});if(G.carton)G.inv.carton+=G.carton;if(G.chai)G.inv.chai+=G.chai;if(G.bangkeo)G.inv.bangkeo+=G.bangkeo;if(G.khan)G.inv.khan+=G.khan;G.traps=G.traps||[];G.wpns=G.wpns||[G.wpn];G.stats=G.stats||{};G.busy=null;frame();closeScr();$('sneak').classList.toggle('on',!!G.sneak);say('','Đã tải lại ván đang chơi.');return true}catch(e){return false}}
setInterval(save,15000);
const kills=()=>G.z.filter(z=>z.dead).length;
function die(why){snapShot();try{localStorage.removeItem('lob_v2')}catch(e){}G.over=true;G.busy=null;$('busy').classList.remove('on');closeMenu();closeZalo();
  const sc=recordScore();G.lifeTxt=fmtLife(sc.h);
  scr(`<h2>ĐÂY LÀ CÁCH BẠN CHẾT</h2><p style="font-size:18px"><b>${why}</b></p><p style="font-size:26px;font-weight:900;margin:6px 0">⏱ Sống được ${fmtLife(sc.h)}</p><p>${sc.isNew?'<b style="color:#9fe0b0">🏆 KỶ LỤC MỚI!</b>':'Kỷ lục'+(G.daily?' thử thách hôm nay':'')+': '+fmtLife(sc.best)}</p><p class="dim">${G.daily?'Thử thách ngày '+G.daily.slice(6)+'/'+G.daily.slice(4,6)+' · ':''}Ván #${G.seed} · Hạ ${kills()} con · lửa đã lan ${G.fireN||0} lần.</p>`,'Chơi lại ngay',()=>newGame(G.daily?+G.daily:undefined,G.daily));attachCard('die',why)}
function win(){snapShot();try{localStorage.removeItem('lob_v2')}catch(e){}G.over=true;closeMenu();
  scr(`<h2>HẾT PHẦN 1 · TẦNG 9</h2><p>Bạn đẩy cánh cửa cầu thang. Khói đen cuộn lên từ bên dưới. Mùi cháo hành của bà Tư tầng 8 lẫn trong mùi khét.</p><p>${G.ev.map?'Trong túi: tờ thông báo của Minh, đường Nguyễn Kim khoanh đỏ tới SVĐ Thống Nhất.':'Bạn không biết đi đâu, chỉ biết phải đi xuống.'}</p><p class="dim">Ngày ${G.day}. Mang theo ${G.water}L nước · ${G.food} phần ăn · ${WPN[G.wpn].n}${G.armor?` · tay bó carton (${G.armor})`:''}. Hạ ${kills()} con.<br>Phần 2: tầng 8 — bà Tư, tầng 7 — đám cháy. Đang làm.</p>${HL().bitten?'<p style="color:#ff8a76"><b>Vết cắn trên tay bạn đã lan tới khuỷu. Bạn còn khoảng '+Math.ceil(Math.max(0,BITE_HOURS-(G.min-HL().bitten)/60))+' giờ.</b></p>':''}`,'Chơi lại',newGame);attachCard('win',HL().bitten?'Thoát tầng 9 — với một vết cắn trên tay.':'Cắt xích, mở cửa cầu thang bộ, xuống khỏi tầng 9 đang ngập khói.')}

/* ================= HUD ================= */
function hud(){
  const hr=hh(),mn=Math.floor(G.min%60);$('clock').textContent=`⏱ ${fmtLife(aliveH())} · ${SC[G.sc].n} · Ngày ${G.day} · ${String(hr).padStart(2,'0')}:${String(mn).padStart(2,'0')} ${isNight()?'🌙':'☀️'}${G.rain?' 🌧️':''}`;
  $('goal').textContent='🎯 '+G.goal;$('atk').textContent=WPN[G.wpn].ic;$('thrN').textContent=G.inv.chai;{const u=Object.values(zl().unread).reduce((a,b)=>a+b,0)+Object.keys(zl().ask).length;$('zN').textContent=u||'';$('zN').style.display=u?'':'none'}
  const md=(ic,n,v,inv)=>{const x=inv?100-v:v;const c=x>75?'b':x>50?'w':'';return `<div class="md ${c}">${ic} ${n}<i><u style="width:${100-x}%"></u></i></div>`};
  const sm=smokeEff();
  $('moods').innerHTML=md('❤️','Máu',G.hp,true)+md('🍚','Đói',G.hunger)+md('💧','Khát',G.thirst)+md('😴','Mệt',G.tired)+md('😰','Căng',G.stress)+md('🥵','Nóng'+(G.heatTrend>1?' ▲':G.heatTrend<-1?' ▼':''),G.heat)+(sm>0?md('🌫️','Khói',sm):'')+healthMoods()+`<div class="md ${G.door<35?'b':''}">🚪 Cửa nhà ${Math.round(G.door)}%${G.sealed?' · dán kín':''}</div>`;
  $('inv').innerHTML=`<div class="md">💧 ${G.water}L · 🍚 ${G.food}</div><div class="md">🔥 gas ${G.gas} · 🔋 ${G.bat}%</div><div class="md">${WPN[G.wpn].ic} ${WPN[G.wpn].n}</div>${G.armor?`<div class="md">🛡️ Tay bó carton ×${G.armor}</div>`:''}${G.kim?'<div class="md">✂️ Kìm cộng lực</div>':''}${G.torch?'<div class="md">🔦 Đèn pin chế</div>':''}${['baylon','bom','chot'].filter(k=>G.inv[k]).map(k=>`<div class="md">${ITEMS[k].ic} ${ITEMS[k].n} ×${G.inv[k]}</div>`).join('')}${G.mask>0?'<div class="md">🧣 Khăn ướt bịt mũi</div>':''}<div class="md ${G.noiseNow>30?'b':''}">🔊 ${G.noiseNow>30?'Ồn':G.noiseNow>8?'Khẽ':'Im'}${G.sneak?' · 🤫':''}</div>`;
}


/* Đặc tính riêng từng loại zombie */
function shriek(z){const p=G.p;nz(1.1,.35,2600,0,(z.x-p.x)/350,'bandpass');tone(1450,.9,'sawtooth',.06,0,(z.x-p.x)/350);tone(1520,.9,'sawtooth',.05,.05,(z.x-p.x)/350);
  fx('AAAAAA!',z.x,z.y-220,'#ffffff');G.shake=.5;say('bad','',`Con la hét rú lên. Cả ${SC[z.sc].n.toLowerCase()} quay về phía bạn.`,4000);
  for(const y of G.z){if(y.dead||y===z||y.st==='pending')continue;if(y.sc===z.sc&&y.st!=='bang'){y.st='chase';y.lost=0}
    else if(z.sc!=='hall'&&y.sc==='hall'&&y.st!=='bang'&&Math.random()<.7)sendZ(y,z.sc,R(3,6))}}
function burst(z){const p=G.p,d=Math.hypot(z.x-p.x,(z.y-p.y)*1.3);nz(.6,.6,400);tone(70,.4,'sine',.2);
  G.gas2={sc:z.sc,x:z.x,y:z.y,t:30};fx('BỤP!',z.x,z.y-160,'#b6d36b');G.smell=(G.smell||0)+40;
  if(d<110){G.stress+=12;HL().diarrhea=Math.max(HL().diarrhea,240);say('bad','','Nó vỡ toang ngay trước mặt. Dịch thối văng đầy người. Bạn nôn thốc nôn tháo.',5000)}
  else say('','Cái xác trương phình vỡ ra. Mùi thối lan khắp nơi — sẽ kéo thêm tụi khác.',4500);
  for(const y of G.z)if(!y.dead&&y.sc===z.sc&&y.st!=='chase'&&y.st!=='bang'&&y.st!=='dormant'){y.st='investigate';y.tx=z.x;y.ty=z.y;y.inv=12}}
