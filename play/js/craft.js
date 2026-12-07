'use strict';
/* ================= CHẾ ĐỒ · BẪY =================
   Màn hình chế đồ đọc thẳng từ RECIPES trong data.js — thêm công thức không cần sửa file này. */
function openCraft(){if(!G||G.over||G.busy)return;ac();const box=$('craftList');
  const chip=(k,v)=>{const have=k==='water'?G.water:(G.inv[k]||0),it=k==='water'?{n:'Nước',ic:'💧'}:ITEMS[k];return`<span class="cc ${have>=v?'y':'n'}">${it.ic} ${it.n} ${have}/${v}</span>`};
  box.innerHTML=RECIPES.map((r,i)=>{const can=hasAll(r.need)&&(!r.ok||r.ok()),done=r.ok&&!r.ok();
    return`<div class="rc ${can?'can':''}"><div class="ri">${r.ic}</div><div class="rb"><b>${r.n}</b><small>${r.d}</small><div>${Object.entries(r.need).map(([k,v])=>chip(k,v)).join('')}</div></div>
    <button data-i="${i}" ${can?'':'disabled'}>${done?'Đã có':'Chế'}<small>${r.mins}′</small></button></div>`}).join('');
  const inv=Object.entries(G.inv).filter(([k,v])=>v>0).map(([k,v])=>`${ITEMS[k].ic} ${ITEMS[k].n} ×${v}`).join(' · ')||'Ba lô trống. Lục đồ trong các phòng.';
  $('craftInv').textContent=inv;
  box.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();const r=RECIPES[+b.dataset.i];closeCraft();craft(r)});
  $('craft').classList.add('on')}
function closeCraft(){$('craft').classList.remove('on')}
function craft(r){if(!hasAll(r.need))return;SFX.tape();
  busy(`Chế ${r.n.toLowerCase()}…`,r.mins,()=>{for(const[k,v]of Object.entries(r.need)){if(k==='water')G.water-=v;else G.inv[k]-=v}
    const msg=r.make();G.stats.crafted=(G.stats.crafted||0)+1;SFX.ok();G.pop={ic:r.ic,t:1.8};fx(r.ic+' '+r.n,G.p.x,G.p.y-210,'#9fe0b0');say('','🛠️ '+msg,5000)},{kind:'craft'})}
$('craftX').onclick=e=>{e.stopPropagation();closeCraft()};
$('craft').addEventListener('pointerdown',e=>{if(e.target.id==='craft')closeCraft()});
addEventListener('keydown',e=>{if(e.code==='KeyV'&&!e.repeat&&G&&!G.over){$('craft').classList.contains('on')?closeCraft():openCraft()}if(e.code==='Escape')closeCraft()});

/* Bẫy & bom đặt trong cảnh: lon kêu khi zombie vướng; bom đổ chuông kéo zombie về */
function ring(p){const a=ac();if(!a)return;[0,.12,.24].forEach(w=>{tone(1318,.09,'square',.035,w,p);tone(1568,.09,'square',.03,w+.06,p)})}
function updateTraps(dt){
  for(const t of G.traps){
    if(t.type==='lon'&&!t.used){for(const z of G.z){if(z.dead||z.sc!==t.sc||z.st==='pending'||z.st==='bang'||z.st==='dormant')continue;
        if(Math.hypot(z.x-t.x,(z.y-t.y)*1.4)<38){t.used=1;z.stun=4;z.moving=false;
          if(G.sc===t.sc){for(let i=0;i<5;i++)tone(R(1800,3200),.06,'triangle',.05,i*.05,(t.x-G.p.x)/350);fx('LENG KENG!',t.x,t.y-70,'#ffd36b')}
          else say('bad','',`Leng keng… bẫy lon ở ${SC[t.sc].n.toLowerCase()} vừa kêu.`,3500);break}}}
    if(t.type==='bom'&&!t.used){t.t-=dt;
      if(t.t<=0){t.rt=(t.rt||0)-dt;if(t.rt<=0){t.rt=.9;if(G.sc===t.sc)ring((t.x-G.p.x)/350)}
        if(!t.lured){t.lured=1;for(const z of G.z){if(z.dead||z.sc!==t.sc||z.st==='pending'||z.st==='bang'||z.st==='dormant')continue;if(z.st!=='chase'||Math.hypot(z.x-G.p.x,z.y-G.p.y)>200){z.st='investigate';z.tx=t.x+R(-25,25);z.ty=t.y+R(-15,15);z.inv=R(10,14)}}
          if(G.sc===t.sc)fx('RENG RENG!',t.x,t.y-70,'#cfe3ff')}
        if(t.t<-9){t.used=1;if(G.sc===t.sc)say('','Điện thoại cũ hết pin, im bặt.',2500)}}}}
  G.traps=G.traps.filter(t=>!(t.used&&(t.type==='bom'||(t.gone=(t.gone||0)+dt)>20)));
  if(G.pop){G.pop.t-=dt;if(G.pop.t<=0)G.pop=null}
  if(G.gas2){G.gas2.t-=dt;if(G.gas2.t<=0)G.gas2=null}}
