'use strict';
/* ================= KHÓI ================= */
function smokeBase(){return cl((G.min-fireAt())/60*2.6,0,260)}
function smokeEff(sc=G.sc){const b=smokeBase(),fs=fireSmoke(sc);if(b<=0)return fs;let f=1;
  if(sc==='room')f=(G.sealed?.28:.62)-(G.winOpen?.14:0);
  else if(sc==='f8hall')f=1.3;else if(sc!=='hall'){const k=Object.keys(DPAIR).find(k=>DPAIR[k][1]===sc),d=k&&G.doors[k];f=d&&d.open?.85:.45}
  return cl(Math.max(b*f,fs),0,100)}

/* ================= HÀNH ĐỘNG ================= */
const hh=()=>Math.floor(G.min/60)%24,isNight=()=>hh()>=19||hh()<5;
const zIn=sc=>G.z.filter(z=>!z.dead&&z.sc===sc&&z.st!=='pending'&&!(z.name==='Minh'&&G.day<minhDay()));
const bangers=(door,side)=>G.z.filter(z=>!z.dead&&z.st==='bang'&&z.door===door&&(!side||z.sc===side));
function noise(v){G.noiseNow=Math.max(G.noiseNow,v);if(G.sc==='room')G.attn+=v*.12;
  const fh=FLOOR[G.sc];if(G.sc!==fh&&G.sc!=='room'&&v>=35)for(const z of zIn(fh))if(z.st!=='bang'&&Math.random()<.55)sendZ(z,G.sc,R(4,8));}
function sendZ(z,dest,delay){z.from=z.sc;z.st='pending';z.dest=dest;z.arrive=delay}
function setGoal(){
  if(fireAt_('room')>0)G.goal='Căn 9.04 đang cháy. Dập lửa hoặc tìm chỗ khác mà sống.';else if(G.fireN)G.goal=`Lửa đã lan ${G.fireN} lần. Gom nước, giữ bình cứu hỏa — sống được bao lâu thì sống.`;
  else if(G.ev.cut)G.goal='Cầu thang mở. Tầng 8 có đồ, có người — và lửa đang lên từ tầng 7.';
  else if(G.kim)G.goal='Cắt xích cửa cầu thang bộ cuối hành lang.';
  else if(G.ev.sawChain)G.goal='Cầu thang bị xích. Tìm kìm cộng lực — chú Sáu 9.02 sửa xe.';
  else if(smokeBase()>0)G.goal='Khói đang lên. Dán kín khe cửa để cầm cự — rồi tìm đường xuống cầu thang bộ.';
  else G.goal='Sống sót. Cửa sắt mở được bất cứ lúc nào — nhưng ngoài hành lang có thứ đang đi lại.'}
