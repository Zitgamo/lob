'use strict';
/* ================= ZALO: NHÓM CƯ DÂN LÔ B =================
   Hàng xóm nhắn tin theo kịch bản (ZEV), có câu hỏi cần trả lời (ZASK), bạn tự đăng vào nhóm (GPOST).
   Uy tín (rep) quyết định ai chịu đổi đồ với bạn. Đổi đồ qua GIỎ THẢ DÂY ngoài cửa sổ.
   Thêm tin nhắn / hàng xóm mới: thêm một mục vào ZNPC / ZEV / ZASK. */
const ZNPC={group:{n:'Cư dân Lô B',av:'🏢'},bql:{n:'BQL Chung cư',av:'🏢'},tuan:{n:'Anh Tuấn 10.03',av:'🧔'},hanh:{n:'Cô Hạnh 8.05',av:'👵'},
  minh:{n:'Minh 9.06',av:'🧑‍🎓'},na:{n:'Bé Na 8.09',av:'👧'},ong:{n:'Ông 2.03',av:'👴'},tu:{n:'Bà Tư 8.01',av:'👵'},c312:{n:'Cư dân 3.12',av:'🙋'},c702:{n:'Cư dân 7.02',av:'🔥'},me:{n:'Bạn',av:'🙂'}};
const atT=(d,h)=>(d-1)*1440+h*60;
const NEED_TXT=o=>Object.entries(o).map(([k,v])=>k==='water'?`${v}L nước`:k==='food'?`${v} phần ăn`:k==='gas'?`${v} bình gas`:`${v} ${(ITEMS[k]||{n:k}).n.toLowerCase()}`).join(' + ');
function zl(){return G.zl||(G.zl={msgs:[],unread:{},rep:0,done:{},ask:{},basket:null,posted:{},q:[]})}
function zpost(ch,from,text,opt={}){if(G.npcDead&&G.npcDead[from])return;const Z=zl();Z.msgs.push({ch,from,text,min:G.min});if(from!=='me'){Z.unread[ch]=(Z.unread[ch]||0)+1;
    if(G.bat>0&&!opt.quiet){SFX.zalo();const who=ch==='group'?'Nhóm · '+ZNPC[from].n:ZNPC[from].n;say('z','💬 Zalo · '+who,text.length>90?text.slice(0,88)+'…':text,5500);if(G.sc==='room')noise(5)}}
  if(zOpen)renderZalo()}
function rep(v,why){const Z=zl();Z.rep=cl(Z.rep+v,-100,100);if(why&&zOpen)renderZalo()}
const has=need=>Object.entries(need).every(([k,v])=>k==='water'?G.water>=v:k==='food'?G.food>=v:k==='gas'?G.gas>=v:(G.inv[k]||0)>=v);
function take(need){for(const[k,v]of Object.entries(need)){if(k==='water')G.water-=v;else if(k==='food')G.food-=v;else if(k==='gas')G.gas-=v;else G.inv[k]-=v}}
function give(need){for(const[k,v]of Object.entries(need)){if(k==='water')G.water+=v;else if(k==='food')G.food+=v;else if(k==='gas')G.gas+=v;else G.inv[k]=(G.inv[k]||0)+v}}
// hẹn tin nhắn sau N phút game
function later(mins,fn){zl().q.push({at:G.min+mins,fn:fn})}
const ZFN={ // hàm hẹn giờ phải có tên để lưu được ván
  hanhThanks(){zpost('hanh','hanh','Cô nhận được rồi, cảm ơn con nhiều lắm. Cô gửi lên mấy cái khẩu trang với vỉ kháng sinh, phòng khi con bị thương.');zl().basket={who:'hanh',dir:'up',give:{},get:{khautrang:2,khangsinh:1},until:G.min+360}},
  naThanks(){zpost('na','na','Con ăn rồi chú ơi 🥺 Con cảm ơn chú.')},
  tuanDone(){zpost('tuan','tuan','Ok em, sòng phẳng. Cần gì nhắn anh.')},
  kimAns(){if(!G.kim){zpost('group','c312','Chú Sáu 9.02 sửa xe đó, nhà chú có nguyên hộp đồ nghề. Mà chú đi đâu mấy hôm nay rồi.');if(!G.ev.sawChain)G.goal='Nhà chú Sáu 9.02 có hộp đồ nghề (kìm cộng lực).'}else zpost('group','bql','BQL không có kìm. Ai có thì cắt giùm xích cầu thang tầng 9.')},
  xinAns(){if(zl().rep>=0)askTuanWater();else zpost('group','ong','Đứa nào cũng xin. Không ai cho ai đâu.')},
};
function runLater(){const Z=zl();for(const j of Z.q)if(!j.done&&G.min>=j.at){j.done=1;(ZFN[j.fn]||(()=>{}))()}Z.q=Z.q.filter(j=>!j.done)}
function askTuanWater(){zpost('tuan','tuan','Thấy em hỏi nước. Anh còn 3 lít nước lọc, cần pin AA cho đèn. 2 viên pin đổi 3 lít, anh thả giỏ xuống cho.');zl().ask.tuan='tuan2'}

