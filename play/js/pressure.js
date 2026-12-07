'use strict';
/* ================= ÁP LỰC MÔI TRƯỜNG — SINH TỒN VÔ TẬN =================
   Không có lối thoát. Điểm = sống được bao lâu.
   Lửa từ tầng 7 lan dần lên từng phòng (mỗi lần lan nhanh hơn), mưa ít dần, đêm nào zombie cũng đông hơn, trời nóng dần.
   Dọn tầng, dựng chỗ ở, dập lửa bằng nước hoặc bình cứu hỏa — nhưng sớm muộn gì cũng hết. */
const FIRE_PATH=()=>{const r=rng32((G.seed||1)*7+3),sh=a=>a.map(x=>[r(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
  return sh(['r801','r809','r805']).concat(['f8hall'],sh(['r902','r906']),['hall','room'])};
const aliveH=()=>Math.max(0,(G.min-8*60)/60);
const fmtLife=h=>`${Math.floor(h/24)} ngày ${Math.floor(h%24)} giờ`;
function fires(){return G.fires||(G.fires={})}
const fireAt_=sc=>fires()[sc]||0;
function pressureTick(m){const h=m/60,hr=hh(),F=fires();
  // lửa lan: lần đầu ~20–28 giờ sau khi tầng 7 cháy, sau đó mỗi lần nhanh hơn
  if(!G.fireNext)G.fireNext=fireAt()+R(20,28)*60;
  if(G.min>=G.fireNext){const path=FIRE_PATH(),next=path.find(s=>!F[s]);
    if(next){F[next]=.3;const gap=Math.max(6,22-(G.fireN||0)*3);G.fireN=(G.fireN||0)+1;G.fireNext=G.min+R(gap*.8,gap*1.2)*60;
      const nm=SC[next]?SC[next].n:next;
      zpost('group',pick(['c702','bql','ong']),next==='room'?'Lửa lên tới tầng 9 rồi!!! Căn 9.04 cháy!':`Cháy lan lên ${nm} rồi! Ai còn sống thì chạy đi!`);
      say('bad','',`🔥 Lửa đã lan tới ${nm.toLowerCase()}.`,6000);G.shake=.4;if(typeof tipFire==='function')tipFire()}}
  for(const s in F){if(F[s]>0)F[s]=Math.min(1,F[s]+h*.07)}
  // đứng trong đám cháy
  const fi=F[G.sc]||0;if(fi>0){G.hp-=h*28*fi;G.heat=Math.min(100,G.heat+h*30*fi);
    if(G.sc==='room'&&fi>.45&&Math.random()<h*1.2){const k=pick(['food','water','gas']);if(G[k]>0){G[k]--;say('bad','',k==='food'?'Thùng mì bén lửa. Mất một phần ăn.':k==='water'?'Can nhựa chảy nhão. Mất 1 lít nước.':'Bình gas mini nổ đánh bụp!',3500);if(k==='gas'){G.hp-=12;noise(60)}}}}
  // lửa thiêu zombie: chậm, nhưng chắc — dụ tụi nó vào phòng đang cháy là một cách
  for(const z of G.z){if(z.dead)continue;const zf=F[z.sc]||0;z.burn=zf>0;if(!zf)continue;z.hp-=h*80*zf;
    if(z.hp<=0){z.dead=true;z.deadT=0;z.burnt=1;G.stats.burned=(G.stats.burned||0)+1;
      if(z.sc===G.sc){fx(z.type==='bloat'?'BÙNG!':'🔥',z.x,z.y-160,'#ffb347');if(z.type==='bloat'){nz(.5,.6,300);G.hp-=Math.hypot(z.x-G.p.x,z.y-G.p.y)<120?10:0}
        say('',z.type==='bloat'?'Con trương phình bén lửa, nổ bùng thành quả cầu lửa.':pick(['Nó vẫn lết tới, người bốc cháy — rồi đổ sập.','Mùi thịt cháy khét lẹt. Một con nữa nằm xuống trong lửa.']),3500)}
      else if(zf>.3&&Math.random()<.5)say('','Từ phía '+(SC[z.sc]?SC[z.sc].n.toLowerCase():'xa')+' vọng lại tiếng gào lẫn tiếng lửa nổ lách tách.',3000)}}
  // zombie mỗi đêm một đông
  if(hr===20&&G.lastWave!==G.day){G.lastWave=G.day;const n=1+Math.floor(G.day/2);let put=0;
    for(let i=0;i<n;i++){const sc=G.ev.f8&&Math.random()<.4?'f8hall':'hall';if((F[sc]||0)>.5)continue;
      G.z.push(Z(sc,sc==='hall'?540:507,sc==='hall'?700:575,{type:pick(['walker','walker','crawler','bloat','shrieker']),st:'wander'}));put++}
    if(put)say('bad','',`Trời tối. Có tiếng lục cục trong giếng thang máy — thêm ${put} con.`,5000)}
  // mùa khô: mưa thưa dần
  G.drought=Math.min(.85,(G.day-1)*.1)}
// lửa trong cảnh làm khói đặc thêm
function fireSmoke(sc){const F=fires();const own=F[sc]||0;let near=0;const fl=FLOOR[sc]||sc;for(const s in F)if(s!==sc&&(FLOOR[s]||s)===fl)near=Math.max(near,F[s]);return own>0?60+40*own:near*45}
/* dập lửa: bình cứu hỏa dập hẳn, nước chỉ làm lửa lùi lại */
function fireActs(){const fi=fireAt_(G.sc);if(fi<=0)return[];const A=[];
  A.push({t:'🧯 Xịt bình cứu hỏa',s:`Dập tắt hẳn · còn ${G.inv.binhcc||0} bình`,ok:(G.inv.binhcc||0)>0,go:()=>busy('Xịt bình CO2…',4,()=>{G.inv.binhcc--;fires()[G.sc]=0;noise(30);say('','Khói trắng phụt ra. Lửa tắt. Được một lúc.')},{kind:'push'})});
  A.push({t:'🪣 Tạt nước dập lửa',s:`5L nước · lửa lùi lại (còn ${G.water}L)`,ok:G.water>=5,go:()=>busy('Tạt nước…',6,()=>{G.water-=5;fires()[G.sc]=Math.max(0,fi-.45);say('','Xèo xèo. Lửa lùi lại — nhưng nước thì hết dần.')},{kind:'push'})});
  if(G.inv.nuocban>=4)A.push({t:'🌧️ Tạt nước mưa',s:`4L nước mưa · lửa lùi lại`,ok:true,go:()=>busy('Tạt nước…',6,()=>{G.inv.nuocban-=4;fires()[G.sc]=Math.max(0,fi-.4)},{kind:'push'})});
  return A}
function fireBlocks(to){return fireAt_(to)>.65}
function drawFire(){const fi=fireAt_(G.sc);const t=performance.now()/1000;
  // cảnh kế bên cháy: ánh cam hắt từ dưới lên
  const near=fireSmoke(G.sc);if(fi<=0&&near>0){g.fillStyle=`rgba(255,110,30,${near/100*.18*(.8+.2*Math.sin(t*3))})`;g.fillRect(0,H*.6,W,H*.4)}
  if(fi<=0)return;
  const gl=g.createLinearGradient(0,H,0,H*.35);gl.addColorStop(0,`rgba(255,120,20,${.55*fi})`);gl.addColorStop(1,'rgba(255,80,0,0)');g.fillStyle=gl;g.fillRect(0,0,W,H);
  // lưỡi lửa dọc mép dưới, cao theo độ cháy
  for(let i=0;i<22;i++){const x=(i/21)*W+Math.sin(t*2+i)*12,h=(60+Math.sin(t*9+i*1.7)*25+Math.sin(t*4+i)*15)*fi*(H/700);
    const gr=g.createLinearGradient(x,H,x,H-h);gr.addColorStop(0,'rgba(255,230,120,.95)');gr.addColorStop(.5,'rgba(255,120,20,.7)');gr.addColorStop(1,'rgba(200,30,0,0)');
    g.fillStyle=gr;g.beginPath();g.moveTo(x-26,H);g.quadraticCurveTo(x-10,H-h*.6,x+Math.sin(t*7+i)*8,H-h);g.quadraticCurveTo(x+12,H-h*.5,x+26,H);g.fill()}
  // zombie đang cháy
  for(const z of zIn(G.sc)){if(!z.burn||z.dead)continue;const[zx,zy]=toScr(z.x,z.y),k=kAt(G.sc,z.y)/3.4*S;
    for(let j=0;j<5;j++){const fx_=zx+(j-2)*9*k,fh=(40+Math.sin(t*11+j*2)*14)*k;const gr=g.createLinearGradient(fx_,zy,fx_,zy-fh*3);gr.addColorStop(0,'rgba(255,220,110,.85)');gr.addColorStop(.6,'rgba(255,110,20,.6)');gr.addColorStop(1,'rgba(200,30,0,0)');
      g.fillStyle=gr;g.beginPath();g.moveTo(fx_-10*k,zy-20*k);g.quadraticCurveTo(fx_,zy-fh*2,fx_+Math.sin(t*8+j)*6*k,zy-fh*3);g.quadraticCurveTo(fx_+6*k,zy-fh*1.5,fx_+10*k,zy-20*k);g.fill()}}
  // tàn lửa bay
  g.fillStyle='rgba(255,200,90,.9)';for(let i=0;i<30*fi;i++){const ph=(t*.4+i*.137)%1,x=(i*97%W)+Math.sin(t+i)*20,y=H-ph*H*.8;g.fillRect(x,y,2,2)}}
/* điểm & kỷ lục */
function bestKey(){return G.daily?'lob_best_'+G.daily:'lob_best'}
function recordScore(){const h=aliveH(),k=bestKey();let b=0;try{b=+localStorage.getItem(k)||0}catch(e){}const isNew=h>b;if(isNew)try{localStorage.setItem(k,h.toFixed(1))}catch(e){}return{h,best:Math.max(b,h),isNew}}

/* chỗ ở: thùng rau muống & bồn hứng mưa */
function baseTick(m){const h=m/60;
  if(G.rainCatch&&G.rain&&!(fires().room>.3)){G.inv.nuocban=Math.min(25,G.inv.nuocban+h*1.5)}
  const gd=G.garden;if(gd&&!gd.dead){if(fires().room>.3){gd.dead=1;say('bad','','Thùng rau muống cháy xém.',4000)}
    else if(G.min-gd.watered>36*60){gd.dead=1;say('bad','','Rau muống héo rũ. Quên tưới rồi.',4000)}
    else if(G.min-gd.grow>=12*60&&G.min-gd.watered<24*60&&gd.stage<4){gd.stage++;gd.grow=G.min}}}
function baseActs(){const A=[],gd=G.garden;
  if(gd&&!gd.dead){A.push({t:'Tưới rau muống',s:`1L · tưới lần cuối ${Math.round((G.min-gd.watered)/60)} giờ trước`,ok:G.water>=1||G.inv.nuocban>=1,go:()=>busy('Tưới rau…',3,()=>{if(G.inv.nuocban>=1)G.inv.nuocban--;else G.water--;gd.watered=G.min},{kind:'reach'})});
    if(gd.stage>=4)A.push({t:'Hái rau muống',s:'+3 phần ăn',ok:true,go:()=>busy('Hái rau…',8,()=>{G.food+=3;gd.stage=1;gd.grow=G.min;say('','Một rổ rau muống xanh mướt. Luộc chấm nước mắm.')},{kind:'search'})})}
  if(gd&&gd.dead)A.push({t:'Trồng lại rau',s:`Cần 1 gốc rau muống (có ${G.inv.hatrau||0})`,ok:(G.inv.hatrau||0)>0,go:()=>busy('Trồng lại…',15,()=>{G.inv.hatrau--;G.garden={stage:0,watered:G.min,grow:G.min}},{kind:'search'})});
  if(G.rainCatch&&G.inv.nuocban>0)A.push({t:'Xem bồn hứng mưa',s:`Đang có ${Math.floor(G.inv.nuocban)}L nước mưa`,ok:false,go:()=>{}});
  return A}
function drawBase(){if(G.sc!=='room')return;const t=performance.now()/1000;
  if(G.garden){const gd=G.garden,[a,b]=toScr(470,528),w=58*S,h=26*S;g.fillStyle='#e9e6dc';g.strokeStyle='#9a968a';g.lineWidth=1;g.fillRect(a,b,w,h);g.strokeRect(a,b,w,h);
    g.fillStyle='#4a3a2a';g.fillRect(a+2*S,b+2*S,w-4*S,5*S);
    const n=gd.dead?5:gd.stage*4+2;for(let i=0;i<n;i++){const x=a+5*S+(i*13%50)*S,hh_=(gd.dead?6:6+gd.stage*6)*S;g.strokeStyle=gd.dead?'#7a6a3a':'#3f9a46';g.lineWidth=2*S;g.beginPath();g.moveTo(x,b+3*S);g.quadraticCurveTo(x+Math.sin(t+i)*2*S,b-hh_*.6,x+(i%2?4:-4)*S,b-hh_);g.stroke()}}
  if(G.rainCatch){const[a,b]=toScr(612,300),w=30*S,h=40*S;g.fillStyle='#2f6fb0';g.fillRect(a,b,w,h);g.strokeStyle='#123';g.strokeRect(a,b,w,h);const lv=Math.min(1,G.inv.nuocban/25);g.fillStyle='rgba(170,210,240,.9)';g.fillRect(a+3*S,b+h-lv*(h-6*S)-3*S,w-6*S,lv*(h-6*S));
    g.strokeStyle='rgba(220,210,190,.9)';g.beginPath();g.moveTo(a+w/2,b);g.lineTo(a+w/2,b-40*S);g.stroke()}}
