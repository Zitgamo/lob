'use strict';
/* ================= THẺ CHIA SẺ =================
   Chết hoặc thoát → vẽ một thẻ 1080×1350 từ khung hình cuối + câu chuyện của ván đó.
   Điện thoại: nút Chia sẻ mở thẳng Zalo/Facebook/TikTok (Web Share). Máy tính: tải ảnh + sao chép link. */
const GAME_URL='https://zitgamo.github.io/lob/';
let lastShot=null,cardBlob=null;
function snapShot(){try{window.NOUI=1;draw(performance.now()/1000);window.NOUI=0;
  // chỉ lấy vùng ảnh cảnh, bỏ viền đen hai bên
  const x0=Math.max(0,OX),y0=Math.max(0,OY),x1=Math.min(W,OX+1024*S),y1=Math.min(H,OY+1024*S);
  const c=document.createElement('canvas');c.width=(x1-x0)*dpr;c.height=(y1-y0)*dpr;c.getContext('2d').drawImage(cv,x0*dpr,y0*dpr,c.width,c.height,0,0,c.width,c.height);lastShot=c}catch(e){window.NOUI=0;lastShot=null}}
function storyLines(kind,why){
  const L=[];const k=kills(),st=G.stats||{};
  const minh=G.z.find(z=>z.name==='Minh');
  if(minh&&minh.dead)L.push('Đã tiễn Minh');else if(G.ev.minhGood)L.push('Đã cứu Minh');else if(G.ev.minhDone)L.push('Bỏ mặc Minh');
  {const r=zl().rep;if(r>=5)L.push(`Uy tín Zalo +${r}`);else if(r<=-5)L.push(`Bị nhóm Zalo ghét (${r})`);if(G.na)L.push('Thoát cùng bé Na');else if(G.ev.naHelped)L.push('Cứu bé Na');if(G.endRoute)L.push(G.endRoute==='balcony'?'Đu dây sang lô C':'Qua đám cháy tầng 7');else if(G.ev.naIgnored)L.push('Bỏ mặc bé Na')}
  if(HL().bitten)L.push('Bị cắn');
  if(k)L.push(`Hạ ${k} con`);if(st.trapped)L.push(`Nhốt ${st.trapped} con sau cửa`);if(st.crafted)L.push(`Chế ${st.crafted} món`);
  if(st.thrown)L.push(`Ném ${st.thrown} chai`);if(G.sealed)L.push('Dán kín cửa');if(G.wpn==='spear')L.push('Cầm giáo cán chổi');
  return L.slice(0,6)}
