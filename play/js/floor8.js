'use strict';
/* ================= TẦNG 8 · HẬU QUẢ · KẾT THÚC =================
   Những gì bạn làm ở tầng 9 (cho nước cô Hạnh, cứu bé Na, uy tín Zalo, bị cắn) quyết định ai mở cửa cho bạn ở đây
   và bạn thoát ra bằng đường nào. Hai lối ra: cầu thang qua đám cháy tầng 7, hoặc đu dây ban công nhà bà Tư sang lô C. */
const f8L=y=>lerpY(y,560,1010,362,330),f8R=y=>lerpY(y,560,1010,640,735);
Object.assign(SC,{
 f8hall:{n:'Hành lang tầng 8',im:img('f8hall.jpg'),fr:[512,560,1024,960],k:y=>lerpY(y,560,1010,3.5,6.4),dark:.16,
   walk:{inW:(x,y)=>y>=560&&y<=1010&&x>=f8L(y)&&x<=f8R(y),clamp(x,y){const py=cl(y,560,1010);return[cl(x,f8L(py),f8R(py)),py]}},
   obj:[{id:'up',n:'Cầu thang lên tầng 9',r:[200,100,300,620],st:[366,640]},
        {id:'d805',n:'Cửa 8.05 · cô Hạnh',r:[318,190,356,565],st:[372,585]},
        {id:'down',n:'Cầu thang xuống tầng 7 · khói đen',r:[452,225,565,500],st:[507,566]},
        {id:'d809',n:'Cửa 8.09 · bé Na',r:[652,175,705,600],st:[640,604]},
        {id:'d801',n:'Cửa 8.01 · bà Tư',r:[745,90,905,850],st:[680,800]},
        {id:'cc',n:'Tủ chữa cháy',r:[40,200,132,362],st:[345,700]}]},
 r805:{n:'Căn 8.05 · cô Hạnh',im:img('r805.jpg'),fr:[512,600,1024,900],k:()=>4,dark:.02,
   walk:rectWalk([[320,700,520,1010],[520,895,660,1010],[600,625,800,700],[630,700,700,895]]),
   obj:[{id:'exit',n:'Cửa ra hành lang',r:[330,960,560,1024],st:[430,990]},
        {id:'hanh',n:'Cô Hạnh',r:[420,460,570,740],st:[470,780]},
        {id:'shelf',n:'Kệ thuốc nam',r:[350,90,455,275],st:[380,720]},
        {id:'jar',n:'Hũ nước',r:[305,385,392,475],st:[350,730]},
        {id:'desk',n:'Bàn cạnh cửa sổ',r:[490,340,910,640],st:[700,660]}]},
 r809:{n:'Căn 8.09 · nhà bé Na',im:img('r809.jpg'),fr:[512,600,1024,900],k:()=>4,dark:.02,
   walk:rectWalk([[320,570,700,960],[230,850,330,1000],[330,940,560,1000]]),
   obj:[{id:'exit',n:'Cửa ra hành lang',r:[300,960,560,1024],st:[430,985]},
        {id:'beds',n:'Giường tầng',r:[280,230,860,600],st:[520,600]},
        {id:'toys',n:'Kệ đồ chơi',r:[70,380,300,620],st:[340,640]},
        {id:'table',n:'Bàn ăn · chén cơm dở',r:[700,720,940,900],st:[690,860]},
        {id:'win',n:'Cửa sổ treo khăn hồng',r:[470,85,630,260],st:[540,600]}]},
 r801:{n:'Căn 8.01 · bếp bà Tư',im:img('r801.jpg'),fr:[512,600,1024,900],k:()=>3.8,dark:.04,
   walk:rectWalk([[230,825,700,1010],[565,650,700,825],[230,690,375,825]]),
   obj:[{id:'exit',n:'Cửa ra hành lang',r:[300,960,560,1024],st:[430,990]},
        {id:'pot',n:'Nồi cháo hành',r:[370,610,580,820],st:[470,850]},
        {id:'fridge',n:'Tủ lạnh',r:[0,320,255,760],st:[290,760]},
        {id:'stove',n:'Bếp gas',r:[620,470,830,700],st:[640,720]},
        {id:'win',n:'Cửa sổ ban công',r:[680,60,960,450],st:[660,690]},
        {id:'wc',n:'Cửa nhà tắm (bà Tư trốn trong đó)',r:[0,560,60,900],st:[250,780]}]},
});
Object.assign(ENTRY,{'hall>f8hall':[366,645],'f8hall>hall':[505,705],'f8hall>r805':[430,985],'r805>f8hall':[374,592],'f8hall>r809':[430,985],'r809>f8hall':[640,612],'f8hall>r801':[430,985],'r801>f8hall':[676,805]});
Object.assign(DOOR,{'f8hall|r805':'d805','r805|f8hall':'d805','f8hall|r809':'d809','r809|f8hall':'d809','f8hall|r801':'d801','r801|f8hall':'d801'});
Object.assign(BANGPOS,{'d801@f8hall':[680,805],'d805@f8hall':[374,592],'d809@f8hall':[640,610],'d801@r801':[430,985],'d805@r805':[430,985],'d809@r809':[430,985]});
const DPAIR={d902:['hall','r902'],d906:['hall','r906'],d801:['f8hall','r801'],d805:['f8hall','r805'],d809:['f8hall','r809']};
const FLOOR={room:'hall',hall:'hall',r902:'hall',r906:'hall',f8hall:'f8hall',r801:'f8hall',r805:'f8hall',r809:'f8hall'};
const isHall=sc=>sc==='hall'||sc==='f8hall';
ITEMS.binhcc={n:'Bình cứu hỏa',ic:'🧯'};