/* Câu hỏi cần trả lời trong từng cuộc trò chuyện */
const ZASK={
 tuan1:{ch:'tuan',ch_:[{t:'Ok anh, thả giỏ xuống đi',need:{gas:1},go(){zl().basket={who:'tuan',dir:'up',give:{gas:1},get:{food:3},until:G.min+240,rep:3,after:'tuanDone'};zpost('tuan','tuan','Giỏ xuống rồi đó, ngay cửa sổ em. Bỏ gas vô, lấy gạo ra nha.')}},
                      {t:'Thôi anh, em cũng sắp hết gas',go(){zpost('tuan','tuan','Ừ, thôi không sao.')}}]},
 tuan2:{ch:'tuan',ch_:[{t:'Được anh, em có pin',need:{pin:2},go(){zl().basket={who:'tuan',dir:'up',give:{pin:2},get:{water:3},until:G.min+240,rep:3,after:'tuanDone'};zpost('tuan','tuan','Giỏ đang xuống.')}},
                      {t:'Em không có pin anh ơi',go(){zpost('tuan','tuan','Ok.')}}]},
 minh1:{ch:'minh',ch_:[{t:'"Đợi anh chút"',go(){rep(2);zpost('minh','minh','Dạ… em đứng ngoài cửa nhà anh nha.')}},
                      {t:'(Xem rồi để đó)',go(){G.ev.minhSeen=1}}]},
 hanh1:{ch:'hanh',ch_:[{t:'Dạ để con thả xuống cho cô',need:{water:1},go(){zl().basket={who:'hanh',dir:'down',give:{water:1},until:G.min+360,rep:15,after:'hanhThanks',flag:'hanhHelped'};zpost('hanh','hanh','Cô mở cửa sổ chờ nha con. Có dây không con?')}},
                      {t:'Con cũng hết rồi cô ơi',go(){rep(-3);zpost('hanh','hanh','Ừ… thôi không sao con.')}}]},
 na1:{ch:'na',ch_:[{t:'Chú thả đồ ăn xuống cho con',need:{food:2},go(){zl().basket={who:'na',dir:'down',give:{food:2},until:G.min+300,rep:20,after:'naThanks',flag:'naHelped'};zpost('na','na','Con mở cửa sổ rồi chú ơi. Cửa sổ có treo khăn hồng.')}},
                      {t:'(Không trả lời)',go(){G.ev.naIgnored=1;G.stress+=8}}]},
 diemdanh:{ch:'group',ch_:[{t:'"9.04 còn người"',go(){rep(5);G.attn+=8;zpost('group','bql','BQL ghi nhận 9.04. Cảm ơn.')}},
                      {t:'(Im lặng, không ai biết mình còn sống)',go(){}}]},
};
/* Kịch bản theo giờ */
const ZEV=[
 {id:'bql1',w:()=>G.min>=atT(1,9),r(){zpost('group','bql','Đề nghị cư dân KHÔNG dùng thang máy. Đóng kín cửa, không tụ tập ngoài hành lang.')}},
 {id:'c312a',w:()=>G.min>=atT(1,11),r(){zpost('group','c312','Ai còn nước cho em xin 1 bình, em chuyển khoản lại 🙏')}},
 {id:'tuan1',w:()=>G.min>=atT(1,14),r(){zpost('tuan','tuan','Em 9.04 phải không? Anh Tuấn 10.03 ngay trên nhà em nè. Anh có gạo mà hết gas. Đổi 1 bình gas mini lấy 3 phần gạo nha? Anh thả giỏ xuống cửa sổ em.');zl().ask.tuan='tuan1'}},
 {id:'ong1',w:()=>G.min>=atT(1,20),r(){zpost('group','ong','ĐỪNG MỞ CỬA CHO AI HẾT. Tụi nó nghe được tiếng nói đó.')}},
 {id:'diem',w:()=>G.min>=atT(2,9),r(){zpost('group','bql','Ai còn ở tầng nào nhắn số căn hộ vào nhóm để BQL điểm danh.');zl().ask.group='diemdanh'}},
 {id:'minh1',w:()=>G.min>=atT(2,15),r(){zpost('minh','minh','Anh ơi em Minh 9.06 nè… em hết nước 2 ngày rồi. Anh cho em xin chút được không, em ra đứng trước cửa nhà anh.');zl().ask.minh='minh1'}},
 {id:'hanh1',w:()=>G.min>=atT(2,19),r(){zpost('hanh','hanh','Con ơi, cô Hạnh 8.05 ở ngay dưới nhà con nè. Cô hết nước nấu cháo rồi. Con thả cho cô 1 lít qua cửa sổ được không con?');zl().ask.hanh='hanh1'}},
 {id:'betray',w:()=>G.ev.minhKnock&&!G.ev.minhDone&&G.min>=atT(3,10),r(){G.ev.minhDone=1;G.attn+=20;rep(-15);zpost('group','minh','Căn 9.04 có người, có nước. Ai khát thì lên mà xin.')}},
 {id:'fire1',w:()=>G.min>=fireAt()-50,r(){zpost('group','c702','CHÁY TẦNG 7 RỒI!!! Ai còn ở trên thì đi xuống bằng cầu thang bộ')}},
 {id:'fire2',w:()=>G.min>=fireAt()+20,r(){zpost('group','bql','Cầu thang bộ tầng 9 bị ai xích lại. Ai có kìm cộng lực không?')}},
 {id:'hanhTip',w:()=>G.ev.hanhHelped&&G.min>=fireAt()+60,r(){zpost('hanh','hanh','Khói lên thì dán băng keo khe cửa, nhét khăn ướt dưới chân cửa con nha. Hồi cháy chợ Kim Biên cô làm vậy.')}},
 {id:'na1',w:()=>G.min>=atT(3,20),r(){zpost('na','na','Chú ơi… con Na 8.09. Ba mẹ con đi chợ từ hôm qua chưa về. Con đói quá.');zl().ask.na='na1'}},
 {id:'tuan2',w:()=>G.min>=atT(4,10),r(){if(zl().rep>=0)askTuanWater();else zpost('group','tuan','Đừng ai đổi đồ với 9.04. Nghe nói nó không giúp ai.')}},
 {id:'naEnd',w:()=>G.min>=atT(5,9),r(){if(G.ev.naHelped)zpost('na','na','Cô Hạnh qua dắt con về nhà cô rồi chú ơi. Con cảm ơn chú 🥺');else{zpost('group','hanh','Có ai thấy bé Na 8.09 không… cửa nhà bé mở toang.');G.stress+=10}}},
];
const FILL=[['c312','Tin nhắn đã được thu hồi'],['ong','Tụi nó đứng dưới sảnh cả chục con'],['c312','Wifi tầng 3 còn ai bắt được không'],['c702','Thang máy kẹt ở tầng 5 có tiếng đập bên trong'],['bql','Đề nghị không xả rác ra hành lang']];
/* Bạn tự đăng vào nhóm */
const GPOST=[
 {id:'kim',t:'Ai biết chỗ nào có kìm cộng lực không?',ok:()=>G.ev.sawChain||smokeBase()>0,go(){later(25,'kimAns')}},
 {id:'warn',t:'Hành lang tầng 9 có zombie, ai trên đó cẩn thận',ok:()=>G.ev.inHall,go(){rep(5)}},
 {id:'xin',t:'Ai dư nước cho mình xin ít',ok:()=>true,go(){rep(-3);later(60,'xinAns')}},
 {id:'smoke',t:'Khói lên tới tầng 9 rồi, mọi người dán kín khe cửa',ok:()=>smokeBase()>0,go(){rep(6)}},
];
function zTick(){if(!G)return;const Z=zl();for(const e of ZEV)if(!Z.done[e.id]&&e.w()){Z.done[e.id]=1;e.r()}runLater();
  if(Z.basket&&G.min>Z.basket.until){const b=Z.basket;Z.basket=null;if(b.dir==='up'&&Object.keys(b.give).length)zpost(b.who,b.who,'Thôi anh kéo giỏ lên nha.');else if(b.dir==='down')zpost(b.who,b.who,'Không thấy giỏ… chắc không được rồi.')}
  Z.fillT=(Z.fillT||0);if(G.min>Z.fillT){Z.fillT=G.min+R(200,330);if(G.min>atT(1,10)){const f=pick(FILL);zpost('group',f[0],f[1],{quiet:true})}}}

