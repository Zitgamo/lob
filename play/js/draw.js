'use strict';
/* ================= VẼ ================= */
const prog=k=>G.busy&&G.busy.kind===k?1-Math.max(0,G.busy.left)/G.busy.total:null;
function plank(x1,y1,x2,y2,th){const[a,b]=toScr(x1,y1),[c,d]=toScr(x2,y2),w=th*S,ang=Math.atan2(d-b,c-a),len=Math.hypot(c-a,d-b);
  g.save();g.translate(a,b);g.rotate(ang);g.fillStyle='#7a5532';g.strokeStyle='#2a1a0e';g.lineWidth=1.5;g.fillRect(0,-w/2,len,w);g.strokeRect(0,-w/2,len,w);
  g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,w/6,len,w/3);g.fillStyle='#c9c4bb';g.beginPath();g.arc(5*S,0,2.2*S,0,7);g.arc(len-5*S,0,2.2*S,0,7);g.fill();g.restore()}
function imgAt(im,x,y,w,h){const[a,b]=toScr(x,y);g.drawImage(im,a,b,w*S,h*S)}
function poly(P,fill){g.beginPath();P.forEach(([x,y],i)=>{const[a,b]=toScr(x,y);i?g.lineTo(a,b):g.moveTo(a,b)});g.closePath();g.fillStyle=fill;g.fill()}
// Mỗi món đồ tự vẽ theo trạng thái của nó (cửa, ván, rèm, quạt, lửa, xích…)
const ENT={
 room:{
  base(){const E=G.ent;
    // thau hứng mưa
    if(E.tub.on){const[cx,cy]=toScr(505,540),rx=34*S,ry=13*S;g.fillStyle='#3d78ad';g.strokeStyle='#14283a';g.lineWidth=2;g.beginPath();g.ellipse(cx,cy,rx,ry,0,0,7);g.fill();g.stroke();if(E.tub.lv>.02){g.fillStyle='rgba(150,200,240,.85)';g.beginPath();g.ellipse(cx,cy+(1-E.tub.lv)*6*S,rx*(.6+.35*E.tub.lv),ry*(.6+.35*E.tub.lv),0,0,7);g.fill()}}
    // vết móp cửa
    if(G.door<60){const lv=G.door<15?3:G.door<35?2:1;g.strokeStyle='rgba(20,15,10,.85)';g.lineWidth=3.5;const cr=[[[760,360],[772,372],[768,390],[780,402]],[[800,430],[790,446],[798,462]],[[740,300],[752,318],[748,332],[760,350]]];for(let i=0;i<lv;i++){g.beginPath();cr[i].forEach(([x,y],j)=>{const[a,b]=toScr(x,y);j?g.lineTo(a,b):g.moveTo(a,b)});g.stroke()}}
    // tủ mở
    const pw=prog('ward');if(E.ward.open||pw!==null){const k=E.ward.open?1:pw;const[a,b]=toScr(300,345),[c,d]=toScr(410,500);g.fillStyle=`rgba(18,12,8,${.85*k})`;g.fillRect(a,b,c-a,d-b);for(let i=0;i<4;i++){g.fillStyle=`rgba(${60+i*15},${55+i*8},60,${.9*k})`;g.fillRect(a+(8+i*24)*S,b+8*S,16*S,48*S)}}
    // ván cửa sổ + rèm + kính mở
    const pwb=prog('winBoard'),n=G.win*2+(pwb!==null?Math.floor(pwb*2.99):0),ys=[262,300,338,376];for(let i=0;i<Math.min(4,n);i++)plank(522,ys[i]+(i%2?6:-4),642,ys[i]+(i%2?-5:6),18);
    if(G.winOpen){poly([[528,236],[560,242],[560,492],[528,498]],'rgba(170,200,220,.25)')}
    if(E.win.curt>.02){const[a,b]=toScr(520,232),[c,d]=toScr(646,500),half=(c-a)/2*E.win.curt;for(const[x0,dir]of[[a,1],[c,-1]]){const gr=g.createLinearGradient(x0,0,x0+dir*half,0);gr.addColorStop(0,'#1a2738');gr.addColorStop(.5,'#26384f');gr.addColorStop(1,'#1a2738');g.fillStyle=gr;g.fillRect(Math.min(x0,x0+dir*half),b,half,d-b)}}
    // cửa sắt: rung khi bị đập, ván gia cố, băng keo dán khe
    const sh=G.doorHit==='d904'&&G.shake>0;if(sh){g.save();g.translate(Math.sin(performance.now()/25)*4*G.shake*S,0)}
    const pb=prog('doorBoard'),nb=E.door.boards+(pb!==null&&pb>.5?1:0),dy=[315,365,415,465];for(let i=0;i<Math.min(4,nb);i++)plank(712,dy[i]+(i%2?8:-6),848,dy[i]+(i%2?-6:8),20);
    const ps=prog('seal');if(G.sealed||ps!==null){const k=G.sealed?1:ps;g.strokeStyle='rgba(30,30,32,.95)';g.lineWidth=7*S;g.lineCap='butt';const seg=[[[716,272],[716,272+240*k]],[[842,272],[842,272+240*k]],[[716,512],[716+126*k,512]]];for(const[[x1,y1],[x2,y2]]of seg){const[a,b]=toScr(x1,y1),[c,d]=toScr(x2,y2);g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}
      if(k>.6){poly([[716,506],[842,506],[842,518],[716,518]],'#8a6b4e')}}
    if(sh)g.restore();
    // ghế: kéo ra chặn cửa
    const pm=prog('chairMove'),pbk=prog('chairBack');let ck=E.chair.at;if(pm!==null)ck=pm;if(pbk!==null)ck=1-pbk;
    if(ck>0.001||E.chair.at===1){if(PATCH.complete)imgAt(PATCH,560,425,95,135);const ease=ck*ck*(3-2*ck),x=560+(652-560)*ease,y=425+(418-425)*ease;if(CHAIR.complete){const[a,b]=toScr(x,y);g.save();g.translate(a+47*S,b+67*S);g.rotate(ease*.12);g.drawImage(CHAIR,-47*S,-67*S,95*S,135*S);g.restore()}}},
  glow(){const E=G.ent,tt=performance.now()/1000;
    if(E.fan.spd>.02){const[cx,cy]=toScr(840,697),r=24*S;g.save();g.globalAlpha=.55*E.fan.spd;g.fillStyle='#d9dde0';for(let i=0;i<3;i++){const a=E.fan.ang+i*2.094;g.beginPath();g.ellipse(cx+Math.cos(a)*r*.5,cy+Math.sin(a)*r*.5*.8,r*.5,r*.2,a,0,7);g.fill()}g.restore();
      g.strokeStyle=`rgba(220,235,255,${.35*E.fan.spd})`;g.lineWidth=1.5;for(let i=0;i<5;i++){const ph=(tt*1.2+i*.2)%1,x=cx-30*S-ph*160*S,y=cy-20*S+i*9*S+Math.sin(tt*4+i)*4*S;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-20*S,y-6*S,x-40*S,y);g.stroke()}}
    if(E.stove.fire>.02){const[cx,cy]=toScr(806,752);for(let i=0;i<7;i++){const a=i/7*Math.PI*2,fx=cx+Math.cos(a)*12*S,fy=cy+Math.sin(a)*5*S,h=(15+Math.sin(tt*20+i*3)*5)*S*E.stove.fire;const gr=g.createLinearGradient(fx,fy,fx,fy-h);gr.addColorStop(0,'rgba(80,140,255,.9)');gr.addColorStop(1,'rgba(255,170,60,.2)');g.fillStyle=gr;g.beginPath();g.ellipse(fx,fy-h/2,2.6*S,h/2,0,0,7);g.fill()}
      const gl=g.createRadialGradient(cx,cy,2,cx,cy,90*S);gl.addColorStop(0,'rgba(255,150,60,.55)');gl.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gl;g.fillRect(cx-90*S,cy-90*S,180*S,180*S)}
    const st=Math.max(E.stove.fire,E.stove.steam);if(st>.02){const[cx,cy]=toScr(806,725);for(let i=0;i<6;i++){const ph=(tt*.35+i/6)%1;g.fillStyle=`rgba(235,235,230,${(1-ph)*.3*st})`;g.beginPath();g.arc(cx+Math.sin(tt+i)*10*S,cy-ph*120*S,(6+ph*16)*S,0,7);g.fill()}}
    if(E.phone.glow>.02){const p=G.p,onHand=p.anim==='phone';const[x,y]=onHand?toScr(p.x,p.y-95):toScr(180,712);const gr=g.createRadialGradient(x,y,2,x,y,110*S);gr.addColorStop(0,`rgba(140,190,255,${.45*E.phone.glow})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-110*S,y-110*S,220*S,220*S)}
    // mưa tạt qua cửa sổ mở: hạt nước rơi xuống sàn, vũng ướt
    if(G.rain&&G.winOpen){g.strokeStyle='rgba(190,215,240,.55)';g.lineWidth=1.2;for(let i=0;i<22;i++){const ph=(tt*1.6+i*.137)%1,x=540+((i*47)%110),[a,b]=toScr(x+ph*30,300+ph*260);g.beginPath();g.moveTo(a,b);g.lineTo(a+3*S,b+10*S);g.stroke()}
      const[wa,wb]=toScr(590,575);g.fillStyle='rgba(150,190,230,.18)';g.beginPath();g.ellipse(wa,wb,70*S,18*S,0,0,7);g.fill()}
    // bóng chân zombie dưới khe cửa
    const nb=bangers('d904').length;if(nb){const[a,b]=toScr(712,505);for(let i=0;i<Math.min(3,nb);i++){const o=Math.sin(tt*1.3+i*2)*10*S;g.fillStyle='rgba(0,0,0,.75)';g.fillRect(a+(20+i*30)*S+o,b-3*S,18*S,6*S)}}
    // khói luồn qua khe cửa
    const sm=smokeEff();if(sm>2){for(let i=0;i<6;i++){const ph=(tt*.15+i/6)%1;const[x,y]=toScr(720+ph*-120+i*14,512-ph*60);g.fillStyle=`rgba(70,70,72,${(1-ph)*sm/100*(G.sealed?.25:.6)})`;g.beginPath();g.arc(x,y,(8+ph*40)*S,0,7);g.fill()}}}},
 hall:{
  base(){
    const d2=G.doors.d902;if(d2.open)poly([[300,425],[360,435],[360,682],[300,688]],'rgba(8,6,5,.92)');
    if(G.doorHit==='d902'&&G.shake>0&&!d2.open)poly([[300,425],[385,418],[385,686],[300,688]],`rgba(255,255,255,${G.shake*.12})`);
    const d6=G.doors.d906;if(!d6.open){const sh=G.doorHit==='d906'&&G.shake>0?Math.sin(performance.now()/25)*3*G.shake:0;poly([[778+sh,392],[838+sh,380],[838+sh,744],[778+sh,724]],'#5e564d');poly([[784+sh,400],[832+sh,390],[832+sh,560],[784+sh,566]],'rgba(0,0,0,.18)');const[a,b]=toScr(826+sh,560);g.fillStyle='#b9a77a';g.beginPath();g.arc(a,b,3*S,0,7);g.fill()}
    const cut=G.ev.cut,pc=G.p.anim==='pry'&&Math.hypot(G.p.x-505,G.p.y-700)<60?prog('pry'):null;
    if(!cut){const tt=performance.now()/1000,sh=pc!==null?Math.sin(tt*40)*2:0;g.strokeStyle='#8d8f91';g.lineWidth=4*S;for(const yy of[520,560]){g.beginPath();for(let i=0;i<=10;i++){const[a,b]=toScr(448+i*11.5,yy+Math.sin(i*1.3)*6+sh);i?g.lineTo(a,b):g.moveTo(a,b)}g.stroke()}
      const[lx,ly]=toScr(505,575+sh);g.fillStyle='#b58a2a';g.strokeStyle='#3a2a0a';g.lineWidth=2;g.beginPath();g.roundRect?g.roundRect(lx-10*S,ly,20*S,24*S,4*S):g.rect(lx-10*S,ly,20*S,24*S);g.fill();g.stroke()}
    else{g.strokeStyle='#8d8f91';g.lineWidth=4*S;g.beginPath();for(let i=0;i<=10;i++){const[a,b]=toScr(470+i*9,690+Math.sin(i*1.7)*4);i?g.lineTo(a,b):g.moveTo(a,b)}g.stroke()}}},
 r902:{},r906:{}
};
function draw(t){
  g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#050607';g.fillRect(0,0,W,H);
  if(!G)return;const sc=SC[G.sc],E=ENT[G.sc]||{};
  let sh=0;if(G.shake>0){G.shake-=.016;sh=Math.sin(t*90)*4*G.shake}
  g.save();g.translate(sh,0);
  if(sc.im.complete&&sc.im.naturalWidth)g.drawImage(sc.im,OX,OY,1024*S,1024*S);
  E.base&&E.base();drawBase();
  const hr=hh()+(G.min%60)/60,dayAmt=hr>=6&&hr<=18?Math.sin((hr-6)/12*Math.PI):0;
  g.fillStyle=`rgba(4,8,16,${Math.min(.85,.6-dayAmt*.52+sc.dark)})`;g.fillRect(0,0,W,H);
  if(G.sc==='room'&&!G.curtain&&G.win<2){const[wx,wy]=toScr(585,560);const gr=g.createRadialGradient(wx,wy,10,wx,wy,260*S);gr.addColorStop(0,dayAmt>.1?`rgba(255,240,200,${.25*dayAmt})`:'rgba(150,170,220,.12)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H)}
  if(G.sc==='room'&&G.lightNow>0){const[x,y]=G.lightNow>20?toScr(810,740):toScr(G.p.x,G.p.y-60);const gr=g.createRadialGradient(x,y,4,x,y,180*S);gr.addColorStop(0,`rgba(255,170,80,${Math.min(.35,G.lightNow/120)})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H)}
  if(G.sc==='room'&&G.rain){g.strokeStyle='rgba(180,200,230,.35)';g.lineWidth=1;const[a,b]=toScr(530,250);for(let i=0;i<14;i++){const x=a+((i*37+t*90)%(105*S)),y=b+((i*53+t*400)%(150*S));g.beginPath();g.moveTo(x,y);g.lineTo(x-2,y+8);g.stroke()}}
  if(G.sc==='hall'&&dayAmt>.1){const[x,y]=toScr(510,200);const gr=g.createRadialGradient(x,y,10,x,y,520*S);gr.addColorStop(0,`rgba(255,240,210,${.22*dayAmt})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H)}
  E.glow&&E.glow();drawBasket();
  // nhân vật + zombie theo độ sâu
  const list=[{y:G.p.y,f:drawHero}];if(G.na&&G.na.sc===G.sc)list.push({y:G.na.y,f:drawNa});if(G.mates&&G.home===G.sc)list.push({y:0,f:drawMates});for(const z of G.z)if(z.sc===G.sc&&z.st!=='pending'&&!(z.name==='Minh'&&G.day<minhDay()))list.push({y:z.dead?z.y-40:z.y,f:()=>drawZ(z)});
  drawTraps();
  list.sort((a,b)=>a.y-b.y).forEach(o=>o.f());
  // đèn pin: hành lang tối, và mọi nơi ngoài phòng khi trời tối
  if(G.sc!=='room'&&(isNight()||isHall(G.sc)&&dayAmt<.35)){const[px,py]=toScr(G.p.x,G.p.y-30*kAt(G.sc,G.p.y)),r=(G.sc==='hall'?170:230)*S*kAt(G.sc,G.p.y)/3.4*(G.torch?1.5:1);const gr=g.createRadialGradient(px,py,r*.2,px,py,r*1.6);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.55,'rgba(0,0,0,.35)');gr.addColorStop(1,'rgba(0,0,0,.88)');g.fillStyle=gr;g.fillRect(0,0,W,H);
    g.globalCompositeOperation='soft-light';const gl=g.createRadialGradient(px,py,0,px,py,r);gl.addColorStop(0,'rgba(255,215,140,.45)');gl.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gl;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'}
  // khói
  const sm=smokeEff();if(sm>1){const a=sm/100;const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,`rgba(60,58,56,${.75*a})`);gr.addColorStop(1,`rgba(60,58,56,${.25*a})`);g.fillStyle=gr;g.fillRect(0,0,W,H);
    for(let i=0;i<9;i++){const x=((i*173+t*(12+i*3))%(W+400))-200,y=H*(.1+((i*37)%60)/100)+Math.sin(t*.3+i)*30;const r=160+((i*53)%120);const b=g.createRadialGradient(x,y,0,x,y,r);b.addColorStop(0,`rgba(80,78,76,${.35*a})`);b.addColorStop(1,'rgba(80,78,76,0)');g.fillStyle=b;g.fillRect(x-r,y-r,r*2,r*2)}}
  drawFire();
  // chai đang bay + vòng tiếng vỡ
  if(G.proj){const pr=G.proj,u=pr.t,x=lerp(pr.x0,pr.x1,u),y=lerp(pr.y0,pr.y1,u)-Math.sin(u*Math.PI)*140;const[a,b]=toScr(x,y);g.save();g.translate(a,b);g.rotate(u*12);g.fillStyle='#4f8f62';g.fillRect(-3*S*1.5,-9*S*1.5,6*S*1.5,18*S*1.5);g.restore()}
  if(G.ring){const[a,b]=toScr(G.ring.x,G.ring.y),r=G.ring.t*260*S;g.strokeStyle=`rgba(200,225,255,${1-G.ring.t/1.2})`;g.lineWidth=3;g.beginPath();g.ellipse(a,b,r,r*.4,0,0,7);g.stroke()}
  // ô đồ vật đang chỉ
  const hl=!window.NOUI&&!G.busy&&!aiming&&!$('menu').classList.contains('on')?(hoverObj||nearObj()):null;
  if(hl){const[a,b]=toScr(hl.r[0],hl.r[1]),[c,d]=toScr(hl.r[2],hl.r[3]);g.save();g.setLineDash([6,5]);g.lineDashOffset=-t*20;g.strokeStyle='rgba(255,211,107,.85)';g.lineWidth=2;g.beginPath();g.roundRect?g.roundRect(a,b,c-a,d-b,10):g.rect(a,b,c-a,d-b);g.stroke();g.restore();
    const lab=hl.n+(nearObj()===hl?'  [E]':'');g.font='800 13px "Be Vietnam Pro",system-ui';const w=g.measureText(lab).width;const lx=cl((a+c)/2-w/2,8,W-w-16),ly=Math.max(64,b-10);g.fillStyle='rgba(0,0,0,.75)';g.fillRect(lx-8,ly-16,w+16,22);g.fillStyle='#ffd36b';g.fillText(lab,lx,ly)}
  drawBubs();
  // chữ bay
  g.font='900 18px "Be Vietnam Pro",system-ui';for(const f of G.fx){const[x,y]=toScr(f.x,f.y-(1.6-f.life)*40);g.globalAlpha=Math.min(1,f.life);g.fillStyle='rgba(0,0,0,.6)';const w=g.measureText(f.t).width;g.fillText(f.t,x-w/2+1,y+1);g.fillStyle=f.col;g.fillText(f.t,x-w/2,y);g.globalAlpha=1}
  g.restore();
  drawOverlay();
  if(G.noiseNow>5){const[x,y]=toScr(G.p.x,G.p.y),k=kAt(G.sc,G.p.y)/3.4;g.strokeStyle=`rgba(255,120,90,${Math.min(.7,G.noiseNow/60)})`;g.lineWidth=2;g.beginPath();g.ellipse(x,y,G.noiseNow*4*S*k,G.noiseNow*1.6*S*k,0,0,7);g.stroke()}
  healthDraw();
  if(G.flash>0){g.fillStyle=`rgba(140,0,0,${G.flash*.35})`;g.fillRect(0,0,W,H)}
  if(G.p.hurt>0){g.fillStyle=`rgba(160,0,0,${G.p.hurt*.6})`;g.fillRect(0,0,W,H)}
  if(G.hp<35){const v=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.7);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,`rgba(120,0,0,${(35-G.hp)/35*.5})`);g.fillStyle=v;g.fillRect(0,0,W,H)}
  drawTips();
  if(aiming){g.fillStyle='rgba(200,225,255,.9)';g.font='800 14px "Be Vietnam Pro",system-ui';const s='🍾 Bấm chỗ muốn ném · Esc để hủy';g.fillText(s,W/2-g.measureText(s).width/2,H*.22)}
}
function drawOverlay(){const E=G.ent;
  if(G.sc==='room'&&E.bubble){const[a,b]=toScr(760,250);if(E.bubble.feet){g.fillStyle='rgba(0,0,0,.8)';const[fx,fy]=toScr(760,508);g.fillRect(fx-14*S,fy-3*S,10*S,5*S);g.fillRect(fx+6*S,fy-3*S,10*S,5*S)}
    g.font='700 14px "Be Vietnam Pro",system-ui';const words=E.bubble.t.split(' ');const lines=[];let ln='';for(const w of words){if(g.measureText(ln+w).width>220){lines.push(ln);ln=''}ln+=w+' '}lines.push(ln);
    const bw=240,bh=lines.length*19+16,bx=Math.min(a-bw/2,W-bw-10),by=b-bh-10;g.globalAlpha=Math.min(1,E.bubble.life);g.fillStyle='rgba(245,240,230,.95)';g.beginPath();g.roundRect?g.roundRect(bx,by,bw,bh,12):g.rect(bx,by,bw,bh);g.fill();
    g.fillStyle='#1b1712';lines.forEach((l,i)=>g.fillText(l,bx+12,by+22+i*19));g.globalAlpha=1}
  if(G.busy&&G.busy.sleep){const k=Math.min(.78,(1-G.busy.left/G.busy.total)*4*.78);g.fillStyle=`rgba(2,3,6,${k})`;g.fillRect(0,0,W,H);g.fillStyle=`rgba(230,230,255,${k})`;g.font='900 34px "Be Vietnam Pro",system-ui';const tx=`💤 ${String(hh()).padStart(2,'0')}:${String(Math.floor(G.min%60)).padStart(2,'0')}`;g.fillText(tx,W/2-g.measureText(tx).width/2,H*.3)}}
const bright=()=>{const hr=hh()+(G.min%60)/60,da=hr>=6&&hr<=18?Math.sin((hr-6)/12*Math.PI):0;return(.62+da*.33-SC[G.sc].dark).toFixed(2)};
function sprite(im,sx,sy,x,y,k,rot,filt,wx=1){const[a,b]=toScr(x,y);g.save();g.translate(a,b);if(rot)g.rotate(rot);g.imageSmoothingEnabled=false;g.filter=filt;g.drawImage(im,sx,sy,64,64,-32*k*S*wx,-60*k*S,64*k*S*wx,64*k*S);g.restore()}
function shadow(x,y,k){const[a,b]=toScr(x,y);g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(a,b,15*k*S/2.2,5*k*S/2.2,0,0,7);g.fill()}
/* ---- 3D: chọn hoạt cảnh theo trạng thái; trả false thì vẽ sprite cũ ---- */
const D3={on:!new URLSearchParams(location.search).has('2d')};
// màu zombie 3D: kéo về tông xám xanh, bệch cho hợp nền
const ZT3={walker:' saturate(.55) sepia(.25)',bloat:' hue-rotate(150deg) saturate(.45) sepia(.3)',shrieker:' saturate(.25) brightness(1.15) sepia(.2)',crawler:' saturate(.4) sepia(.35) brightness(.85)'};
const yawOf=(dx,dy)=>Math.atan2(dx,dy),YAWDIR={down:0,right:Math.PI/2,left:-Math.PI/2,up:Math.PI};
const WMESH={broom:'WoodenBat_Barbed',hammer:'Axe',spear:'Spear'};
function hero3D(px,py,k,filt){if(!D3.on||!window.R3D||!R3D.ready)return false;const p=G.p,an=p.anim,moving=!G.busy&&Math.hypot(p.tx-p.x,p.ty-p.y)>3;
  let A=G.sneak?'U_Crouch_Idle_Loop':'U_Idle_Loop',o={weapon:WMESH[G.wpn]};
  const busyA={hammer:'U_TreeChopping_Loop',pry:'U_TreeChopping_Loop',push:'U_Push_Loop',search:'U_Fixing_Kneeling',wardS:'U_Chest_Open',craft:'U_Fixing_Kneeling',tape:'U_Fixing_Kneeling',seal:'U_Fixing_Kneeling',
    cook:'U_Interact',reach:'U_Interact',tub:'U_Interact',basket:'U_Interact',drink:'U_Consume',eat:'U_Consume',phone:'U_Idle_TalkingPhone_Loop',sit:'U_Sitting_Idle_Loop',look:'U_Idle_Loop',listen:'U_Crouch_Idle_Loop'};
  if(an==='sleep'){A='U_Death01';o.once=1}
  else if(an==='atk'){A=G.wpn==='spear'?'Stab':'Slash';o.once=1;o.speed=1.8;o.restart=(p.animT||0)<.03;o.fade=.08}
  else if(an==='throw'){A='U_OverhandThrow';o.once=1;o.speed=1.6;o.restart=(p.animT||0)<.03;o.fade=.08}
  else if(p.hurt>0){A='U_Hit_Chest';o.once=1;o.speed=1.4}
  else if(an&&busyA[an])A=busyA[an];
  else if(moving){A=G.sneak?'U_Crouch_Fwd_Loop':'U_Walk_Loop';o.speed=G.sneak?1:1.15}
  if(zOpen&&!G.busy&&!moving)A='U_Idle_TalkingPhone_Loop';
  let yaw=YAWDIR[p.dir]??0;if(moving)yaw=yawOf(p.tx-p.x,p.ty-p.y);if(an==='sleep')yaw=-1.2;
  const[a,b]=toScr(px,py);return R3D.draw(g,'hero','hero',A,o,yaw,a,b,50*k*S,filt)}
function z3D(z,k,filt){if(!D3.on||!window.R3D||!R3D.ready)return false;z.id=z.id||'z'+Math.random().toString(36).slice(2);
  const T=ZTYPES[z.type||'walker'];let A='U_Zombie_Idle_Loop',o={};const kind=z.type||'walker';
  if(z.dead||z.st==='dormant'){A='U_Death01';o.once=1}
  else if(z.rise>0){A='U_LayToIdle';o.once=1}
  else if(z.stun>0){A='U_Hit_Knockback';o.speed=.7}
  else if(z.swing>0){A=kind==='crawler'?'Crawl':'U_Zombie_Scratch';o.once=1;o.speed=1.6;o.restart=z.swing>.45}
  else if(z.hurtT>0){A='U_Hit_Chest';o.once=1;o.speed=1.5}
  else if(T.crawl)A='Crawl';
  else if(z.moving){A='U_Zombie_Walk_Fwd_Loop';o.speed=z.st==='chase'?1.4:.9}
  let yaw=YAWDIR[z.dir]??0;if(z.st==='chase')yaw=yawOf(G.p.x-z.x,G.p.y-z.y);else if(z.moving)yaw=yawOf(z.tx-z.x,z.ty-z.y);
  const[a,b]=toScr(z.x,z.y);return R3D.draw(g,z.id,kind,A,o,yaw,a,b,50*k*S*(T.sc||1)*(kind==='crawler'?1.15:kind==='bloat'?.9:.95),filt)}
function drawHero(){
  if(!HERO.complete||!HERO.naturalWidth)return;const p=G.p,an=p.anim,at=p.animT||0,now=performance.now()/1000;
  const moving=!G.busy&&Math.hypot(p.tx-p.x,p.ty-p.y)>3;let px=p.x,py=p.y,dir=p.dir,sh,fr,rot=0;const lp=(n,fps)=>Math.floor(at*fps)%n;
  if(an==='sleep'&&G.sc==='room'){sh=HM.hurt;fr=5;[px,py]=[318,600];rot=-.32}
  else if(an==='sit'){sh=HM.sit;fr=0;if(G.sc==='room'){px=607;py=548;dir='down'}}
  else if(an==='atk'){sh=HM.thrust;fr=Math.min(7,Math.floor(at*18))}
  else if(['hammer','push','cook','search','pry'].includes(an)){sh=HM.thrust;fr=an==='cook'?4+lp(2,3):lp(8,an==='hammer'||an==='pry'?12:8)}
  else if(an==='look'||an==='reach'||an==='listen'){sh=HM.spellcast;fr=Math.min(3,Math.floor(at*8))}
  else if(an){sh=HM.emote;fr=lp(3,3)}
  else if(moving){sh=HM.walk;fr=1+Math.floor(p.wt*1.4)%8}
  else{sh=HM.idle;fr=Math.floor(now*1.6)%2}
  const row=sh===HM.hurt?0:ROW[dir]??2,k=kAt(G.sc,py)*(G.sneak&&!an?.94:1);
  if(an!=='sleep')shadow(px,py,k);
  {const filt=`brightness(${bright()}) saturate(.85)${heroTint()}${p.hurt>0?' sepia(1) hue-rotate(-30deg) saturate(4)':''}`;
   if(!hero3D(px,py,kAt(G.sc,py),filt)){sprite(HERO,fr*64,sh.y+row*64,px,py+(G.sneak&&!an?3:0),k,rot,filt);drawWeapon(px,py,k,dir,an)}}
  // tay bó carton: hai khoanh nâu trên cẳng tay
  if(G.armor>0&&an!=='sleep'){const[a,b]=toScr(px,py);const kk=k*S;g.fillStyle='rgba(196,160,112,.95)';g.strokeStyle='rgba(30,30,30,.9)';g.lineWidth=1;for(const s of[-1,1]){const x=a+s*(dir==='left'||dir==='right'?3:10)*kk,y=b-26*kk;g.fillRect(x-3*kk,y,6*kk,7*kk);g.strokeRect(x-3*kk,y,6*kk,7*kk)}}
  if(G.heat>70&&an!=='sleep'){const[x,y]=toScr(px,py-50*k),t2=now*2;g.fillStyle='rgba(170,210,255,.85)';for(let i=0;i<2;i++){const ph=(t2+i*.5)%1;g.beginPath();g.ellipse(x+(i?9:-9)*k*S,y+ph*14*k*S,1.6*k*S,2.4*k*S,0,0,7);g.fill()}}
  if(an==='sleep'){const[x,y]=toScr(px,py);g.fillStyle='rgba(230,230,255,.85)';g.font=`800 ${16*S*2}px "Be Vietnam Pro",system-ui`;g.fillText('z',x+30*S,y-60*S-(now*20%20)*S);g.fillText('Z',x+50*S,y-90*S-(now*20%20)*S)}
  if(G.busy&&an!=='sleep'){const[bx,by]=toScr(px,py-60*k);g.strokeStyle='rgba(255,211,107,.9)';g.lineWidth=3;g.beginPath();g.arc(bx,by-14,10,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-G.busy.left/G.busy.total));g.stroke()}
}
function drawZ(z){
  if(!ZOMB.complete||!ZOMB.naturalWidth)return;const T=ZTYPES[z.type||'walker'],k=kAt(z.sc,z.y)*T.sc,now=performance.now()/1000;let sh,fr,row=ROW[z.dir]??2;
  if(z.dead){sh=ZM.hurt;fr=Math.min(5,Math.floor((z.deadT||0)*10));row=0}
  else if(z.st==='dormant'){sh=ZM.hurt;fr=5;row=0}
  else if(z.swing>0){sh=ZM.slash;fr=Math.min(5,Math.floor((.5-z.swing)*12))}
  else if(z.hurtT>0){sh=ZM.hurt;fr=1;row=0}
  else if(T.crawl){sh=ZM.hurt;fr=4+Math.floor(z.wt*.6)%2;row=0}
  else if(z.moving){sh=ZM.walk;fr=1+Math.floor(z.wt)%8}
  else{sh=ZM.idle;fr=Math.floor(now*1.2+z.x)%2}
  if(!z.dead&&z.st!=='dormant')shadow(z.x,z.y,k);
  // con bò: chỉ thấy khi tới gần
  if(T.crawl&&!z.dead){const d=Math.hypot(z.x-G.p.x,z.y-G.p.y);g.globalAlpha=cl(1.3-d/260,.08,1)}
  {const filt=`brightness(${bright()})${D3.on&&window.R3D&&R3D.ready?ZT3[z.type||'walker']:T.filt}${z.hurtT>0?' brightness(1.8)':''}`;
   if(!z3D(z,kAt(z.sc,z.y),filt))sprite(ZOMB,fr*64,sh.y+row*64,z.x,z.y+(T.crawl&&!z.dead?6:0),k,0,filt,T.wx);g.globalAlpha=1}
  if(z.dead||z.st==='dormant'){const[a,b]=toScr(z.x,z.y);g.fillStyle='rgba(90,0,0,.45)';g.beginPath();g.ellipse(a,b-4*k*S,14*k*S,4*k*S,0,0,7);g.fill()}
  if(!z.dead&&z.hp<z.max){const[a,b]=toScr(z.x,z.y-52*k);g.fillStyle='rgba(0,0,0,.6)';g.fillRect(a-20,b,40,5);g.fillStyle='#c33';g.fillRect(a-20,b,40*Math.max(0,z.hp/z.max),5)}
  // dấu hiệu nhận biết: ? đang dò, ! đang đuổi
  if(!z.dead&&(z.st==='investigate'||z.st==='chase')){const[a,b]=toScr(z.x,z.y-56*k);g.font='900 18px "Be Vietnam Pro",system-ui';g.fillStyle=z.st==='chase'?'#ff5a46':'#ffd36b';g.fillText(z.st==='chase'?'!':'?',a-4,b-8)}
  if(!z.name&&z.type&&z.type!=='walker'&&!z.dead&&Math.hypot(z.x-G.p.x,z.y-G.p.y)<320){const[a,b]=toScr(z.x,z.y-52*k);g.font='700 11px "Be Vietnam Pro",system-ui';g.fillStyle='rgba(230,220,200,.75)';const n=ZTYPES[z.type].n,w=g.measureText(n).width;g.fillText(n,a-w/2,b-24)}
  if(z.name&&!z.dead&&z.st!=='dormant'){const[a,b]=toScr(z.x,z.y-52*k);g.font='800 12px "Be Vietnam Pro",system-ui';g.fillStyle='#e9d3c0';const w=g.measureText(z.name).width;g.fillText(z.name,a-w/2,b-24)}
}

