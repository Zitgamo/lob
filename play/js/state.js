'use strict';
/* ================= TRẠNG THÁI ================= */
let G=null;
const WPN={broom:{n:'Cán chổi',ic:'🧹',dmg:20,reach:85},hammer:{n:'Búa đóng đinh',ic:'🔨',dmg:42,reach:80},spear:{n:'Giáo cán chổi',ic:'🔱',dmg:34,reach:130}};
function Z(sc,x,y,o={}){const T=ZTYPES[o.type||'walker'];const hp=o.hp||T.hp;return{sc,x,y,tx:x,ty:y,hp,max:hp,type:o.type||'walker',st:o.st||'wander',dir:o.dir||'down',wt:0,t:R(1,4),atkT:0,hurtT:0,dead:false,name:o.name||'',spd:o.spd||T.spd,lost:0}}
const FIRE=2*1440+14*60; // mặc định: ngày 3, 14:00 (mỗi ván xáo lại)
const fireAt=()=>G.fireAt||FIRE,minhDay=()=>G.minhDay||4;
function rng32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function newGame(seed,daily){
  seed=seed||+(new URLSearchParams(location.search).get('seed'))||Math.floor(Math.random()*9000)+1000;const r=rng32(seed),pk=a=>a[Math.floor(r()*a.length)];
  // mỗi ván: lượng đồ, giờ cháy, ngày Minh biến, số & loại zombie khác nhau
  const water=9+Math.floor(r()*6),food=4+Math.floor(r()*5),gas=2+Math.floor(r()*3);
  const hallZ=[Z('hall',515,698,{dir:'up',st:'idle'})],nz=Math.floor(r()*3);
  for(let i=0;i<nz;i++)hallZ.push(Z('hall',[650,600,690][i],[706,700,712][i],{dir:'up',st:'idle',type:pk(['walker','walker','bloat','shrieker'])}));
  const extra=[];if(r()<.35)extra.push(Z('r902',700,600,{st:'idle',name:'Chú Sáu',dir:'left',hp:70}));
  G={seed,daily:daily||null,sc:'room',min:8*60,day:1,speed:1,over:false,busy:null,fireAt:(2*1440)+(10+Math.floor(r()*10))*60,minhDay:r()<.3?5:4,
     p:{x:560,y:700,tx:560,ty:700,dir:'down',wt:0,anim:null,animT:0,hurt:0,blink:3},
     hunger:20,thirst:20,tired:15,stress:25,heat:30,hp:100,
     water,food,gas,bat:55+Math.floor(r()*30),boards:0,inv:newInv(),stats:{},armor:0,wpn:'broom',wpns:['broom'],traps:[],torch:0,loc:0,kim:false,sneak:false,
     door:60,curtain:false,fan:false,win:0,chairDoor:false,sealed:false,winOpen:false,
     ent:{chair:{at:0},door:{boards:0},win:{curt:0},fan:{ang:0,spd:0},stove:{fire:0,steam:0},ward:{open:false},phone:{glow:0},tub:{on:false,lv:0},bubble:null},
     doors:{d902:{open:false,locked:false,hp:50},d906:{open:false,locked:true,hp:40}},
     z:hallZ.concat(extra,[Z('r906',520,800,{st:'dormant',name:'Minh',hp:70})]),
     attn:5,smell:0,noiseNow:0,lightNow:0,rain:false,rainT:0,nextZalo:40,looted:{},ev:{},fx:[],shake:0,
     goal:'Sống sót. Cửa sắt mở được bất cứ lúc nào — nhưng ngoài hành lang có thứ đang đi lại.'};
  G.inv.chai=2;
  frame();closeScr();
  say('',`Ván #${seed}. Ngày 1, 8 giờ sáng. Cúp điện từ tối qua. Can nước còn ${water} lít. Đừng gây tiếng động.`);
  setTimeout(()=>{SFX.loa();say('l','📢 Loa phường','Alo alo… đề nghị bà con ở yên trong nhà, đóng kín cửa…',6000)},2500);
}


/* ================= THÔNG BÁO ================= */
function say(cls,who,t,ms=4500){if(t===undefined||typeof t==='number'){if(typeof t==='number')ms=t;t=who;who=''}const d=document.createElement('div');d.className='t '+cls;d.innerHTML=(who?`<b>${who}</b>`:'')+t;$('log').prepend(d);while($('log').children.length>3)$('log').lastChild.remove();setTimeout(()=>d.remove(),ms)}
function fx(t,x,y,col='#ffd36b'){G.fx.push({t,x,y,life:1.6,col})}
const ZALO=[['BQL Chung cư','Đề nghị cư dân KHÔNG dùng thang máy. Không tụ tập hành lang.'],['Cư dân 3.12','Ai còn nước cho em xin 1 bình, em chuyển khoản lại 🙏'],['Chị 7.01','Có ai thấy con mèo mướp nhà chị không 😭'],['Ông 2.03','ĐỪNG MỞ CỬA CHO AI HẾT'],['Anh 5.07','Ai nấu nướng gì thơm vậy, muốn chết cả tòa hả'],['Cư dân 4.10','Chợ An Đông cháy rồi, khói đen kịt'],['Anh 6.11','Đổi bình gas mini lấy gạo, ai cần ib'],['Bé Na 8.09','con nhớ ba mẹ quá'],['Cô 6.08','nóng quá trời ơi, không có quạt chắc chết'],['Cư dân 3.12','Tin nhắn đã được thu hồi']];
const ZALO_FIRE=[['Cư dân 7.02','CHÁY TẦNG 7 RỒI!!! Ai còn ở trên thì đi xuống bằng cầu thang bộ'],['BQL Chung cư','Cầu thang bộ tầng 9 bị ai xích lại, ai có kìm cộng lực không'],['Cô 8.05','Khói đen lên tới tầng 8 rồi, dán băng keo khe cửa, khăn ướt bịt mũi'],['Anh 10.03','Tầng 10 đi không được nữa, ngộp quá']];