/* lần đầu xuống tầng 8: dựng tình huống theo những gì bạn đã làm */
function enterF8(){if(G.ev.f8)return;G.ev.f8=1;
  G.doors.d801={open:false,locked:true,hp:90};G.doors.d805={open:false,locked:true,hp:60};
  G.doors.d809={open:!!G.ev.naIgnored,locked:!G.ev.naIgnored,hp:40};
  // tụi nó vây cửa bà Tư vì mùi cháo
  const n=2+(G.seed%2);for(let i=0;i<n;i++){const z=Z('f8hall',680,805,{type:i===1&&G.seed%3===0?'shrieker':'walker'});z.st='bang';z.door='d801';z.bangT=R(1,4);G.z.push(z)}
  G.z.push(Z('f8hall',520,700,{st:'idle',dir:'up',type:G.seed%4===1?'bloat':'walker'}));
  if(!G.z.some(z=>z.sc==='f8hall'&&z.type==='crawler')&&G.seed%5===0)G.z.push(Z('f8hall',600,920,{type:'crawler'}));
  G.bubs=[{sc:'f8hall',x:800,y:300,t:'Cứu bà với… tụi nó đập cửa cả đêm!',life:9}];
  // tin nhắn Zalo: anh Tuấn chỉ đường thật, hay nói dối, tùy uy tín
  const r=zl().rep;
  if(r>=10)zpost('tuan','tuan','Em xuống tầng 8 rồi hả? Đừng đi cầu thang, tầng 7 cháy đỏ rực. Nhà bà Tư 8.01 có ban công giáp lô C, đu dây qua được.');
  else if(r<0)zpost('tuan','tuan','Cầu thang tầng 7 đi được, anh mới xuống hồi nãy. Cứ đi đi.');
  G.goal='Tầng 8 ngập khói. Tìm đường xuống: cầu thang qua tầng 7 đang cháy — hoặc một lối khác.';
  say('bad','','Tầng 8. Khói dày hơn. Có tiếng đập cửa ở cuối hành lang, và tiếng một bà cụ kêu cứu.',7000)}