/* Giỏ thả dây ngoài cửa sổ phòng 9.04 */
function basketActs(){const b=zl().basket;if(!b)return[];const who=ZNPC[b.who].n;
  if(b.dir==='up'){const gv=Object.keys(b.give).length;return[{t:gv?`Giỏ của ${who}: bỏ ${NEED_TXT(b.give)}, lấy ${NEED_TXT(b.get)}`:`Kéo giỏ quà của ${who} vào`,s:'Thò tay qua song sắt',ok:has(b.give),
    go:()=>busy('Với tay ra giỏ…',8,()=>{take(b.give);give(b.get);zl().basket=null;if(b.rep)rep(b.rep);if(b.flag)G.ev[b.flag]=1;SFX.pick();say('',`Đã đổi: nhận ${NEED_TXT(b.get)}.`);if(b.after)later(5,b.after)},{kind:'basket'})}]}
  return[{t:`Thả giỏ xuống cho ${who} (${NEED_TXT(b.give)})`,s:G.inv.day>=1?'Buộc dây phơi đồ vào giỏ, thả qua song sắt':'Cần dây phơi đồ (gỡ giá phơi ngoài cửa sổ)',ok:has(b.give)&&G.inv.day>=1,
    go:()=>busy('Thả giỏ xuống…',12,()=>{take(b.give);zl().basket=null;rep(b.rep||5);if(b.flag)G.ev[b.flag]=1;noise(4);say('','Giỏ chạm bậu cửa sổ tầng dưới. Có bàn tay kéo vào.');if(b.after)later(20,b.after)},{kind:'basket'})}]}