function wrap(c,text,maxW){const words=text.split(' '),lines=[];let ln='';for(const w of words){const t=ln?ln+' '+w:w;if(c.measureText(t).width>maxW&&ln){lines.push(ln);ln=w}else ln=t}if(ln)lines.push(ln);return lines}
async function makeCard(kind,why){
  try{await document.fonts.ready}catch(e){}
  const W2=1080,H2=1350,c=document.createElement('canvas');c.width=W2;c.height=H2;const x=c.getContext('2d');
  x.fillStyle='#070808';x.fillRect(0,0,W2,H2);
  // khung hình cuối, cắt vừa nửa trên
  if(lastShot){const sw=lastShot.width,sh=lastShot.height,tw=W2,th=780,sc=Math.max(tw/sw,th/sh),dw=sw*sc,dh=sh*sc;
    x.save();x.beginPath();x.rect(0,0,tw,th);x.clip();x.filter=kind==='die'?'grayscale(.55) contrast(1.15) brightness(.8)':'contrast(1.1) brightness(.9)';x.drawImage(lastShot,(tw-dw)/2,(th-dh)/2,dw,dh);x.filter='none';x.restore()}
  const fade=x.createLinearGradient(0,420,0,800);fade.addColorStop(0,'rgba(7,8,8,0)');fade.addColorStop(1,'rgba(7,8,8,1)');x.fillStyle=fade;x.fillRect(0,420,W2,380);
  if(kind==='die'){const v=x.createRadialGradient(W2/2,380,200,W2/2,380,760);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(110,0,0,.55)');x.fillStyle=v;x.fillRect(0,0,W2,800)}
  // logo
  x.font='900 64px "Be Vietnam Pro",system-ui';x.fillStyle='#e8dccb';x.shadowColor='rgba(0,0,0,.8)';x.shadowBlur=12;x.fillText('LÔ B',56,96);
  x.font='700 26px "Be Vietnam Pro",system-ui';x.fillStyle='#c9b9a6';x.fillText('TẦNG 9 · SÀI GÒN MẤT ĐIỆN',58,136);x.shadowBlur=0;
  // tiêu đề
  let y=860;x.font='900 72px "Be Vietnam Pro",system-ui';x.fillStyle=kind==='die'?'#ff5a46':'#9fe0b0';
  x.fillText('TÔI ĐÃ CHẾT',56,y);
  y+=58;x.font='600 38px "Be Vietnam Pro",system-ui';x.fillStyle='#ece6da';
  for(const ln of wrap(x,why,W2-112).slice(0,3)){x.fillText(ln,56,y);y+=50}
  // câu chuyện của ván
  y+=14;x.font='700 30px "Be Vietnam Pro",system-ui';
  const chips=[`⏱ Sống ${G.lifeTxt||fmtLife(aliveH())}`,G.daily?`Thử thách ${G.daily.slice(6)}/${G.daily.slice(4,6)}`:`Ván #${G.seed||'?'}`].concat(storyLines(kind,why));let cx=56;
  for(const ch of chips){const w=x.measureText(ch).width+36;if(cx+w>W2-56){cx=56;y+=62}
    x.fillStyle='rgba(255,255,255,.06)';x.strokeStyle='rgba(255,255,255,.18)';x.lineWidth=2;x.beginPath();x.roundRect?x.roundRect(cx,y-38,w,52,26):x.rect(cx,y-38,w,52);x.fill();x.stroke();
    x.fillStyle='#e9dcc8';x.fillText(ch,cx+18,y);cx+=w+12}
  // lời thách + link
  x.fillStyle='#b8382a';x.fillRect(0,H2-150,W2,150);
  x.font='900 44px "Be Vietnam Pro",system-ui';x.fillStyle='#fff';x.fillText(G.daily?'Thử thách hôm nay — bạn sống được bao lâu?':'Bạn sống được bao lâu?',56,H2-86);
  x.font='700 30px "Be Vietnam Pro",system-ui';x.fillStyle='#ffd9cf';x.fillText('zitgamo.github.io/lob · chơi miễn phí trên điện thoại',56,H2-38);
  return new Promise(r=>c.toBlob(b=>{cardBlob=b;r(c.toDataURL('image/jpeg',.85))},'image/jpeg',.9))}
async function shareCard(kind,why){
  const text=`Tôi sống được ${G.lifeTxt||''} ở LÔ B. ${why} Bạn sống được bao lâu?`+` ${G.daily?'Thử thách hôm nay':'Thử đúng ván này'}: ${GAME_URL}play/?${G.daily?'daily=1':'seed='+(G.seed||'')}`;
  try{if(cardBlob&&navigator.canShare){const f=new File([cardBlob],'lob-the-cua-toi.jpg',{type:'image/jpeg'});if(navigator.canShare({files:[f]})){await navigator.share({files:[f],text,title:'LÔ B'});return}}
    if(navigator.share){await navigator.share({text,url:GAME_URL,title:'LÔ B'});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text);say('','Đã sao chép lời mời + link. Dán vào Zalo/Facebook kèm ảnh vừa tải.',4000)}catch(e){}
  downloadCard()}
function downloadCard(){if(!cardBlob)return;const a=document.createElement('a');a.href=URL.createObjectURL(cardBlob);a.download='lob-the-cua-toi.jpg';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
// gắn vào màn hình kết thúc: ảnh xem trước + 2 nút
async function attachCard(kind,why){
  const box=$('box'),wrapEl=document.createElement('div');wrapEl.className='card';wrapEl.innerHTML='<div class="dim">Đang vẽ thẻ…</div>';
  box.insertBefore(wrapEl,$('goB'));
  const url=await makeCard(kind,why);
  wrapEl.innerHTML=`<img src="${url}" alt="Thẻ kết quả ván chơi LÔ B"><div class="cb"><button id="shB">📤 Chia sẻ thẻ</button><button id="dlB">⬇️ Tải ảnh</button></div>`;
  $('shB').onclick=()=>shareCard(kind,why);$('dlB').onclick=downloadCard}