function drawTraps(){const tt=performance.now()/1000;
  if(G.gas2&&G.gas2.sc===G.sc){const[a,b]=toScr(G.gas2.x,G.gas2.y-30),r=(140+Math.sin(tt)*10)*S*(1.2-G.gas2.t/30*.4);const gr=g.createRadialGradient(a,b,0,a,b,r);gr.addColorStop(0,`rgba(150,180,60,${.45*G.gas2.t/30})`);gr.addColorStop(1,'rgba(150,180,60,0)');g.fillStyle=gr;g.fillRect(a-r,b-r,r*2,r*2)}
  for(const t of G.traps){if(t.sc!==G.sc)continue;const k=kAt(G.sc,t.y),[a,b]=toScr(t.x,t.y),u=k*S;
    if(t.type==='lon'){g.strokeStyle='rgba(230,230,220,.8)';g.lineWidth=1.2;g.beginPath();g.moveTo(a-18*u,b-3*u);g.lineTo(a+18*u,b-3*u);g.stroke();
      for(let i=-1;i<=1;i++){const sw=t.used?Math.sin(tt*20+i)*2*u:0;g.fillStyle=t.used?'#8a8a80':'#2f7a3a';g.fillRect(a+i*12*u-2.5*u+sw,b-3*u,5*u,8*u);g.fillStyle='#d9c35a';g.fillRect(a+i*12*u-2.5*u+sw,b-3*u,5*u,1.5*u)}}
    if(t.type==='bom'){g.fillStyle='#222';g.fillRect(a-4*u,b-8*u,8*u,13*u);const on=t.t<=0;g.fillStyle=on&&Math.floor(tt*4)%2?'#cfe3ff':'#3a5a7a';g.fillRect(a-3*u,b-7*u,6*u,9*u);
      if(on){g.strokeStyle=`rgba(200,225,255,${.6-(tt%1)*.6})`;g.lineWidth=2;g.beginPath();g.ellipse(a,b,(tt%1)*60*u,(tt%1)*22*u,0,0,7);g.stroke()}
      else{g.fillStyle='#ffd36b';g.font='800 12px "Be Vietnam Pro",system-ui';g.fillText(Math.ceil(t.t)+'',a-4,b-12*u)}}}}
// vũ khí trên tay: giáo cán chổi thò ra theo hướng nhìn
function drawWeapon(px,py,k,dir,an){if(G.wpn!=='spear'||an==='sleep')return;const[a,b]=toScr(px,py-26*k),u=k*S,v=DV[dir]||[0,1];
  const ext=an==='atk'?Math.sin(Math.min(1,(G.p.animT||0)/.25)*Math.PI)*14:0,len=(36+ext)*u;
  const x1=a+v[0]*6*u-v[0]*10*u,y1=b+v[1]*4*u,x2=a+v[0]*len,y2=b+v[1]*len*.7-(v[0]?6*u:0);
  g.strokeStyle='#8a6237';g.lineWidth=2.4*u;g.lineCap='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
  g.strokeStyle='#d9dde0';g.lineWidth=2.8*u;g.beginPath();g.moveTo(x2,y2);g.lineTo(x2+v[0]*8*u,y2+v[1]*6*u);g.stroke();
  g.strokeStyle='#222';g.lineWidth=3.2*u;g.beginPath();const mx=x2-v[0]*3*u,my=y2-v[1]*2*u;g.moveTo(mx,my);g.lineTo(mx+.1,my+.1);g.stroke()}