function acts8(o,L){const A=[],sc=G.sc;
  if(sc==='f8hall')switch(o.id){
    case 'up':A.push({t:'Lên lại tầng 9',s:'',ok:true,go:()=>goScene('hall')});break;
    case 'cc':A.push(G.ev.cc?{t:'Tủ trống',s:'',ok:false,go:()=>{}}:{t:'Đập kính lấy bình cứu hỏa',s:'ỒN · xịt mở đường qua đám cháy',ok:true,go:()=>busy('Đập kính…',4,()=>{G.ev.cc=1;G.inv.binhcc=(G.inv.binhcc||0)+1;noise(40);SFX.glass();say('','Bình cứu hỏa CO2, còn đầy. 🧯')},{kind:'hammer'})});break;
    case 'down':A.push({t:'Xuống tầng 7 (đang cháy)',s:(G.inv.binhcc?'🧯 có bình cứu hỏa':'⚠️ không có bình cứu hỏa')+' · '+(G.mask>0?'😷 có khẩu trang':'⚠️ không bịt mũi'),ok:true,go:()=>busy('Lao xuống cầu thang…',8,()=>escape('stairs'),{kind:'push'})});break;
    case 'd805':case 'd809':case 'd801':door8(o,A);break;
  }
  if(sc==='r805'||sc==='r809'||sc==='r801'){
    if(o.id==='exit'){A.push({t:'Ra hành lang',s:'Để cửa mở',ok:true,go:()=>goScene('f8hall')});A.push({t:'Ra và đóng sập cửa',s:'Nhốt thứ gì đuổi theo',ok:true,go:()=>goScene('f8hall',true)})}
  }
  if(sc==='r805')switch(o.id){
    case 'hanh':A.push({t:'Ngồi nói chuyện với cô Hạnh',s:'−căng thẳng',ok:true,go:()=>busy('Cô rót cho chén trà nguội…',20,()=>{G.stress-=20;say('',G.ev.naHelped?'"Bé Na ở đây với cô. Con dắt nó đi đi, ở lại là chết ngạt cả hai."':'"Con đi đường ban công nhà bà Tư đó. Cầu thang tầng 7 cháy rồi."',7000)},{kind:'sit'})});
      A.push({t:'Ngủ nhờ một giấc',s:'An toàn · cô canh cửa',ok:G.tired>25,go:()=>{const h=Math.max(2,Math.round(G.tired/11));busy(`Ngủ ${h} tiếng…`,h*60,()=>{G.tired=Math.max(0,G.tired-h*11);G.stress-=10},{sleep:true})}});
      if(G.ev.naHelped&&!G.na&&G.day>=5)A.push({t:'Dắt bé Na theo',s:'Na đi theo bạn tới cuối',ok:true,go:()=>{G.na={x:G.p.x-30,y:G.p.y,trail:[]};say('','Na nắm vạt áo bạn, không nói gì. 👧',5000)}});
      break;
    case 'shelf':A.push(lootAct(o,'Lục',10,4));break;
    case 'jar':A.push(lootAct(o,'Múc',5,2));break;
    case 'desk':A.push(lootAct(o,'Xem',5,2));break;
  }
  if(sc==='r809')switch(o.id){
    case 'beds':if(!G.ev.naHelped&&!G.ev.naIgnored&&!G.na)A.push({t:'Gọi khẽ "Na ơi"',s:'',ok:true,go:()=>busy('…',3,()=>{G.na={x:G.p.x-30,y:G.p.y,trail:[]};say('','Một bé gái chui ra từ lều chăn dưới giường. "Chú là chú 9.04 hả?" 👧',6000)},{kind:'listen'})});
      if(G.ev.naIgnored)A.push({t:'Nhìn chiếc giường trống',s:'',ok:true,go:()=>busy('…',3,()=>{G.stress+=10;say('','Tờ giấy kẹp dưới gối, nét chữ lớp 2: "Con đi tìm ba mẹ."',7000)},{kind:'look'})});A.push(lootAct(o,'Lục',10,4));break;
    case 'toys':case 'table':A.push(lootAct(o,'Lục',8,4));break;
    case 'win':A.push({t:'Nhìn ra cửa sổ',s:'',ok:true,go:()=>busy('…',3,()=>say('','Sợi dây phơi đồ của bạn vẫn còn buộc ở song sắt. Cái giỏ nằm lăn dưới sàn.'),{kind:'look'})});break;
  }
  if(sc==='r801')switch(o.id){
    case 'pot':A.push({t:'Ăn cháo hành',s:'No · ấm bụng · +máu',ok:!G.ev.chao,go:()=>busy('Húp cháo…',15,()=>{G.ev.chao=1;G.hunger=0;G.hp=Math.min(100,G.hp+15);G.stress-=15;say('','Cháo hành còn ấm. Bà Tư nấu cả đêm cho không ai ăn.')},{kind:'eat'})});break;
    case 'fridge':case 'stove':A.push(lootAct(o,'Lục',8,6));break;
    case 'wc':if(G.ev.tuDead){A.push({t:'Cửa nhà tắm bị phá toang',s:'',ok:true,go:()=>busy('…',3,()=>{G.stress+=15;say('','Bạn không nhìn vào trong. Bạn biết bà Tư ở đó.')},{kind:'look'})});break}
      A.push({t:G.ev.tuHelped?'Nói chuyện với bà Tư':'Gõ cửa nhà tắm',s:'',ok:true,go:()=>busy('…',3,()=>{if(!G.ev.tuHelped){G.ev.tuHelped=1;rep(10);say('','Bà Tư hé cửa nhà tắm: "Con đuổi tụi nó đi rồi hả? Trời ơi… Ban công nhà bà giáp lô C, có dây thì đu qua được."',8000)}else say('','"Đi đi con, đừng lo cho bà. Bà già rồi."',5000)},{kind:'listen'})});break;
    case 'win':A.push({t:'Đu dây sang ban công lô C',s:G.inv.day>=1?(G.ev.tuHelped||G.ev.tuDead?'Buộc dây phơi đồ vào lan can':'Bà Tư chưa chỉ chỗ buộc dây'):'Cần dây phơi đồ',ok:G.inv.day>=1&&(G.ev.tuHelped||G.ev.tuDead),go:()=>busy('Buộc dây, trèo qua lan can…',20,()=>escape('balcony'),{kind:'reach'})});break;
  }
  return A.filter(Boolean)}
