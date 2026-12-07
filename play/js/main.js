'use strict';
/* ================= MÀN HÌNH ================= */
function scr(html,btn,fn){$('box').innerHTML=html+`<button class="go" id="goB">${btn}</button>`;$('scr').classList.remove('off');$('goB').onclick=()=>{ac();fn()}}
function closeScr(){$('scr').classList.add('off')}
scr(`<h1>LÔ B · TẦNG 9</h1><p><b>Sài Gòn mất điện. Bạn ở phòng 9.04.</b> Ít nước, ít đồ ăn, một bếp gas mini, 2 chai nước mắm rỗng. Ngoài hành lang có thứ đang đi lại. Ngày 3, tầng 7 sẽ cháy. Đường thoát nằm ở tầng 8 — và ai mở cửa cho bạn ở đó tùy vào cách bạn đối xử với hàng xóm.</p>
<ul><li><b>Mỗi ván mỗi khác</b>: lượng đồ, giờ cháy, số và loại zombie (trương phình, la hét, con bò…) đều xáo trộn. Bị cắn thì chỉ còn khoảng 3 ngày.</li><li><b>Bấm đồ vật</b> để hiện menu hành động, <b>bấm sàn</b> để đi. Phím: WASD đi, <b>E</b> tương tác.</li>
<li>Cửa sắt mở được bất cứ lúc nào. Ra ngoài thì lục nhà hàng xóm, tìm đường xuống cầu thang bộ.</li>
<li><b>Đánh</b>: F / 🧹. <b>Rón rén</b>: C / 🤫 — không tiếng bước, khó bị thấy, đánh lén ×3. <b>Ném chai</b>: G / 🍾 — tiếng vỡ dụ zombie đi chỗ khác.</li>
<li><b>Ba lô</b> 🎒 (B) và <b>Chế đồ</b> 🛠️ (V): carton Shopee bó tay chống cắn, giáo cán chổi, bẫy lon bia, bom chuông bằng điện thoại cũ, khẩu trang chống khói, đèn pin chế, chốt cửa inox, bình lọc nước.</li>
<li><b>Zalo</b> 📱 (Z): nhóm cư dân và tin nhắn riêng. Hàng xóm xin giúp, đổi đồ qua <b>giỏ thả dây ngoài cửa sổ</b>. Uy tín trong nhóm quyết định ai chịu giúp bạn.</li>
<li>Nhà chú Sáu 9.02 không khóa: chạy vào, dụ zombie theo, rồi <b>ra và đóng sập cửa</b> để nhốt chúng. Cho Minh 9.06 nước thì cậu ấy sẽ mở cửa cho bạn trốn.</li></ul>
<p class="dim" style="font-size:11.5px">Nhân vật & zombie: Universal LPC Spritesheet (CC-BY-SA 3.0 / GPL 3.0 / OGA-BY) — bluecarrot16, JaidynReiman, ElizaWy, BenCreating, Redshrike, wulax, makrohn, MrBeast, Durrani, Evert, TheraHedwig, MuffinElZangano. Chi tiết: spr/CREDITS.txt</p>`,'Bắt đầu',newGame);
{let has=false;try{has=!!localStorage.getItem('lob_v2')}catch(e){} if(has){const b=document.createElement('button');b.className='go';b.style.background='#2f4a3a';b.textContent='Chơi tiếp ván đang dở';b.onclick=()=>{ac();load()};$('box').appendChild(b)}
 if(location.hash==='#new'){}}

resize();requestAnimationFrame(loop);
