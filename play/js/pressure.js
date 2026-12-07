'use strict';
/* ================= ÁP LỰC MÔI TRƯỜNG — SINH TỒN VÔ TẬN =================
   Không có lối thoát. Điểm = sống được bao lâu.
   Lửa từ tầng 7 lan dần lên từng phòng (mỗi lần lan nhanh hơn), mưa ít dần, đêm nào zombie cũng đông hơn, trời nóng dần.
   Dọn tầng, dựng chỗ ở, dập lửa bằng nước hoặc bình cứu hỏa — nhưng sớm muộn gì cũng hết. */
const FIRE_PATH=()=>{const r=rng32((G.seed||1)*7+3),sh=a=>a.map(x=>[r(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
  return sh(['r801','r809','r805']).concat(['f8hall'],sh(['r902','r906']),['hall','room'])};
/* ngẫu nhiên của MÔI TRƯỜNG tách riêng, lưu trong G → thử thách hôm nay ai cũng gặp cùng diễn biến lửa / mưa / zombie đêm */
function envRand(){if(G.envS==null)G.envS=Math.imul(G.seed||1,2654435761)|0;let t=G.envS=(G.envS+0x6D2B79F5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}
const envR=(a,b)=>a+envRand()*(b-a),envPick=a=>a[Math.floor(envRand()*a.length)];
const aliveH=()=>Math.max(0,(G.min-8*60)/60);
const fmtLife=h=>`${Math.floor(h/24)} ngày ${Math.floor(h%24)} giờ`;
function fires(){return G.fires||(G.fires={})}
const fireAt_=sc=>fires()[sc]||0;
function pressureTick(m){const h=m/60,hr=hh(),F=fires();
  // lửa lan: lần đầu ~20–28 giờ sau khi tầng 7 cháy, sau đó mỗi lần nhanh hơn
  if(!G.fireNext)G.fireNext=fireAt()+envR(20,28)*60;
  if(G.min>=G.fireNext){const path=FIRE_PATH(),next=path.find(s=>!F[s]);
    if(next){F[next]=.3;const gap=Math.max(6,22-(G.fireN||0)*3);G.fireN=(G.fireN||0)+1;G.fireNext=G.min+envR(gap*.8,gap*1.2)*60;
      const nm=SC[next]?SC[next].n:next;
      zpost('group',pick(['c702','bql','ong']),next==='room'?'Lửa lên tới tầng 9 rồi!!! Căn 9.04 cháy!':`Cháy lan lên ${nm} rồi! Ai còn sống thì chạy đi!`);
      say('bad','',`🔥 Lửa đã lan tới ${nm.toLowerCase()}.`,6000);G.shake=.4;fireReach(next,nm);if(typeof tipFire==='function')tipFire()}}
  for(const s in F){if(F[s]>0)F[s]=Math.min(1,F[s]+h*.07)}
  // đứng trong đám cháy
  const fi=F[G.sc]||0;if(fi>0&&G.busy&&G.busy.sleep)interrupt('Nóng rát, khói xộc vào mũi — bạn bật dậy giữa đám cháy!');
  if(fi>0){G.hp-=h*28*fi;G.heat=Math.min(100,G.heat+h*30*fi);
    if(G.sc==='room'&&fi>.45&&Math.random()<h*1.2){const k=pick(['food','water','gas']);if(G[k]>0){G[k]--;say('bad','',k==='food'?'Thùng mì bén lửa. Mất một phần ăn.':k==='water'?'Can nhựa chảy nhão. Mất 1 lít nước.':'Bình gas mini nổ đánh bụp!',3500);if(k==='gas'){G.hp-=12;noise(60)}}}}
  // lửa thiêu zombie: chậm, nhưng chắc — dụ tụi nó vào phòng đang cháy là một cách
  for(const z of G.z){if(z.dead)continue;const zf=F[z.sc]||0;z.burn=zf>0;if(!zf)continue;z.hp-=h*80*zf;
    if(z.hp<=0){z.dead=true;z.deadT=0;z.burnt=1;G.stats.burned=(G.stats.burned||0)+1;
      if(z.sc===G.sc){fx(z.type==='bloat'?'BÙNG!':'🔥',z.x,z.y-160,'#ffb347');if(z.type==='bloat'){nz(.5,.6,300);G.hp-=Math.hypot(z.x-G.p.x,z.y-G.p.y)<120?10:0}
        say('',z.type==='bloat'?'Con trương phình bén lửa, nổ bùng thành quả cầu lửa.':pick(['Nó vẫn lết tới, người bốc cháy — rồi đổ sập.','Mùi thịt cháy khét lẹt. Một con nữa nằm xuống trong lửa.']),3500)}
      else if(zf>.3&&Math.random()<.5)say('','Từ phía '+(SC[z.sc]?SC[z.sc].n.toLowerCase():'xa')+' vọng lại tiếng gào lẫn tiếng lửa nổ lách tách.',3000)}}
  // zombie mỗi đêm một đông
  if(hr===20&&G.lastWave!==G.day){G.lastWave=G.day;const n=1+Math.floor(G.day/2);let put=0;
    for(let i=0;i<n;i++){const sc=G.ev.f8&&envRand()<.4?'f8hall':'hall';if((F[sc]||0)>.5)continue;
      G.z.push(Z(sc,sc==='hall'?540:507,sc==='hall'?700:575,{type:envPick(['walker','walker','crawler','bloat','shrieker']),st:'wander'}));put++}
    if(put){say('bad','',`Trời tối. Có tiếng lục cục trong giếng thang máy — thêm ${put} con.`,5000);if(G.busy&&G.busy.sleep)interrupt(wakeBy()+'Tiếng gào ngoài hành lang. Bạn choàng tỉnh.')}}
  burnLoot();matesTick();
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
  if(typeof G.rainCatch==='number')G.rainCatch='room';if(G.garden&&!G.garden.sc)G.garden.sc='room';
  if(G.rainCatch&&G.rainCatch!=='carry'&&G.rain&&!(fires()[G.rainCatch]>.3)){G.inv.nuocban=Math.min(25,G.inv.nuocban+h*1.5)}
  const gd=G.garden;if(gd&&!gd.dead){if(gd.sc!=='carry'&&fires()[gd.sc]>.3){gd.dead=1;say('bad','','Thùng rau muống cháy xém.',4000)}
    else if(G.min-gd.watered>36*60){gd.dead=1;say('bad','','Rau muống héo rũ. Quên tưới rồi.',4000)}
    else if(gd.sc!=='carry'&&G.min-gd.grow>=12*60&&G.min-gd.watered<24*60&&gd.stage<4){gd.stage++;gd.grow=G.min}}}
const winHere=()=>SC[G.sc].obj.some(o=>o.id==='win');
function baseActs(){const A=[],gd=G.garden,here=gd&&gd.sc===G.sc;
  if(here&&!gd.dead){A.push({t:'Tưới rau muống',s:`1L · tưới lần cuối ${Math.round((G.min-gd.watered)/60)} giờ trước`,ok:G.water>=1||G.inv.nuocban>=1,go:()=>busy('Tưới rau…',3,()=>{if(G.inv.nuocban>=1)G.inv.nuocban--;else G.water--;gd.watered=G.min},{kind:'reach'})});
    if(gd.stage>=4)A.push({t:'Hái rau muống',s:'+3 phần ăn',ok:true,go:()=>busy('Hái rau…',8,()=>{G.food+=3;gd.stage=1;gd.grow=G.min;say('','Một rổ rau muống xanh mướt. Luộc chấm nước mắm.')},{kind:'search'})})}
  if(here&&gd.dead)A.push({t:'Trồng lại rau',s:`Cần 1 gốc rau muống (có ${G.inv.hatrau||0})`,ok:(G.inv.hatrau||0)>0,go:()=>busy('Trồng lại…',15,()=>{G.inv.hatrau--;G.garden={sc:G.sc,stage:0,watered:G.min,grow:G.min}},{kind:'search'})});
  if(here)A.push({t:'Bê thùng rau đi',s:'Mang theo để đặt ở cửa sổ khác',ok:true,go:()=>busy('Bê thùng xốp…',4,()=>{gd.sc='carry'},{kind:'push'})});
  if(gd&&gd.sc==='carry'&&winHere())A.push({t:'Đặt thùng rau ở cửa sổ này',s:'',ok:true,go:()=>busy('Đặt thùng xốp…',4,()=>{gd.sc=G.sc;gd.grow=G.min},{kind:'push'})});
  if(G.rainCatch===G.sc){if(G.inv.nuocban>0)A.push({t:'Xem bồn hứng mưa',s:`Đang có ${Math.floor(G.inv.nuocban)}L nước mưa`,ok:false,go:()=>{}});
    A.push({t:'Tháo bồn hứng mưa',s:'Mang sang cửa sổ khác',ok:true,go:()=>busy('Tháo dây…',8,()=>{G.rainCatch='carry'},{kind:'reach'})})}
  if(G.rainCatch==='carry'&&winHere())A.push({t:'Treo bồn hứng mưa ở đây',s:'',ok:true,go:()=>busy('Buộc dây…',8,()=>{G.rainCatch=G.sc},{kind:'reach'})});
  return A}
const winOf=sc=>SC[sc].obj.find(o=>o.id==='win');
function drawBase(){const t=performance.now()/1000,wo=winOf(G.sc);if(!wo)return;const S0=S*kAt(G.sc,wo.r[3])/kAt('room',500);
  if(G.garden&&G.garden.sc===G.sc){const S=S0,gd=G.garden,[a,b]=toScr(wo.r[0]+40,wo.r[3]+28),w=58*S,h=26*S;g.fillStyle='#e9e6dc';g.strokeStyle='#9a968a';g.lineWidth=1;g.fillRect(a,b,w,h);g.strokeRect(a,b,w,h);
    g.fillStyle='#4a3a2a';g.fillRect(a+2*S,b+2*S,w-4*S,5*S);
    const n=gd.dead?5:gd.stage*4+2;for(let i=0;i<n;i++){const x=a+5*S+(i*13%50)*S,hh_=(gd.dead?6:6+gd.stage*6)*S;g.strokeStyle=gd.dead?'#7a6a3a':'#3f9a46';g.lineWidth=2*S;g.beginPath();g.moveTo(x,b+3*S);g.quadraticCurveTo(x+Math.sin(t+i)*2*S,b-hh_*.6,x+(i%2?4:-4)*S,b-hh_);g.stroke()}}
  if(G.rainCatch===G.sc){const S=S0,[a,b]=toScr((wo.r[0]+wo.r[2])/2+40,wo.r[1]+75),w=30*S,h=40*S;g.fillStyle='#2f6fb0';g.fillRect(a,b,w,h);g.strokeStyle='#123';g.strokeRect(a,b,w,h);const lv=Math.min(1,G.inv.nuocban/25);g.fillStyle='rgba(170,210,240,.9)';g.fillRect(a+3*S,b+h-lv*(h-6*S)-3*S,w-6*S,lv*(h-6*S));
    g.strokeStyle='rgba(220,210,190,.9)';g.beginPath();g.moveTo(a+w/2,b);g.lineTo(a+w/2,b-40*S);g.stroke()}}

/* đồ trong phòng cháy thì cháy theo */
function burnLoot(){const F=fires();G.burnt=G.burnt||{};for(const sc in F){if(F[sc]<.5||G.burnt[sc])continue;G.burnt[sc]=1;let n=0;
  for(const k in LOOT)if(k.startsWith(sc+':')){const left=LOOT[k].length-(G.looted[k]||0);if(left>0){n+=left;G.looted[k]=LOOT[k].length}}
  if(n&&G.sc===sc)say('bad','','Tủ kệ quanh bạn bắt lửa. Những gì chưa kịp lục đã thành tro.',4500)}}
/* ================= HÀNG XÓM & LỬA =================
   Lửa tới nhà ai, người đó nhắn cầu cứu rồi tìm tới gõ cửa bạn. Cho trú: thêm miệng ăn, nhưng có người canh, có người đi lục đồ.
   Không mở, hoặc không kịp: họ biến khỏi nhóm Zalo. */
const NPC_HOME={minh:'r906',hanh:'r805',na:'r809',tu:'r801'};
const NPC_SAY={minh:'Anh ơi cháy nhà em rồi!! Em chạy qua chỗ anh nha, mở cửa cho em!!',hanh:'Con ơi lửa vô tới nhà cô rồi. Cô già rồi chạy không nổi, cho cô trú nhờ được không con…',na:'chú ơi nhà con có lửa con sợ quá',tu:'Bà Tư đây con. Khói đen kịt cả bếp rồi. Cho bà qua với con…'};
const NPC_GIFT={minh:{water:2},hanh:{khangsinh:1,bangkeo:1},na:{},tu:{food:4}};
const mate=id=>(G.mates||[]).includes(id),gone=id=>!!(G.npcDead&&G.npcDead[id])||mate(id);
function npcAlive(id){if(gone(id))return false;if(id==='minh'&&G.day>=minhDay())return false;if(id==='na'&&G.na)return false;return true}
function fireReach(sc,nm){if(G.busy&&G.busy.sleep&&(sc===G.sc||(FLOOR[sc]||sc)===(FLOOR[G.sc]||G.sc)||sc===G.home))interrupt(wakeBy()+'Mùi khét! Lửa vừa lan tới '+nm.toLowerCase()+'.');
  for(const id in NPC_HOME)if(NPC_HOME[id]===sc&&npcAlive(id)&&!G.ref){zpost(id,id,NPC_SAY[id]);G.ref={id,at:G.min+envR(30,70),until:G.min+180,knock:0}}
}
function wakeBy(){const m=(G.mates||[])[0];return m?ZNPC[m].n.split(' ')[0]+' lay bạn dậy: ':''}
function killNpc(id,why){G.npcDead=G.npcDead||{};G.npcDead[id]=why||'fire';zpost('group','bql',why==='left'?`${ZNPC[id].n} đã rời nhóm.`:`Có ai liên lạc được với ${ZNPC[id].n} không? Không thấy online nữa…`)}
function refTick(){const r=G.ref;if(!r)return;
  if(!r.knock&&G.min>=r.at){r.knock=1;SFX.knock();noise(10);G.shake=.2;say('bad','',`Cốc cốc cốc! ${ZNPC[r.id].n}: "${r.id==='na'?'Chú ơi… mở cửa cho con…':'Cho trú nhờ với! Lửa tới rồi!'}"`,7000);if(G.busy&&G.busy.sleep)interrupt('Tiếng đập cửa dồn dập làm bạn tỉnh giấc.')}
  if(G.min>=r.until){G.ref=null;killNpc(r.id);say('bad','',`Tiếng gõ cửa đã tắt từ lâu. ${ZNPC[r.id].n} không nhắn gì nữa.`,6000)}}
function refActs(){const r=G.ref;if(!r||!r.knock||r.declined)return[];const nm=ZNPC[r.id].n,safe=!(fires()[G.sc]>.3);return[
  {t:`🚪 Mở cửa cho ${nm} trú`,s:safe?'Thêm 1 miệng ăn mỗi ngày · có người canh, có người đi lục đồ':'Chỗ này cũng đang cháy',ok:safe,go:()=>busy('Mở cửa…',3,()=>{G.ref=null;G.mates=G.mates||[];G.mates.push(r.id);G.home=G.sc;give(NPC_GIFT[r.id]);rep(15);
      if(r.id==='minh'){const z=G.z.find(z=>z.name==='Minh');if(z)z.sc='limbo'}
      say('',{minh:'Minh lách vào, ôm can nước: "Em còn 2 lít, anh giữ đi." Tay cậu ấy vẫn quấn khăn.',hanh:'Cô Hạnh run run bước vào, dúi cho bạn hộp kháng sinh với cuộn băng keo.',na:'Bé Na chạy ào vào, ôm chặt chân bạn không buông.',tu:'Bà Tư xách theo túi gạo: "Bà nấu cơm cho con ăn."'}[r.id],6000)},{kind:'push'})},
  {t:'Không mở',s:'Ai cũng phải tự lo thôi · −uy tín',ok:true,go:()=>{r.declined=1;r.until=G.min+120;rep(-15);G.stress+=12;say('bad','',`Bạn đứng im sau cánh cửa. Tiếng gõ yếu dần.`,5000)}}]}
function matesTick(){refTick();const M=G.mates||[];if(!M.length)return;
  // nhà chung cháy: chạy theo bạn
  if(G.home&&(fires()[G.home]||0)>.5){if(!(fires()[G.sc]>.3)&&G.home!==G.sc){G.home=G.sc;say('','Mọi người trong nhà ôm đồ chạy theo bạn.',4000)}else if(fires()[G.sc]>.5){for(const id of [...M])killNpc(id);G.mates=[];say('bad','','Khói đen nuốt chửng cả căn phòng. Không ai chạy kịp.',6000)}}
  // Minh tới ngày biến
  if(mate('minh')&&G.day>=minhDay()){G.mates=G.mates.filter(x=>x!=='minh');const z=G.z.find(z=>z.name==='Minh');if(z){Object.assign(z,{sc:G.home,x:G.p.x+60,y:G.p.y,st:G.home===G.sc?'chase':'idle',tx:G.p.x,ty:G.p.y});}
    if(G.home===G.sc){G.shake=.6;SFX.groan&&SFX.groan(1,.9);say('bad','','Minh co giật dưới tấm chăn. Vết cắn trên tay đã đen lại. Cậu ấy ngồi dậy — mắt trắng dã.',7000);if(G.busy)interrupt('Minh đã biến!')}}
  // 7 giờ sáng: chia khẩu phần, người ta đi lục đồ
  if(hh()===7&&G.mateDay!==G.day){G.mateDay=G.day;for(const id of [...G.mates]){
    if(G.food>=1&&G.water>=1){G.food--;G.water--;const gift=envPick([{food:1},{water:2},{chai:1},{bangkeo:1},{khan:1},{carton:1},{}]);give(gift);
      if(Object.keys(gift).length)say('',`${ZNPC[id].n.split(' ')[0]} lục được ${NEED_TXT(gift)} mang về.`,4000)}
    else{G.mates=G.mates.filter(x=>x!==id);killNpc(id,'left');say('bad','',`Hết đồ ăn. ${ZNPC[id].n} lặng lẽ bỏ đi lúc trời chưa sáng.`,5000)}}
    G.stress=Math.max(0,G.stress-6*G.mates.length)}}
function drawMates(){const M=G.mates||[];if(!M.length||G.home!==G.sc)return;const o=SC[G.sc].obj;
  M.forEach((id,i)=>{const st=(o[(i+1)%o.length].st)||[G.p.x,G.p.y],[x,y]=st,k=kAt(G.sc,y)*.62,[a,b]=toScr(x,y);shadow(x,y,k);
    const kind=id==='minh'?'hero':'na',f=`brightness(${bright()}) saturate(.8)`+(id==='minh'?' hue-rotate(200deg)':id==='hanh'||id==='tu'?' grayscale(.5)':'');
    if(D3.on&&window.R3D&&R3D.ready&&R3D.draw(g,'mate_'+id,kind,'U_Sitting_Idle_Loop',{},0,a,b,(id==='na'?40:50)*k*S,f))return;
    sprite(HERO,0,HM.idle.y+2*64,x,y,k,0,f)})}