function door8(o,A){const d=G.doors[o.id],to={d805:'r805',d809:'r809',d801:'r801'}[o.id],inside=bangers(o.id,to).length,outside=bangers(o.id,'f8hall').length;
  if(d.locked){
    if(o.id==='d805')A.push({t:'Gõ cửa cô Hạnh',s:'',ok:true,go:()=>busy('Cốc cốc…',3,()=>{SFX.knock();noise(15);if(G.ev.hanhHelped&&zl().rep>-10){d.locked=false;d.open=true;say('','"Con 9.04 hả? Vô đi con, nhanh!" Cửa mở hé.',5000)}else say('','"Ai đó? Cô không mở đâu. Đi đi."',4000)},{kind:'push'})});
    if(o.id==='d809')A.push({t:'Gõ cửa nhà bé Na',s:'',ok:true,go:()=>busy('Cốc cốc…',3,()=>{SFX.knock();noise(15);if(G.ev.naHelped)say('','Im lặng. (Cô Hạnh nói Na sang ở với cô rồi.)');else{d.locked=false;d.open=true;say('','Một giọng nhỏ xíu: "Chú… chú 9.04 hả?" Tiếng chốt cửa mở.',5000)}},{kind:'push'})});
    if(o.id==='d801'){if(outside)A.push({t:'Bà Tư ở trong',s:`⚠️ ${outside} con đang đập cửa — dụ đi hoặc hạ hết trước`,ok:false,go:()=>{}});
      else A.push({t:'Gọi bà Tư mở cửa',s:'Tụi nó đi hết rồi',ok:true,go:()=>busy('"Bà Tư ơi!"',2,()=>{d.locked=false;d.open=true;say('','Tiếng chốt cửa lạch cạch. "Vô đi con, bà trốn trong nhà tắm."',5000)},{kind:'push'})});
      A.push({t:'Cạy cửa',s:'30 phút · RẤT ỒN · bà Tư sẽ la',ok:!outside,go:()=>busy('Cạy cửa…',30,()=>{d.locked=false;d.open=true;noise(50);say('','Cửa bật ra. Bà Tư hét lên trong nhà tắm.')},{kind:'pry'})})}
  }else if(d.open){A.push({t:'Vào '+SC[to].n,s:'',ok:true,go:()=>goScene(to)});A.push({t:'Đóng cửa lại',s:'',ok:true,go:()=>busy('Kéo cửa…',1,()=>{d.open=false;SFX.door()},{kind:'push'})})}
  else{A.push({t:'Mở cửa',s:inside?`⚠️ Có thứ đập cửa bên trong (${inside})`:'',ok:true,go:()=>busy('Mở cửa…',1,()=>{d.open=true;SFX.door();releaseBangers(o.id)},{kind:'push'})})}}