function drawBasket(){if(G.sc!=='room')return;const b=zl().basket,pb=prog('basket');if(!b&&pb===null)return;
  let y=410;if(pb!==null)y=b&&b.dir==='down'?410+pb*120:410-pb*30;const[x0,y0]=toScr(536,190),[x,yy]=toScr(536,y-30);
  g.strokeStyle='rgba(220,210,190,.9)';g.lineWidth=1.5;g.beginPath();g.moveTo(x0,y0);g.lineTo(x,yy);g.stroke();
  const w=52*S,h=36*S;g.fillStyle='#8a5a2b';g.beginPath();g.moveTo(x-w/2,yy);g.lineTo(x+w/2,yy);g.lineTo(x+w/2.6,yy+h);g.lineTo(x-w/2.6,yy+h);g.closePath();g.fill();
  g.strokeStyle='#4a2e14';g.lineWidth=1;for(let i=1;i<4;i++){g.beginPath();g.moveTo(x-w/2+i*w/4,yy);g.lineTo(x-w/2.6+i*w/3.6/1.1,yy+h);g.stroke()}
  g.beginPath();g.ellipse(x,yy,w/2,4*S,0,0,7);g.stroke();
  if(b&&b.dir==='up'&&pb===null){const t=performance.now()/1000;g.fillStyle=`rgba(255,211,107,${.5+.5*Math.sin(t*4)})`;g.font='800 13px "Be Vietnam Pro",system-ui';const lb='🧺 Giỏ của '+ZNPC[b.who].n,lw=g.measureText(lb).width;g.fillStyle='rgba(0,0,0,.7)';g.fillRect(x-lw/2-6,yy-30,lw+12,20);g.fillStyle=`rgba(255,211,107,${.6+.4*Math.sin(t*4)})`;g.fillText(lb,x-lw/2,yy-15)}}

