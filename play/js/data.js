'use strict';
/* ================= ĐỒ VẬT · CÔNG THỨC · ĐỒ LỤC ĐƯỢC =================
   Thêm nguyên liệu mới: một dòng trong ITEMS.
   Thêm món chế mới: một mục trong RECIPES (cần gì, mất bao lâu, làm ra gì).
   Đặt nguyên liệu vào chỗ lục: thêm vào LOOT. */
const ITEMS={
  carton:{n:'Carton',ic:'📦'},bangkeo:{n:'Băng keo',ic:'🧻'},khan:{n:'Khăn',ic:'🧣'},chai:{n:'Chai thủy tinh',ic:'🍾'},
  dao:{n:'Dao bếp',ic:'🔪'},lon:{n:'Lon bia rỗng',ic:'🥫'},day:{n:'Dây phơi đồ',ic:'🧵'},inox:{n:'Thanh inox',ic:'🦯'},ocvit:{n:'Ốc vít',ic:'🔩'},
  dtcu:{n:'Điện thoại cũ',ic:'📱'},sac:{n:'Sạc dự phòng',ic:'🔋'},khautrang:{n:'Khẩu trang y tế',ic:'😷'},quatled:{n:'Quạt tích điện có đèn',ic:'🔦'},
  pin:{n:'Pin AA',ic:'🪫'},xop:{n:'Thùng xốp',ic:'⬜'},hatrau:{n:'Gốc rau muống',ic:'🌱'},khangsinh:{n:'Kháng sinh',ic:'💊'},nuocban:{n:'Nước mưa chưa lọc (L)',ic:'🌧️'},chainhua:{n:'Chai nhựa',ic:'🧴'},cat:{n:'Cát chậu cây',ic:'🪴'},
  // đồ đã chế (nằm trong ba lô, dùng sau)
  baylon:{n:'Bẫy lon',ic:'🥫',made:1},bom:{n:'Bom chuông',ic:'⏰',made:1},chot:{n:'Chốt cửa inox',ic:'🔩',made:1}
};
/* Loại zombie: thêm loại mới = thêm một dòng (máu, tốc độ, cách vẽ, đặc tính) */
const ZTYPES={
  walker:{n:'Xác sống',hp:60,spd:62,sc:1,wx:1,filt:''},
  bloat:{n:'Trương phình',hp:95,spd:42,sc:1.06,wx:1.32,filt:' hue-rotate(35deg) saturate(1.5) brightness(.85)',burst:1},
  shrieker:{n:'Con la hét',hp:40,spd:70,sc:1.02,wx:.86,filt:' saturate(.2) brightness(1.35)',shriek:1},
  crawler:{n:'Con bò',hp:35,spd:36,sc:.95,wx:1,filt:' brightness(.7)',crawl:1},
};
function newInv(){const o={};for(const k in ITEMS)o[k]=0;return o}
const hasAll=need=>Object.entries(need).every(([k,v])=>k==='water'?G.water>=v:(G.inv[k]||0)>=v);
const RECIPES=[
 {id:'armor',n:'Bó tay bằng carton',ic:'🛡️',need:{carton:1,bangkeo:1},mins:10,
  d:'Đỡ 4 cú cắn. Bó nhiều lớp, cứng ngắc.',ok:()=>G.armor<8,make(){G.armor=Math.min(8,G.armor+4);return'Hai cẳng tay bó carton nhiều lớp, quấn băng keo kín.'}},
 {id:'spear',n:'Giáo cán chổi',ic:'🔱',need:{dao:1,bangkeo:1},mins:15,
  d:'Buộc dao bếp vào đầu cán chổi. Đánh với xa hơn, giữ khoảng cách.',ok:()=>!G.wpns.includes('spear'),make(){G.wpns=G.wpns.filter(w=>w!=='broom');G.wpns.push('spear');G.wpn='spear';return'Cây giáo cán chổi. Dài gần hai mét. Không cần đứng sát nữa.'}},
 {id:'baylon',n:'Bẫy lon',ic:'🥫',need:{lon:3,day:1},mins:10,
  d:'Giăng ngang lối đi. Zombie vướng vào sẽ khựng lại 4 giây và lon kêu báo động.',make(){G.inv.baylon++;return'Ba lon bia Sài Gòn xâu vào dây phơi. Đặt từ ba lô.'}},
 {id:'bom',n:'Bom chuông',ic:'⏰',need:{dtcu:1,sac:1},mins:20,
  d:'Hẹn giờ điện thoại cũ đổ chuông. Đặt ở đâu thì zombie kéo về đó.',make(){G.inv.bom++;return'Điện thoại cũ cắm sạc dự phòng, hẹn báo thức 10 giây, âm lượng tối đa.'}},
 {id:'mask',n:'Khẩu trang chống khói',ic:'😷',need:{khautrang:1,khan:1,water:1},mins:5,
  d:'Khẩu trang y tế lót khăn ướt. Ngộp khói nhẹ đi một nửa trong 6 tiếng.',make(){G.mask=360;return'Khẩu trang lót khăn ướt. Thở được.'}},
 {id:'torch',n:'Đèn pin chế',ic:'🔦',need:{quatled:1,pin:2},mins:15,
  d:'Tháo đèn LED của quạt tích điện, chạy pin AA. Đèn pin soi xa gấp rưỡi.',ok:()=>!G.torch,make(){G.torch=1;return'Đèn LED trắng, soi được tới cuối hành lang.'}},
 {id:'chot',n:'Chốt cửa inox',ic:'🔩',need:{inox:1,ocvit:2},mins:15,
  d:'Bắt vít thanh inox ngang cửa. Lắp ở cửa nhà mình (+40) hoặc cửa 9.02 / 9.06.',make(){G.inv.chot++;return'Thanh chốt inox. Lắp từ menu cửa.'}},
 {id:'rau',n:'Thùng xốp trồng rau muống',ic:'🌱',need:{xop:1,cat:1,hatrau:1,water:2},mins:30,
  d:'Đặt ở cửa sổ đang đứng (9.04, 8.01, 8.09). Tưới mỗi ngày 1L, 2 ngày hái được 3 phần ăn. Bỏ quá 36 giờ là héo.',ok:()=>(!G.garden||G.garden.dead)&&SC[G.sc].obj.some(o=>o.id==='win'),make(){G.garden={sc:G.sc,stage:0,watered:G.min,grow:G.min};return'Thùng xốp đầy đất cát, cắm mấy gốc rau muống. Đặt cạnh cửa sổ.'}},
 {id:'bon',n:'Bồn hứng mưa ban công',ic:'🛢️',need:{chainhua:2,day:1,bangkeo:1},mins:25,
  d:'Treo ở cửa sổ đang đứng. Trời mưa là tự hứng nước (chưa lọc), không cần đứng canh.',ok:()=>!G.rainCatch&&SC[G.sc].obj.some(o=>o.id==='win'),make(){G.rainCatch=G.sc;return'Hai can nhựa cắt miệng, buộc dây treo ngoài song sắt.'}},
 {id:'loc',n:'Bình lọc nước',ic:'🚰',need:{chainhua:1,cat:1,khan:1},mins:20,
  d:'Chai nhựa cắt đáy, lớp cát, lớp khăn. Hứng mưa được 5L thay vì 3L.',ok:()=>!G.loc,make(){G.loc=1;return'Bình lọc nước tự chế. Nước ra trong, hơi mùi cát.'}},
];
const LOOT={
 'room:ward':[()=>{G.bat+=25;return'Cục sạc dự phòng còn 25%. 🔋'},()=>{G.boards+=2;return'Tháo được 2 tấm ván kệ tủ. 🪵'},()=>{G.food+=2;return'Hai gói mì giấu sau chồng áo. 🍜'},()=>{G.inv.bangkeo++;G.inv.khan++;return'Cuộn <b>băng keo</b> đen và cái <b>khăn tắm</b> cũ. 🧻🧣'}],
 'room:phone':[()=>{G.inv.carton+=2;return'Dưới gầm tủ: mấy cái <b>hộp carton</b> Shopee, TikTok Shop gấp dẹp — tính để bán ve chai. 📦'},()=>{G.inv.khautrang+=2;return'Hộp <b>khẩu trang y tế</b> còn 2 cái. 😷'}],
 'room:food':[()=>{G.inv.dao++;G.inv.lon+=3;return'Con <b>dao</b> Thái Lan cán vàng, ba <b>lon bia</b> Sài Gòn rỗng. 🔪🥫'}],
 'room:win':[()=>{G.inv.day++;G.inv.inox++;return'Gỡ giá phơi đồ ngoài song sắt: được <b>dây phơi</b> và <b>thanh inox</b>. 🧵🦯'}],
 'hall:fridge':[()=>{G.water+=1;G.inv.chai+=2;G.inv.chainhua+=2;return'Một chai Aquafina còn nước (giữ lại <b>chai nhựa</b>), hai <b>chai thủy tinh</b> rỗng. 💧🧴🍾'},()=>{G.stress+=6;return'Mùi thịt hư xộc lên. Không còn gì ăn được.'}],
 'hall:bike':[()=>{G.food+=1;G.inv.bangkeo++;return'Giỏ xe: ổ bánh mì khô và cuộn <b>băng keo</b> điện. 🥖'}],
 'hall:plants':[()=>{G.inv.cat++;return'Bốc một nắm <b>cát</b> sỏi từ chậu kiểng. 🪴'}],
 'r902:altar':[()=>{G.stress-=8;return'Ảnh thờ ông bà chú Sáu. Bao lì xì đỏ còn kẹp sau khung ảnh.'},()=>{G.inv.pin+=2;G.inv.khautrang++;return'Hộp quẹt, bó nhang, hai cục <b>pin AA</b>, một cái <b>khẩu trang</b>. 🪫'}],
 'r902:tv':[()=>{G.boards+=2;G.inv.dtcu++;return'Tấm ván sau kệ TV. Trong hộc: <b>điện thoại</b> Nokia cũ của chú Sáu. 🪵📱'}],
 'r902:cab':[()=>{G.food+=3;G.inv.chai+=2;G.inv.xop++;return'Ba hộp cá mòi, hai <b>chai</b> nước mắm rỗng, cái <b>thùng xốp</b> đựng đá. 🐟🍾⬜'},()=>{G.gas+=1;G.inv.lon+=2;return'Một bình gas mini còn nguyên, hai lon nước ngọt rỗng. 🔥🥫'},()=>{G.inv.khangsinh++;return'Hộp thuốc gia đình: một vỉ <b>kháng sinh</b> Amoxicillin. 💊'}],
 'r902:jar':[()=>{G.food+=2;G.inv.hatrau++;return'Khạp gạo còn lưng lửng. Bó <b>rau muống</b> héo trong rổ — gốc còn tươi, trồng lại được. 🍚🌱'}],
 'r902:tools':[()=>{G.kim=true;if(!G.wpns.includes('hammer'))G.wpns.push('hammer');if(G.wpn==='broom')G.wpn='hammer';G.inv.bangkeo++;G.inv.ocvit+=4;setGoal();return'Hộp đồ nghề của chú Sáu: <b>kìm cộng lực</b>, <b>búa</b>, cuộn <b>băng keo</b>, nắm <b>ốc vít</b>. ✂️🔨🔩'}],
 'r902:sofa':[()=>{G.inv.carton+=3;G.inv.khan++;return'Sau sofa: <b>thùng carton</b> sữa Vinamilk, thùng mì rỗng, cái <b>khăn</b> lau. 📦'}],
 'r906:desk':[()=>{G.ev.note=1;G.stress+=8;return G.ev.minhGood?'Tờ giấy note dán trên laptop của Minh: "Ngày 2. Anh 9.04 cho em nước. Ngày 4. Bị cào ở tay. Chắc không sao."':'Tờ giấy note dán trên laptop của Minh: "Ngày 2. Anh 9.04 không mở cửa. Ngày 4. Bị cào ở tay. Chắc không sao."'},()=>{G.inv.sac++;return'<b>Sạc dự phòng</b> Xiaomi còn 30%. 🔋'}],
 'r906:bed':[()=>{G.water+=3;return'Dưới gầm giường: thùng nước suối còn 2 chai 1.5L. +3L 💧'}],
 'r906:shelf':[()=>{G.food+=2;G.inv.carton+=2;G.inv.quatled++;return'Hai ly mì Hảo Hảo, cuốn <b>giáo trình</b> Giải tích dày như gạch, cái <b>quạt tích điện có đèn LED</b>. 🍜📚🔦'}],
 'r906:drawer':[()=>{G.ev.map=1;G.inv.bangkeo++;return'Tờ thông báo phường: "Điểm sơ tán: SVĐ Thống Nhất". Cuộn <b>băng keo</b> trong. 📄'}],
};

const lootKey=o=>G.sc+':'+o.id,lootLeft=o=>{const L=LOOT[lootKey(o)];return L?L.length-(G.looted[lootKey(o)]||0):0};
function lootAct(o,label='Lục',mins=20,nv=10){const L=LOOT[lootKey(o)];if(!L)return null;const left=lootLeft(o);
  return{t:label+' '+o.n.split(' · ')[0].toLowerCase(),s:left>0?'Có thể còn đồ'+(nv>=20?' · ỒN':''):'Đã lục hết',ok:left>0,go:()=>busy(label+'…',mins,()=>{const i=G.looted[lootKey(o)]||0;G.looted[lootKey(o)]=i+1;noise(nv);SFX.pick();say('',L[i](),6000);const c=objC(o);fx('✓',c[0],o.r[1]+20,'#7fc48f')},{kind:o.id==='ward'&&G.sc==='room'?'wardS':'search'})}}