function acts(o){
  const A=[],sc=G.sc,L=lootAct(o);
  if(o.id==='bag')return bagActs();
  A.push(...refActs(),...fireActs());if(o.id==='win'&&G.sc!=='room')A.push(...baseActs());
  if(G.sc==='r805'&&o.id==='hanh'&&gone('hanh'))return[...A,{t:mate('hanh')?'Cô Hạnh đang ở chỗ bạn':'Chỉ còn chiếc ghế mây cháy xém',s:'',ok:false,go:()=>{}}];
  if(G.sc==='r801'&&o.id==='wc'&&gone('tu'))return[...A,{t:mate('tu')?'Bà Tư đang ở chỗ bạn':'Cửa nhà tắm mở toang. Không còn ai.',s:'',ok:false,go:()=>{}}];
  if(sc==='room')switch(o.id){
  case 'bed':
    A.push({t:'Ngủ',s:'Ngủ tới khi hết mệt · thời gian trôi nhanh',ok:G.tired>25,go:()=>{const h=Math.max(2,Math.round(G.tired/11));busy(`Ngủ ${h} tiếng…`,h*60,()=>{G.tired=Math.max(0,G.tired-h*11);G.stress-=8;say('',`Bạn ngủ được ${h} tiếng.${G.heat>60?' Nóng, mồ hôi ướt gối.':''}`)},{sleep:true})}});
    A.push({t:'Nằm nghỉ 1 tiếng',s:'−mệt, −căng thẳng',ok:true,go:()=>busy('Nằm nghỉ…',60,()=>{G.tired-=6;G.stress-=5},{sleep:true})});break;
  case 'ward':
    if(L)A.push(L);
    A.push({t:'Tháo cửa tủ làm ván',s:'+2 ván · ỒN',ok:!G.ev.wardDoor,go:()=>busy('Cạy bản lề…',45,()=>{G.ev.wardDoor=1;G.ent.ward.open=true;G.boards+=2;noise(45);SFX.bang();say('','Cạy được 2 cánh cửa tủ. Tiếng ván gãy vang ra hành lang.')},{kind:'ward'})});break;
  case 'win':
    A.push({t:G.curtain?'Vén rèm':'Kéo rèm',s:G.curtain?'Sáng hơn · lộ ánh sáng ban đêm':'Tối lại',ok:true,go:()=>busy('Kéo rèm…',2,()=>{G.curtain=!G.curtain},{kind:'reach'})});
    A.push({t:G.winOpen?'Đóng kính cửa sổ':'Mở kính cửa sổ',s:G.winOpen?'Kín hơn · nóng lên':`Gió lùa · mát hơn${G.rain?' · mưa tạt vào rất mát':''} · thông bớt khói`,ok:true,go:()=>busy('Đẩy kính…',3,()=>{G.winOpen=!G.winOpen;noise(6);if(G.winOpen){G.heat=Math.max(0,G.heat-5);say('',G.rain?'Hơi mưa tạt vào, mát lạnh.':isNight()?'Gió đêm lùa vào. Dễ thở hơn.':'Gió nóng hầm hập, nhưng còn hơn không.')}},{kind:'reach'})});
    A.push(...basketActs());A.push(...baseActs());
    A.push({t:'Nhìn ra ngoài',s:'Xem tình hình',ok:true,go:()=>busy('Nhìn qua song sắt…',10,()=>{G.stress+=4;say('',smokeBase()>0?'Khói đen cuồn cuộn từ mấy ô cửa sổ tầng 7. Không có xe cứu hỏa.':pick(isNight()?['Sài Gòn tối om. Xa xa có đám cháy hướng Chợ Lớn.','Dưới hẻm, mấy cái bóng đứng im giữa đường.']:['Đường Trần Hưng Đạo vắng tanh. Một con chó chạy ngang.','Khói đen bốc lên từ hướng chợ An Đông.']))},{kind:'look'})});
    A.push({t:'Hứng nước mưa',s:G.rain?`Thò thau qua song sắt · ${G.loc?'+5L nước sạch (có bình lọc)':'+3L nước mưa chưa lọc'}`:'Chỉ khi trời mưa',ok:G.rain,go:()=>{G.ent.tub.on=true;busy('Hứng nước…',40,()=>{G.ent.tub.lv=0;if(G.loc){G.water+=5;say('','Nước mưa chảy qua bình lọc. +5 lít nước sạch.')}else{G.inv.nuocban+=3;say('','+3 lít nước mưa — chưa lọc. Uống thẳng dễ đau bụng. Đun sôi hoặc chế bình lọc.')}},{kind:'tub'})}});
    if(L)A.push(lootAct(o,'Gỡ giá phơi đồ',10,6));
    A.push({t:'Đóng ván cửa sổ',s:`Cần 2 ván (có ${G.boards}) · che sáng · ỒN`,ok:G.boards>=2&&G.win<2,go:()=>busy('Đóng ván cửa sổ…',40,()=>{G.boards-=2;G.win++;noise(55);SFX.bang()},{kind:'winBoard'})});break;
  case 'door':{
    const nb=bangers('d904','hall').length;
    A.push({t:'Mở cửa ra hành lang',s:(nb?`⚠️ ${nb} con đang đứng ngay ngoài cửa!`:'Ra ngoài')+(G.sealed?' · phải xé băng keo':'')+(G.chairDoor?' · phải kéo ghế ra':''),ok:true,go:()=>{if(G.chairDoor){G.chairDoor=false;G.ent.chair.at=0;G.door=Math.max(0,G.door-15)}if(G.sealed){G.sealed=false;SFX.tape()}goScene('hall')}});
    A.push({t:'Áp tai nghe ngóng',s:'Ngoài hành lang có gì',ok:true,go:()=>busy('Nghe ngóng…',5,()=>{const n=zIn('hall').length;say('',nb>=3?'Nhiều tiếng thở khò khè. Ít nhất 3 con ngay ngoài cửa.':nb>0?`Có tiếng dép lê… ${nb} con đứng sát cửa.`:n?`Tiếng dép lê xa xa. Khoảng ${n} con ngoài hành lang.`:'Hành lang im lặng.')},{kind:'listen'})});
    A.push(G.chairDoor?{t:'Kéo ghế về chỗ cũ',s:'Mở lối · −15 cửa',ok:true,go:()=>{SFX.drag();busy('Kéo ghế…',6,()=>{G.chairDoor=false;G.ent.chair.at=0;G.door=Math.max(0,G.door-15)},{kind:'chairBack'})}}:{t:'Kê ghế chặn cửa',s:'+15 cửa',ok:true,go:()=>{SFX.drag();busy('Kéo ghế ra chặn cửa…',6,()=>{G.chairDoor=true;G.ent.chair.at=1;G.door+=15;noise(12)},{kind:'chairMove'})}});
    A.push({t:'Đóng ván gia cố cửa',s:`Cần 2 ván (có ${G.boards}) · +25 cửa · RẤT ỒN`,ok:G.boards>=2&&G.door<100,go:()=>busy('Đóng ván vào cửa…',40,()=>{G.boards-=2;G.ent.door.boards=Math.min(4,G.ent.door.boards+1);G.door=Math.min(100,G.door+25);noise(60);SFX.bang()},{kind:'doorBoard'})});
    if(G.inv.chot>0)A.push({t:'Lắp chốt cửa inox',s:'+40 cửa · ỒN',ok:true,go:()=>busy('Bắt vít chốt inox…',20,()=>{G.inv.chot--;G.door+=40;G.doorChot=(G.doorChot||0)+1;noise(30);SFX.bang()},{kind:'hammer'})});
    if(!G.sealed)A.push({t:'Dán kín khe cửa chống khói',s:`Băng keo ${G.inv.bangkeo} · khăn ${G.inv.khan} · 1L nước làm ướt khăn`,ok:G.inv.bangkeo>=1&&G.inv.khan>=1&&G.water>=1,go:()=>{SFX.tape();busy('Dán băng keo, nhét khăn ướt…',20,()=>{G.inv.bangkeo--;G.water--;G.sealed=true;say('','Khe cửa dán kín. Khói vào chậm hẳn. (Mở cửa là phải xé ra.)')},{kind:'seal'})}});
    if(G.ev.minhKnock&&!G.ev.minhDone)A.push({t:'Luồn 2 lít nước cho Minh',s:'Qua khe cửa · −2L',ok:G.water>=2,go:()=>busy('Rót nước vào túi…',10,()=>{G.water-=2;G.ev.minhDone=1;G.ev.minhGood=1;G.stress-=10;G.ent.bubble={t:'Em cảm ơn anh… em sẽ không nói ai.',life:6,feet:true}},{kind:'search'})});
    break;}
  case 'chair':
    A.push({t:'Ngồi nghỉ',s:'−căng thẳng',ok:!G.chairDoor,go:()=>busy('Ngồi im…',30,()=>{G.stress-=6},{kind:'sit'})});break;
  case 'stove': case 'food':
    if(o.id==='food'&&L)A.push(L);
    A.push({t:'Uống nước',s:`Còn ${G.water}L · −khát`,ok:G.water>=1&&G.thirst>10,go:()=>busy('Uống…',5,()=>{G.water--;G.thirst=Math.max(0,G.thirst-45);G.heat=Math.max(0,G.heat-8);SFX.drink();fx('−nóng',G.p.x,G.p.y-190,'#9fd3ff')},{kind:'drink'})});
    A.push({t:'Lau mình bằng khăn ướt',s:`Khăn ${G.inv.khan} + 1L · −nóng nhiều`,ok:G.inv.khan>=1&&G.water>=1&&G.heat>30,go:()=>busy('Vắt khăn, lau mặt, lau cổ…',10,()=>{G.water--;G.heat=Math.max(0,G.heat-28);G.stress-=5;say('','Mát rượi. Được một lúc.');fx('−nóng',G.p.x,G.p.y-190,'#9fd3ff')},{kind:'reach'})});
    A.push({t:'Ăn mì gói sống',s:`Còn ${G.food} phần · không mùi`,ok:G.food>=1&&G.hunger>15,go:()=>busy('Nhai mì…',15,()=>{G.food--;G.hunger=Math.max(0,G.hunger-35);G.thirst+=10;G.stress+=3},{kind:'eat'})});
    A.push({t:'Nấu cơm, kho cá nước mắm',s:`Gas ${G.gas} + 1L · no hẳn · MÙI & ÁNH LỬA`,ok:G.food>=1&&G.gas>=1&&G.water>=1,go:()=>busy('Bếp gas xì xèo…',40,()=>{G.ent.stove.steam=1;G.food--;G.gas--;G.water--;G.hunger=0;G.stress-=20;G.smell+=60;G.lightNow=Math.max(G.lightNow,40);SFX.cook();say('','Cơm nóng, cá kho nước mắm. Ngon muốn khóc. Mùi bay ra tận hành lang.')},{kind:'cook'})});
    if(G.inv.nuocban>0)A.push({t:'Đun sôi nước mưa',s:`${G.inv.nuocban}L nước bẩn → nước sạch · 1 gas · ÁNH LỬA`,ok:G.gas>=1,go:()=>busy('Đun nước…',30,()=>{G.gas--;G.water+=G.inv.nuocban;G.inv.nuocban=0;G.lightNow=Math.max(G.lightNow,30);say('','Nước sôi sùng sục. Để nguội là uống được.')},{kind:'cook'})});
    A.push({t:G.fan?'Tắt quạt':'Bật quạt (pin)',s:G.fan?'':`Pin ${G.bat}% · −nóng · vo ve nhỏ`,ok:G.fan||G.bat>0,go:()=>busy('…',1,()=>{G.fan=!G.fan},{kind:'reach'})});break;
  case 'phone':
    if(L)A.push(L);
    A.push({t:'Mở Zalo',s:'Nhóm cư dân & tin nhắn riêng · 1% pin',ok:G.bat>0,go:()=>openZalo()});
    if(0)A.push({t:'Lướt nhóm Zalo',s:`−5% pin (còn ${G.bat}%) · màn hình sáng`,ok:G.bat>=5,go:()=>busy('Lướt Zalo…',15,()=>{G.ent.phone.glow=1;G.bat-=5;G.lightNow=Math.max(G.lightNow,15);G.stress+=3;const m=pick(smokeBase()>0?ZALO_FIRE:ZALO);SFX.zalo();say('z','💬 Cư dân Lô B · '+m[0],m[1],6000)},{kind:'phone'})});
    A.push({t:'Xem lại ảnh gia đình',s:'−căng thẳng · −2% pin',ok:G.bat>=2,go:()=>busy('Lướt ảnh cũ…',20,()=>{G.bat-=2;G.stress-=12;say('','Ảnh Tết năm ngoái ở quê. Mọi người cười rất tươi.')},{kind:'phone'})});break;
  }
  if(sc==='hall')switch(o.id){
    case 'd904': A.push({t:'Vào nhà, khóa cửa',s:'Về phòng 9.04',ok:true,go:()=>goScene('room')});break;
    case 'd902': case 'd906':{
      const d=G.doors[o.id],to=o.id==='d902'?'r902':'r906',inside=bangers(o.id,to).length;
      if(o.id==='d906'&&d.locked&&gone('minh')){d.locked=false;d.open=true}
      if(o.id==='d906'&&d.locked&&G.day<minhDay()){
        if(!G.ev.minhGood){const n=G.ev.minhDone?3:2;A.push({t:`Luồn ${n} lít nước qua khe cửa cho Minh`,s:(G.ev.minhDone?'Lần trước bạn làm ngơ — phải nhiều hơn':'Minh đang khát')+` · −${n}L`,ok:G.water>=n,go:()=>busy('Rót nước vào túi…',5,()=>{G.water-=n;G.ev.minhKnock=1;G.ev.minhDone=1;G.ev.minhGood=1;rep(8);say('',n>2?'Im một lúc lâu. Rồi tiếng chốt cửa lách cách: "…Thôi được rồi. Anh vô đi."':'"Em cảm ơn anh. Có gì anh cứ gõ cửa em, em mở."')},{kind:'search'})})}
        if(G.ev.minhGood)A.push({t:'Gọi Minh mở cửa',s:'Trốn vào phòng Minh · cửa đóng lại sau lưng',ok:true,go:()=>{SFX.knock();goScene('r906',true)}});
      }
      if(d.locked){
        A.push({t:'Gõ cửa',s:'Có ai ở trong? · ỒN',ok:true,go:()=>busy('Cốc cốc cốc…',3,()=>{SFX.knock();noise(25);
          say('',o.id==='d906'?(G.day<minhDay()?(G.ev.minhGood?'"Anh hả? Đợi em chút."':(G.ev.minhDone?'"Đi đi! Em không mở đâu! Hôm qua anh có mở cho em đâu." (Cho thêm nước thì may ra.)':'"Ai đó? Em… em hết nước rồi. Anh có nước không?" (Luồn nước qua khe cửa thì Minh mới tin bạn.)')):'Bên trong có tiếng gì đó va vào cửa. Không ai trả lời.'):'Không ai trả lời. Trong nhà im phăng phắc.')},{kind:'push'})});
        {const live=o.id==='d906'&&G.day<minhDay()&&!gone('minh');A.push({t:'Cạy khóa',s:live?'20 phút · ỒN · Minh ở trong sẽ không tha cho bạn':'20 phút · ỒN',ok:true,go:()=>busy('Cạy khóa…',20,()=>{d.locked=false;d.open=true;noise(35);SFX.bang();
          if(live){G.ev.minhAngry=1;G.ev.minhDone=1;rep(-20);G.stress+=10;say('bad','','Ổ khóa bung ra. Minh lùi vào góc, tay lăm lăm con dao rọc giấy: "Anh lấy gì thì lấy rồi đi đi!"',7000)}else say('','Ổ khóa bung ra. Cửa hé mở.')},{kind:'pry'})})}
      }else if(d.open){
        A.push({t:o.id==='d902'?'Vào nhà chú Sáu':'Vào phòng Minh',s:'',ok:true,go:()=>goScene(to)});
        if(G.inv.chot>0)A.push({t:'Lắp chốt inox vào cửa này',s:'Cửa chịu đập lâu hơn (+60)',ok:true,go:()=>busy('Bắt vít chốt inox…',20,()=>{G.inv.chot--;d.hp+=60;d.chot=1;noise(30);SFX.bang()},{kind:'hammer'})});
        A.push({t:'Đóng cửa lại',s:'Nhốt thứ gì bên trong · chặn khói',ok:true,go:()=>busy('Kéo cửa…',1,()=>{d.open=false;SFX.door();noise(12);const n=zIn(to).length;if(n)say('',`Bạn đóng sập cửa. ${n} con bị nhốt bên trong.`)},{kind:'push'})});
      }else{
        A.push({t:'Mở cửa',s:inside?`⚠️ Có thứ đang đập cửa từ bên trong (${inside})`:'',ok:true,go:()=>busy('Mở cửa…',1,()=>{d.open=true;SFX.door();releaseBangers(o.id)},{kind:'push'})});
        A.push({t:'Áp tai nghe',s:'',ok:true,go:()=>busy('Nghe…',3,()=>{const n=zIn(to).length+inside;say('',n?`Bên trong có tiếng khò khè. Khoảng ${n} con.`:'Im lặng.')},{kind:'listen'})});
      }break;}
    case 'stair':
      if(!G.ev.cut){A.push({t:'Xem cửa cầu thang',s:'',ok:true,go:()=>busy('Nhìn qua khe…',3,()=>{G.ev.sawChain=1;setGoal();say('','Cửa cầu thang bộ bị quấn xích, khóa móc to bằng nắm tay. Ai đó muốn chặn thứ gì ở dưới.')},{kind:'look'})});
        A.push({t:'Cắt xích',s:G.kim?'Kìm cộng lực · 15 phút · ỒN':'Cần kìm cộng lực',ok:G.kim,go:()=>busy('Cắt xích…',15,()=>{G.ev.cut=1;noise(40);SFX.chain();setGoal();say('','Xích rơi xuống sàn kêu loảng xoảng.')},{kind:'pry'})});}
      else A.push({t:'Xuống tầng 8',s:'Khói đen cuộn lên từ bên dưới',ok:true,go:()=>goScene('f8hall')});break;
    case 'fridge': A.push(lootAct(o,'Mở',8,8));break;
    case 'bike': A.push(lootAct(o,'Lục',6,4));break;
    case 'plants': A.push(lootAct(o,'Bốc cát',4,3));break;
  }
  if(sc==='r902'||sc==='r906'){
    const did=sc==='r902'?'d902':'d906';
    if(o.id==='exit'){A.push({t:'Ra hành lang',s:'Để cửa mở',ok:true,go:()=>goScene('hall')});
      A.push({t:'Ra và đóng sập cửa',s:'Thứ gì đuổi theo sẽ bị nhốt lại trong này',ok:true,go:()=>goScene('hall',true)})}
    else if(L)A.push(L);
    if(sc==='r902'&&o.id==='altar')A.push({t:'Thắp nhang',s:'−căng thẳng',ok:true,go:()=>busy('Thắp nhang…',5,()=>{G.stress-=12;say('','Khói nhang. Bạn xin phép ông bà chú Sáu lấy đồ.')},{kind:'look'})});
    if(sc==='r902'&&o.id==='sofa')A.push({t:'Ngồi nghỉ',s:'−mệt nhẹ',ok:true,go:()=>busy('Ngồi…',20,()=>{G.tired-=3;G.stress-=4},{kind:'sit'})});
  }
  if(['f8hall','r805','r809','r801'].includes(sc))A.push(...acts8(o,L));
  return A.filter(Boolean);
}
function bagActs(){const A=[...refActs(),...fireActs()];
  const nr=RECIPES.filter(r=>hasAll(r.need)&&(!r.ok||r.ok())).length;
  A.push({t:'🛠️ Chế đồ',s:`${RECIPES.length} công thức · ${nr} món làm được ngay`,ok:true,go:()=>{closeMenu();openCraft()}});
  if(G.wpns.length>1)A.push({t:'Đổi vũ khí',s:G.wpns.map(w=>WPN[w].ic+' '+WPN[w].n+(w===G.wpn?' ✓':'')).join(' · '),ok:true,go:()=>{const i=G.wpns.indexOf(G.wpn);G.wpn=G.wpns[(i+1)%G.wpns.length];SFX.ok();say('','Cầm '+WPN[G.wpn].n+'.',2000)}});
  if(G.inv.baylon>0)A.push({t:'Đặt bẫy lon ở đây',s:'Giăng ngang lối đi · zombie vướng sẽ khựng lại',ok:G.sc!=='room',go:()=>busy('Giăng dây, treo lon…',8,()=>{G.inv.baylon--;G.traps.push({type:'lon',sc:G.sc,x:G.p.x,y:G.p.y+6})},{kind:'search'})});
  if(G.inv.bom>0)A.push({t:'Đặt bom chuông ở đây',s:'10 giây sau đổ chuông · kéo zombie về chỗ này',ok:true,go:()=>busy('Hẹn giờ báo thức…',2,()=>{G.inv.bom--;G.traps.push({type:'bom',sc:G.sc,x:G.p.x,y:G.p.y+6,t:10});say('','Đếm ngược 10 giây. Chạy đi.',2500)},{kind:'reach'})});
  A.push(...healthActs());
  A.push({t:'Sạc điện thoại',s:`Sạc dự phòng ${G.inv.sac} · +30% pin`,ok:G.inv.sac>=1&&G.bat<90,go:()=>busy('Cắm sạc…',30,()=>{G.inv.sac--;G.bat=Math.min(100,G.bat+30)},{kind:'phone'})});
  A.push({t:'Uống nước mang theo',s:`Còn ${G.water}L`,ok:G.water>=1&&G.thirst>10,go:()=>busy('Uống…',5,()=>{G.water--;G.thirst=Math.max(0,G.thirst-45);G.heat=Math.max(0,G.heat-8);SFX.drink()},{kind:'drink'})});
  A.push({t:'Ăn đồ khô',s:`Còn ${G.food} phần`,ok:G.food>=1&&G.hunger>15,go:()=>busy('Ăn…',15,()=>{G.food--;G.hunger=Math.max(0,G.hunger-35);G.thirst+=8},{kind:'eat'})});
  A.push({t:'Bịt mũi bằng khăn ướt',s:`Đỡ ngộp khói 2 tiếng · khăn ${G.inv.khan} + 1L`,ok:G.inv.khan>=1&&G.water>=1&&smokeBase()>0&&(G.mask||0)<120,go:()=>busy('Thấm nước khăn…',3,()=>{G.water--;G.mask=120;say('','Khăn ướt bịt mũi. Thở được hơn.')},{kind:'reach'})});
  return A}


