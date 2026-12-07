'use strict';
/* ================= GỢI Ý TRONG LÚC CHƠI =================
   Không bắt đọc hướng dẫn: mũi tên nhảy trên đúng món đồ cần bấm, mỗi gợi ý chỉ hiện một lần. */
const TIPS=[
 {id:'ward',sc:'room',obj:'ward',t:'Lục tủ trước — có ván, mì, băng keo',w:()=>G.min>8*60+2,done:()=>(G.looted['room:ward']||0)>0},
 {id:'phone',sc:'room',obj:'phone',t:'Dưới gầm tủ có carton — bó tay chống cắn',w:()=>(G.looted['room:ward']||0)>0,done:()=>(G.looted['room:phone']||0)>0},
 {id:'door',sc:'room',obj:'door',t:'Sẵn sàng thì ra hành lang. Ngoài đó có đồ — và có thứ khác.',w:()=>(G.looted['room:ward']||0)>=2||G.min>10*60,done:()=>G.ev.inHall},
 {id:'sneak',sc:'hall',z:1,t:'Bấm 🤫 rón rén — hoặc 🍾 ném chai cho nó quay đi',w:()=>zIn('hall').length>0,done:()=>G.sneak||(G.stats.thrown||0)>0},
 {id:'d902',sc:'hall',obj:'d902',t:'Nhà chú Sáu không khóa',w:()=>G.ev.inHall&&!G.ev.in902,done:()=>G.ev.in902},
 {id:'drink',sc:'room',obj:'stove',t:'Khát rồi — uống nước',w:()=>G.thirst>55,done:()=>G.thirst<30},
 {id:'seal',sc:'room',obj:'door',t:'Khói vào! Dán kín khe cửa (băng keo + khăn)',w:()=>smokeBase()>0,done:()=>G.sealed},
 {id:'craft',btn:'bag',t:'Đủ đồ chế rồi — mở 🛠️',w:()=>RECIPES.some(r=>hasAll(r.need)&&(!r.ok||r.ok())),done:()=>(G.stats.crafted||0)>0},
 {id:'zalo',btn:'zBtn',t:'Hàng xóm nhắn tin',w:()=>Object.keys(zl().ask).length>0,done:()=>zOpen},
 {id:'fire',btn:'bag',t:'Lửa đang lan! Gom nước, giữ bình cứu hỏa',w:()=>(G.fireN||0)>0,done:()=>(G.inv.binhcc||0)>0},
];
let tipNow=null;
function tipsTick(){if(!G||G.over)return;G.tips=G.tips||{};
  if(tipNow){const T=tipNow.T;if(T.done()||performance.now()-tipNow.at>25000){G.tips[T.id]=1;tipNow=null}return}
  for(const T of TIPS){if(G.tips[T.id])continue;if(T.done()){G.tips[T.id]=1;continue}if(T.sc&&T.sc!==G.sc)continue;if(T.w()){tipNow={T,at:performance.now()};break}}}
function tipFire(){if(G.tips)delete G.tips.fire}
function drawTips(){if(!tipNow||G.busy)return;const T=tipNow.T,t=performance.now()/1000,bob=Math.sin(t*5)*6;let x,y;
  document.querySelectorAll('#btns button').forEach(b=>b.classList.toggle('tip',!!T.btn&&b.id===T.btn));
  if(T.btn){const el=$(T.btn).getBoundingClientRect(),top=$('btns').getBoundingClientRect().top;x=el.left+el.width/2;y=top-8}
  else if(T.z){const z=zIn(G.sc).sort((a,b)=>Math.hypot(a.x-G.p.x,a.y-G.p.y)-Math.hypot(b.x-G.p.x,b.y-G.p.y))[0];if(!z)return;[x,y]=toScr(z.x,z.y-55*kAt(G.sc,z.y))}
  else{const o=SC[G.sc].obj.find(o=>o.id===T.obj);if(!o)return;[x,y]=toScr((o.r[0]+o.r[2])/2,o.r[1]);y=Math.max(y,110)}
  g.save();g.fillStyle='#ffd36b';g.beginPath();g.moveTo(x,y+bob);g.lineTo(x-11,y-16+bob);g.lineTo(x+11,y-16+bob);g.closePath();g.fill();
  g.font='800 14px "Be Vietnam Pro",system-ui';const w=Math.min(W-20,g.measureText(T.t).width+22),bx=cl(x-w/2,10,W-w-10),by=y-52+bob;
  g.fillStyle='rgba(20,16,6,.92)';g.strokeStyle='#ffd36b';g.lineWidth=2;g.beginPath();g.roundRect?g.roundRect(bx,by,w,30,10):g.rect(bx,by,w,30);g.fill();g.stroke();
  g.fillStyle='#ffe7a8';g.fillText(T.t,bx+11,by+20,w-22);g.restore()}