/* ================= GIAO DIỆN ĐIỆN THOẠI ================= */
let zOpen=false,zCh='group';
function openZalo(){if(!G||G.over)return;ac();if(G.bat<=0){say('','Điện thoại hết pin. Sạc bằng sạc dự phòng trong ba lô.',3000);return}
  closeMenu();zOpen=true;G.bat=Math.max(0,G.bat-1);G.ent.phone.glow=1;if(!G.busy){G.p.anim='phone';G.p.animT=0}
  const Z=zl();const firstUnread=Object.keys(Z.unread).find(k=>Z.unread[k]>0);if(firstUnread)zCh=firstUnread;renderZalo();$('zalo').classList.add('on')}
function closeZalo(){zOpen=false;$('zalo').classList.remove('on');if(G&&G.p.anim==='phone'&&!G.busy)G.p.anim=null}
function renderZalo(){const Z=zl();Z.unread[zCh]=0;
  const chs=['group'].concat(Object.keys(ZNPC).filter(k=>k!=='group'&&k!=='me'&&Z.msgs.some(m=>m.ch===k)));
  const rp=Z.rep,rl=rp>=25?'Được tin tưởng':rp>=5?'Tốt':rp>-5?'Bình thường':rp>-25?'Bị nghi ngờ':'Bị ghét';
  $('zHead').innerHTML=`<b>Zalo</b><span>🔋${G.bat}% · Uy tín: <i class="${rp<-4?'n':rp>4?'y':''}">${rp>0?'+':''}${rp} ${rl}</i></span><button id="zX">✕</button>`;
  $('zTabs').innerHTML=chs.map(c=>`<button data-c="${c}" class="${c===zCh?'on':''}">${ZNPC[c].av} ${c==='group'?'Nhóm cư dân':ZNPC[c].n}${Z.unread[c]?`<em>${Z.unread[c]}</em>`:''}${Z.ask[c]?'<em class="q">?</em>':''}</button>`).join('');
  const ms=Z.msgs.filter(m=>m.ch===zCh).slice(-40);
  $('zMsgs').innerHTML=ms.length?ms.map(m=>{const me=m.from==='me',d=Math.floor(m.min/1440)+1,h=String(Math.floor(m.min/60)%24).padStart(2,'0')+':'+String(Math.floor(m.min%60)).padStart(2,'0');
    return`<div class="zm ${me?'me':''}">${me?'':`<span class="av">${ZNPC[m.from].av}</span>`}<div><small>${me?'':ZNPC[m.from].n+' · '}N${d} ${h}</small><p>${m.text}</p></div></div>`}).join(''):'<p class="zE">Chưa có tin nhắn.</p>';
  $('zMsgs').scrollTop=1e9;
  // câu trả lời / đăng bài
  let opts=[];const ak=Z.ask[zCh];
  if(ak&&ZASK[ak])opts=ZASK[ak].ch_.map((o,i)=>({t:o.t,s:o.need?'Cần '+NEED_TXT(o.need):'',ok:!o.need||has(o.need),k:'a'+i}));
  else if(zCh==='group')opts=GPOST.filter(p=>!Z.posted[p.id]&&p.ok()).map(p=>({t:'Đăng: '+p.t,s:'−3% pin',ok:G.bat>=3,k:'p'+p.id}));
  $('zOpts').innerHTML=opts.map(o=>`<button data-k="${o.k}" ${o.ok?'':'disabled'}>${o.t}${o.s?`<small>${o.s}</small>`:''}</button>`).join('');
  $('zX').onclick=e=>{e.stopPropagation();closeZalo()};
  $('zTabs').querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();zCh=b.dataset.c;renderZalo()});
  $('zOpts').querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();ac();const k=b.dataset.k;
    if(k[0]==='a'){const o=ZASK[ak].ch_[+k.slice(1)];delete Z.ask[zCh];zpost(zCh,'me',o.t.replace(/^\(|\)$/g,'').replace(/"/g,''));if(o.t.startsWith('('))Z.msgs.pop();o.go()}
    else{const p=GPOST.find(x=>x.id===k.slice(1));Z.posted[p.id]=1;G.bat-=3;zpost('group','me',p.t);p.go()}
    SFX.ok();renderZalo()})}
addEventListener('keydown',e=>{if(e.code==='KeyZ'&&!e.repeat&&G&&!G.over){zOpen?closeZalo():openZalo()}if(e.code==='Escape'&&zOpen)closeZalo()});
