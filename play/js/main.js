'use strict';
/* ================= MÀN HÌNH ================= */
function scr(html,btn,fn){$('box').innerHTML=html+`<button class="go" id="goB">${btn}</button>`;$('scr').classList.remove('off');$('goB').onclick=()=>{ac();fn()}}
function closeScr(){$('scr').classList.add('off')}
const todayKey=()=>{const d=new Date();return`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`};
function startDaily(){const k=todayKey();newGame(+k,k)}
const bestOf=k=>{try{return +localStorage.getItem(k)||0}catch(e){return 0}};
function startScreen(){const b=bestOf('lob_best'),bd=bestOf('lob_best_'+todayKey());
  scr(`<h1>LÔ B · TẦNG 9</h1><p style="font-size:17px">Sài Gòn mất điện. Lửa từ tầng 7 đang bò lên. Không có đường thoát.<br><b>Bạn sống được bao lâu?</b></p>
  ${b?`<p class="dim">🏆 Kỷ lục của bạn: <b>${fmtLife(b)}</b></p>`:''}
  <details class="dim" style="margin-top:6px"><summary>Cách chơi</summary><ul>
  <li>Bấm đồ vật để làm, bấm sàn để đi. WASD + E trên máy tính.</li>
  <li>🤫 rón rén (C) · 🧹 đánh (F) · 🍾 ném chai dụ zombie (G) · 🎒 ba lô & 🛠️ chế đồ (B/V) · 📱 Zalo hàng xóm (Z).</li>
  <li>Lửa lan dần từng phòng, mỗi lần nhanh hơn. Mưa ít dần, đêm nào zombie cũng đông hơn. Gom nước, giữ bình cứu hỏa, trồng rau, dựng bồn hứng mưa — rồi sớm muộn cũng chết. Phá kỷ lục.</li></ul>
  <p style="font-size:11px">Nhân vật & zombie 3D: Quaternius (CC0). Sprite dự phòng: Universal LPC (CC-BY-SA 3.0 / GPL 3.0 / OGA-BY). Tiếng zombie: Darsycho, ianzazz (CC0). Chi tiết: spr/CREDITS.txt</p></details>`,'Bắt đầu',()=>newGame());
  const box=$('box'),mk=(txt,bg,fn)=>{const x=document.createElement('button');x.className='go';x.style.background=bg;x.innerHTML=txt;x.onclick=()=>{ac();fn()};box.appendChild(x)};
  mk(`🗓️ Thử thách hôm nay${bd?` <small style="font-weight:600">· kỷ lục ${fmtLife(bd)}</small>`:''}`,'#6a4a12',startDaily);
  let has=false;try{has=!!localStorage.getItem('lob_v2')}catch(e){}if(has)mk('Chơi tiếp ván đang dở','#2f4a3a',()=>load());}
if(new URLSearchParams(location.search).has('daily')){startDaily()}else startScreen();

resize();requestAnimationFrame(loop);
