'use strict';
/* ================= THƯƠNG TÍCH · NHIỄM · BỆNH =================
   Vết thương nằm trong G.wounds. Cào: dễ nhiễm trùng (chữa được bằng kháng sinh).
   Cắn: nhiễm virus — không chữa được, đếm ngược ~3 ngày. Nước mưa chưa lọc: tiêu chảy.
   Căng thẳng ≥ 90: lên cơn hoảng loạn, la hét. */
const BITE_HOURS=72;
function HL(){return G.hl||(G.hl={wounds:[],bitten:null,sepsis:0,diarrhea:0,panicT:0})}
function woundOnHit(z){const h=HL(),bite=Math.random()<(z.type==='bloat'?.15:.3);
  h.wounds.push({type:bite?'can':'cao',at:G.min,band:false});
  if(bite&&!h.bitten){h.bitten=G.min;G.stress+=25;say('bad','','Nó CẮN vào cẳng tay. Răng xuyên qua da. Bạn nhìn vết cắn rất lâu.',7000);G.flash=1}
  else say('bad','',bite?'Thêm một vết cắn.':'Bị cào rách da, máu chảy. Băng lại kẻo nhiễm trùng.',4000)}
const bleeding=()=>HL().wounds.filter(w=>!w.band).length;
function healthTick(m){const h=HL(),hr=m/60;
  // chảy máu
  const b=bleeding();if(b){G.hp-=hr*1.2*b;if(Math.random()<hr*.5)G.trail=(G.trail||[]).concat([{sc:G.sc,x:G.p.x+R(-6,6),y:G.p.y+R(-3,3)}]).slice(-40)}
  // vết cào để lâu không băng → nhiễm trùng
  for(const w of h.wounds)if(w.type==='cao'&&!w.checked&&G.min-w.at>120){w.checked=1;if(Math.random()<(w.band?.12:.4)){h.sepsis=h.sepsis||G.min;say('bad','','Vết cào sưng đỏ, nóng rát. Nhiễm trùng rồi. Cần kháng sinh.',6000)}}
  if(h.sepsis){const t=(G.min-h.sepsis)/60;G.heat=Math.min(100,G.heat+hr*3);G.tired+=hr*2;if(t>18)G.hp-=hr*1.5}
  // virus từ vết cắn
  if(h.bitten){const t=(G.min-h.bitten)/60;
    if(t>12){G.heat=Math.min(100,G.heat+hr*2);G.tired+=hr*1.5}
    if(t>48){G.hp-=hr*2.2;G.hunger+=hr*2}
    if(t>=BITE_HOURS)return die('Sốt mê man ba ngày. Bạn nhắm mắt lại… rồi mở mắt ra theo một cách khác.')}
  // tiêu chảy
  if(h.diarrhea>0){h.diarrhea-=m;G.thirst+=hr*4;G.hunger+=hr*1.5;if(Math.random()<hr*.6&&G.sc!=='room')noise(12)}
  // hoảng loạn
  if(G.stress>=90){h.panicT-=m;if(h.panicT<=0){h.panicT=R(60,140);G.stress-=8;noise(55);G.shake=.6;SFX.hurt();say('bad','','Bạn lên cơn hoảng loạn, hét lên không kiềm được. Cả tầng nghe thấy.',5000)}}}
function healthMoods(md){const h=HL(),out=[];
  const b=bleeding();if(b)out.push(`<div class="md b">🩸 Chảy máu ×${b}</div>`);
  if(h.sepsis)out.push(`<div class="md w">🤒 Nhiễm trùng</div>`);
  if(h.bitten){const left=Math.max(0,BITE_HOURS-(G.min-h.bitten)/60);out.push(`<div class="md b">🦠 Bị cắn · còn ~${Math.ceil(left)}h</div>`)}
  if(h.diarrhea>0)out.push(`<div class="md w">💩 Tiêu chảy</div>`);
  if(G.stress>=90)out.push(`<div class="md b">😱 Sắp hoảng loạn</div>`);
  return out.join('')}
function healthActs(){const h=HL(),A=[],b=bleeding();
  A.push({t:'Băng vết thương',s:b?`${b} vết đang chảy máu · khăn ${G.inv.khan} + băng keo ${G.inv.bangkeo}`:'Không có vết thương hở',ok:b>0&&G.inv.khan>=1&&G.inv.bangkeo>=1,go:()=>busy('Băng bó…',10,()=>{G.inv.khan--;G.inv.bangkeo--;for(const w of h.wounds)w.band=true;G.hp=Math.min(100,G.hp+8);say('','Vết thương băng kín. Hết chảy máu.')},{kind:'tape'})});
  if(G.inv.khangsinh>0)A.push({t:'Uống kháng sinh',s:h.sepsis?'Chữa nhiễm trùng':'Không bị nhiễm trùng',ok:!!h.sepsis,go:()=>busy('Uống thuốc…',3,()=>{G.inv.khangsinh--;h.sepsis=0;G.heat=Math.max(30,G.heat-20);say('','Amoxicillin. Vài tiếng sau cơn sốt hạ dần.')},{kind:'drink'})});
  if(G.inv.nuocban>0)A.push({t:'Uống nước mưa chưa lọc',s:`Còn ${G.inv.nuocban}L · có thể bị tiêu chảy`,ok:G.thirst>10,go:()=>busy('Uống…',5,()=>{G.inv.nuocban--;G.thirst=Math.max(0,G.thirst-40);SFX.drink();if(Math.random()<.45){h.diarrhea=720;say('bad','','Bụng quặn lên. Tiêu chảy rồi.',4000)}},{kind:'drink'})});
  if(G.stress>=60)A.push({t:'Hít thở sâu, đếm tới 100',s:'−căng thẳng',ok:true,go:()=>busy('Hít vào… thở ra…',20,()=>{G.stress-=10},{kind:'sit'})});
  if(h.bitten)A.push({t:'Nhìn vết cắn',s:'',ok:true,go:()=>busy('…',2,()=>{const t=(G.min-h.bitten)/60;say('',t<12?'Vết cắn tím bầm, rỉ máu đen.':t<48?'Gân xanh lan lên tới khuỷu tay. Người nóng ran.':'Bạn không còn cảm giác ở cánh tay nữa.',5000)},{kind:'look'})});
  return A}
function healthDraw(){const h=HL(),t=performance.now()/1000;
  // vệt máu trên sàn
  if(G.trail)for(const d of G.trail){if(d.sc!==G.sc)continue;const[a,b]=toScr(d.x,d.y);g.fillStyle='rgba(110,10,10,.55)';g.beginPath();g.ellipse(a,b,4*S,2*S,0,0,7);g.fill()}
  // sốt: viền nóng đập theo nhịp
  const fever=(h.sepsis?.5:0)+(h.bitten&&(G.min-h.bitten)/60>12?.6:0);
  if(fever>0){const k=fever*(.5+.5*Math.sin(t*2.2));const v=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.7);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,`rgba(160,90,0,${.35*k})`);g.fillStyle=v;g.fillRect(0,0,W,H)}}
// nhân vật ngả xanh theo độ nhiễm
const heroTint=()=>{const h=HL();if(!h.bitten)return'';const k=Math.min(1,(G.min-h.bitten)/60/BITE_HOURS);return` hue-rotate(${Math.round(k*60)}deg) saturate(${(1-k*.4).toFixed(2)})`};