/* ================= ĐÁNH · NÉM ================= */
function animOf(kind){return{basket:'reach',craft:'search',wardS:'search',ward:'hammer',winBoard:'hammer',doorBoard:'hammer',chairMove:'push',chairBack:'push',seal:'search',tape:'search',tub:'reach'}[kind]||kind||'reach'}
function busy(label,mins,done,opt={}){G.busy={label,left:mins,total:mins,done,sleep:opt.sleep,kind:opt.kind};G.p.anim=opt.sleep?'sleep':animOf(opt.kind);G.p.animT=0;$('busy').textContent=label;$('busy').classList.add('on');closeMenu()}
function interrupt(why){if(!G.busy)return;G.busy=null;G.p.anim=null;$('busy').classList.remove('on');say('bad','',why,3000)}
function releaseBangers(did){const hl=DPAIR[did][0];for(const z of G.z)if(!z.dead&&z.st==='bang'&&z.door===did&&z.sc!==hl){z.sc=hl;[z.x,z.y]=BANGPOS[did+'@'+hl];z.st='chase';z.lost=0}
  if(G.z.some(z=>z.door===did&&z.st==='chase'&&z.sc===hl)){sting();G.flash=.6;say('bad','','Chúng ùa ra!',2500)}}

/* ================= ĐỔI CẢNH ================= */
function goScene(to,slam){
  if(fireBlocks(to)){say('bad','','🔥 Lửa chặn kín cửa. Không vào được.',3000);SFX.hurt();return}
  const from=G.sc;SFX.door();
  for(const z of zIn(from))if(z.st==='chase'&&Math.hypot(z.x-G.p.x,z.y-G.p.y)<420)sendZ(z,to,R(1.5,3.5));
  const did=DOOR[from+'|'+to];
  if(did&&did!=='d904'){G.doors[did].open=!slam&&!(did==='d906'&&G.day<minhDay());if(slam){noise(25);say('','Bạn đóng sập cửa lại sau lưng.')}}
  G.sc=to;G.grace=1.6;const e=ENTRY[from+'>'+to];G.p.x=G.p.tx=e[0];G.p.y=G.p.ty=e[1];G.p.dir=to==='hall'?'down':'up';
  if(to==='room'){say('','Bạn khóa cửa sắt lại.');noise(10)}
  if(to==='f8hall')enterF8();
  if(to==='r906'&&G.day<minhDay()){say('','Minh kéo bạn vào rồi đóng sập cửa: "Anh vô đi, nhanh! Em có nước, anh cứ lấy." Cậu ấy ngồi co ro ở góc, tay quấn khăn.',7000)}
  else if(to==='r906'&&!G.ev.in906){G.ev.in906=1;say('bad','','Phòng Minh. Có ai đó nằm trên tấm nệm giữa phòng. Áo thun Bách Khoa.',6000)}
  if(to==='r902'&&!G.ev.in902){G.ev.in902=1;say('','Nhà chú Sáu sạch sẽ, tủ thờ còn nguyên. Chú đi đâu không ai biết.')}
  if(to==='hall'&&!G.ev.inHall){G.ev.inHall=1;say('','Hành lang tầng 9. Mẹo: ném 🍾 về cuối hành lang, rồi bật 🤫 rón rén lẻn sang 9.02 — nhà chú Sáu không khóa cửa.',9000)}
  closeMenu();frame();pendingObj=null;save();
}