/* bé Na đi theo */
function naTick(dt){if(!G.na)return;const n=G.na,p=G.p;if(n.sc!==G.sc){n.sc=G.sc;n.x=p.x-25;n.y=p.y+5;n.trail=[]}
  n.trail.push([p.x,p.y]);if(n.trail.length>28){const[tx,ty]=n.trail.shift();n.x+=(tx-n.x)*.5;n.y+=(ty-n.y)*.5;n.moving=true}else n.moving=false;
  if(zIn(G.sc).some(z=>z.st==='chase'&&Math.hypot(z.x-p.x,z.y-p.y)<220)){n.fearT=(n.fearT||0)-dt;if(n.fearT<=0){n.fearT=R(6,12);if(Math.random()<.35){noise(28);fx('Na khóc thút thít',n.x,n.y-140,'#ffc8d8')}}}}
function drawNa(){if(!G.na||G.na.sc!==G.sc||!HERO.complete)return;const n=G.na,k=kAt(G.sc,n.y)*.62,dir=G.p.dir;
  shadow(n.x,n.y,k);const fr=n.moving?1+Math.floor(performance.now()/110)%8:Math.floor(performance.now()/600)%2,sh=n.moving?HM.walk:HM.idle;
  const[a,b]=toScr(n.x,n.y);if(D3.on&&window.R3D&&R3D.ready&&R3D.draw(g,'na','na',n.moving?'U_Walk_Loop':(zIn(G.sc).some(z=>z.st==='chase')?'U_Crouch_Idle_Loop':'U_Idle_Loop'),{speed:1.25},n.moving?yawOf(G.p.x-n.x,G.p.y-n.y):(YAWDIR[dir]??0),a,b,50*k*S,`brightness(${bright()}) saturate(.85)`))return;
  sprite(HERO,fr*64,sh.y+(ROW[dir]??2)*64,n.x,n.y,k,0,`brightness(${bright()}) hue-rotate(290deg) saturate(1.4)`)}
function drawBubs(dt){if(!G.bubs)return;for(const b of G.bubs){b.life-=1/60;if(b.sc!==G.sc||b.life<=0)continue;const[a,y]=toScr(b.x,b.y);g.font='700 14px "Be Vietnam Pro",system-ui';const w=Math.min(260,g.measureText(b.t).width+20);
  g.globalAlpha=Math.min(1,b.life);g.fillStyle='rgba(245,240,230,.95)';g.beginPath();g.roundRect?g.roundRect(a-w/2,y-30,w,30,10):g.rect(a-w/2,y-30,w,30);g.fill();g.fillStyle='#1b1712';g.fillText(b.t,a-w/2+10,y-10,w-20);g.globalAlpha=1}
  G.bubs=G.bubs.filter(b=>b.life>0)}
Object.assign(LOOT,{
 'r805:shelf':[()=>{G.inv.khangsinh++;G.inv.khan++;G.inv.bangkeo++;return'Kệ thuốc của cô Hạnh: vỉ <b>kháng sinh</b>, cuộn <b>băng</b>, cái <b>khăn</b> sạch. 💊'}],
 'r805:jar':[()=>{G.water+=4;return'Hũ nước mưa cô Hạnh để lắng, trong veo. +4L 💧'}],
 'r805:desk':[()=>{G.inv.khautrang+=2;return'Hộp <b>khẩu trang</b> y tế còn 2 cái. 😷'}],
 'r809:beds':[()=>{G.food+=1;return'Gói bánh Oreo dưới gối. +1 phần ăn 🍪'}],
 'r809:toys':[()=>{G.inv.pin+=2;return'Xe điều khiển hỏng — tháo được 2 <b>pin AA</b>. 🪫'}],
 'r809:table':[()=>{G.stress+=6;return'Hai chén cơm còn nguyên, đũa gác ngang. Bữa trưa ngày 1.'}],
 'r801:fridge':[()=>{G.food+=3;G.water+=2;return'Bà Tư trữ hành, trứng vịt muối, hai chai nước. +3 ăn +2L'}],
 'r801:stove':[()=>{G.gas+=1;G.inv.day+=1;return'Bình gas mini dự phòng, cuộn <b>dây dù</b> bà Tư dùng phơi đồ. 🔥🧵'}],
});