/* ================= ĐÁNH · NÉM ================= */
function attack(){if(!G||G.over||G.busy||G.atkCd>0)return;ac();const p=G.p,w=WPN[G.wpn];G.atkCd=.62;p.anim='atk';p.animT=0;SFX.swing();noise(G.sneak?9:16);G.tired+=.4;
  const zs=zIn(G.sc);let tgt=null,bd=1e9;for(const z of zs){const d=Math.hypot(z.x-p.x,(z.y-p.y)*1.4);if(d<bd){bd=d;tgt=z}}
  if(tgt&&bd<w.reach*2.2)faceTo(tgt.x-p.x,tgt.y-p.y);
  setTimeout(()=>{if(!G||G.over)return;const f=DV[p.dir];let hit=false;
    for(const z of zIn(G.sc)){const dx=z.x-p.x,dy=(z.y-p.y)*1.4,d=Math.hypot(dx,dy);if(d<w.reach&&(dx*f[0]+dy*f[1])>-10){hit=true;
      const sneakHit=z.st!=='chase'&&z.st!=='bang';const dmg=Math.round(w.dmg*R(.8,1.25)*(sneakHit?3:1));z.hp-=dmg;z.hurtT=.35;
      if(z.st==='dormant'||z.st==='wander'||z.st==='investigate'||z.st==='idle')z.st='chase';
      const n=d||1;const[nx,ny]=SC[G.sc].walk.clamp(z.x+dx/n*34,z.y+dy/n*24);z.x=nx;z.y=ny;fx((sneakHit?'ĐÁNH LÉN ':'')+'-'+dmg,z.x,z.y-170,sneakHit?'#ffd36b':'#ff6a55');
      if(z.hp<=0){z.dead=true;z.deadT=0;if(ZTYPES[z.type].burst)burst(z);say('',z.name==='Minh'?'Minh nằm xuống lần cuối. Bạn kéo tấm chăn đắp lên người cậu ấy.':'Nó đổ xuống, không dậy nữa.',4000);if(z.name==='Minh')G.stress+=15}}}
    if(hit){SFX.hit();G.shake=.25}},200)}