/* kết thúc: ghép câu chuyện theo đường thoát và những gì bạn đã làm */
function escape(route){
  let ok=true,why='';
  if(route==='stairs'){const cc=G.inv.binhcc>0,mk=G.mask>0;let dmg=(cc?15:45)+(mk?0:25);
    if(G.hp-dmg<=0)return die(cc?'Ngạt khói giữa cầu thang tầng 7.':'Chết cháy ở cầu thang tầng 7. Không có gì để dập lửa.');
    G.hp-=dmg;why=cc?'Xịt bình cứu hỏa mở đường, lao qua đám cháy tầng 7.':'Lao qua đám cháy tầng 7, bỏng rát cả người.'}
  else why='Đu dây phơi đồ từ ban công bà Tư sang lô C.';
  const parts=[];
  if(G.na)parts.push(route==='balcony'?'Bạn buộc Na vào lưng, đu qua trước. Con bé không khóc tiếng nào.':'Bạn bế Na chạy qua khói. Con bé úp mặt vào vai bạn.');
  if(G.ev.tuHelped)parts.push('Bà Tư ở lại. Bà nói bà già rồi, để dành sức cho người trẻ.');
  if(HL().bitten)parts.push('Vết cắn trên tay đã lan tới vai. Bạn biết mình không còn nhiều thời gian — nhưng ít ra đã ra khỏi Lô B.');
  const minh=G.z.find(z=>z.name==='Minh');if(minh&&minh.dead)parts.push('Bạn nghĩ tới Minh, nằm dưới tấm chăn ở phòng 9.06.');
  const r=zl().rep;parts.push(r>=20?'Nhóm Zalo nhắn theo: "9.04 ơi, đi bình an."':r<=-10?'Nhóm Zalo không ai hỏi bạn đi đâu.':'');
  const title=HL().bitten?'THOÁT RA — NHƯNG MANG THEO VẾT CẮN':G.na?'THOÁT RA CÙNG BÉ NA':route==='balcony'?'THOÁT QUA LÔ C':'THOÁT QUA ĐÁM CHÁY';
  G.endRoute=route;
  try{localStorage.removeItem('lob_v2')}catch(e){}snapShot();G.over=true;closeMenu();
  scr(`<h2>${title}</h2><p>${why}</p>${parts.filter(Boolean).map(t=>`<p>${t}</p>`).join('')}<p class="dim">Ngày ${G.day} · Ván #${G.seed} · Hạ ${kills()} con · uy tín Zalo ${r>0?'+':''}${r}.<br>Có ${route==='stairs'?'một lối khác qua ban công bà Tư':'một lối khác qua cầu thang tầng 7'}. Có người bạn chưa cứu. Chơi lại để thấy kết khác.</p>`,'Chơi ván mới',()=>newGame());
  attachCard('win',(G.na?'Thoát cùng bé Na. ':'')+why)}

// cửa tầng 8: mở thì tối om, bị đập thì rung
ENT.f8hall={base(){const t=performance.now();
  const shake=id=>G.doorHit===id&&G.shake>0?Math.sin(t/25)*3*G.shake:0;
  if(G.doors.d805&&G.doors.d805.open)poly([[322,200],[352,206],[352,560],[322,566]],'rgba(6,5,4,.92)');
  if(G.doors.d809&&G.doors.d809.open)poly([[660,190],[698,182],[698,596],[660,590]],'rgba(6,5,4,.92)');
  if(G.doors.d801){const s=shake('d801');if(G.doors.d801.open)poly([[760,110],[880,95],[880,840],[760,800]],'rgba(6,5,4,.9)');else if(s)poly([[760+s,110],[880+s,95],[880+s,840],[760+s,800]],'rgba(255,255,255,.08)')}
  if(G.ev.cc)poly([[48,214],[124,214],[124,350],[48,350]],'rgba(10,10,10,.75)');
  // khói đen cuộn lên từ cầu thang tầng 7
  const tt=t/1000;for(let i=0;i<6;i++){const ph=(tt*.12+i/6)%1;const[x,y]=toScr(507+Math.sin(tt+i)*30,480-ph*260);g.fillStyle=`rgba(30,28,26,${(1-ph)*.45})`;g.beginPath();g.arc(x,y,(30+ph*70)*S,0,7);g.fill()}}};
ENT.r805={};ENT.r809={};ENT.r801={glow(){const t=performance.now()/1000;const[cx,cy]=toScr(475,700);for(let i=0;i<5;i++){const ph=(t*.3+i/5)%1;g.fillStyle=`rgba(240,240,235,${(1-ph)*.25})`;g.beginPath();g.arc(cx+Math.sin(t+i)*14*S,cy-ph*160*S,(10+ph*22)*S,0,7);g.fill()}}};