let aiming=false;
function toggleAim(){if(!G||G.over||G.busy)return;if(G.inv.chai<1){say('','Không còn chai nào để ném. Lục tủ lạnh, tủ chén…',2500);return}aiming=!aiming;$('thr').classList.toggle('on',aiming);if(aiming)say('','Bấm vào chỗ muốn ném chai — tiếng vỡ sẽ dụ zombie tới đó.',3000)}
function throwAt(ix,iy){G.stats.thrown=(G.stats.thrown||0)+1;aiming=false;$('thr').classList.remove('on');const[tx,ty]=SC[G.sc].walk.clamp(ix,iy);G.inv.chai--;faceTo(tx-G.p.x,ty-G.p.y);G.p.anim='throw';G.p.animT=0;SFX.whoosh();
  G.proj={x0:G.p.x,y0:G.p.y-40,x1:tx,y1:ty,t:0}}
function landProj(){const pr=G.proj;G.proj=null;SFX.glass((pr.x1-G.p.x)/350);fx('CHOANG!',pr.x1,pr.y1-60,'#cfe3ff');G.ring={x:pr.x1,y:pr.y1,t:0};
  for(const z of zIn(G.sc)){if(z.st==='dormant'&&Math.hypot(z.x-pr.x1,z.y-pr.y1)>250)continue;if(z.st!=='chase'&&z.st!=='bang'&&Math.hypot(z.x-pr.x1,(z.y-pr.y1)*1.3)<620){z.st='investigate';z.tx=pr.x1+R(-30,30);z.ty=pr.y1+R(-20,20);z.inv=R(6,10);SFX.groan((z.x-G.p.x)/350)}}}

