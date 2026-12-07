'use strict';
const cv=document.getElementById('cv'),g=cv.getContext('2d'),$=id=>document.getElementById(id);
const R=(a,b)=>a+Math.random()*(b-a),RI=(a,b)=>Math.floor(R(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)],cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const img=s=>{const i=new Image();i.src=s;return i};
const HERO=img('spr/hero.png'),ZOMB=img('spr/zombie.png'),CHAIR=img('chair.png'),PATCH=img('patch_chair.jpg');
const HM={walk:{y:0,n:9},idle:{y:256,n:2},sit:{y:512,n:3},thrust:{y:768,n:8},spellcast:{y:1024,n:7},emote:{y:1280,n:3},hurt:{y:1536,n:6}};
const ZM={walk:{y:0,n:9},idle:{y:256,n:2},slash:{y:512,n:6},hurt:{y:768,n:6}};
const ROW={up:0,left:1,down:2,right:3},DV={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};

/* ================= CẢNH =================
   Thêm cảnh: một mục SC + cửa nối (DOOR) + điểm vào (ENTRY) + hành động trong acts(). */
const lerpY=(y,y0,y1,a,b)=>lerp(a,b,cl((y-y0)/(y1-y0),0,1));
const rectWalk=rs=>({inW:(x,y)=>rs.some(([a,b,c,d])=>x>=a&&x<=c&&y>=b&&y<=d),
  clamp(x,y){if(this.inW(x,y))return[x,y];let best=null,bd=1e9;for(const[a,b,c,d]of rs){const px=cl(x,a,c),py=cl(y,b,d),dd=(px-x)**2+(py-y)**2;if(dd<bd){bd=dd;best=[px,py]}}return best}});
const hallL=y=>lerpY(y,688,1010,392,288),hallR=y=>lerpY(y,688,1010,702,772);
const SC={
 room:{n:'Phòng 9.04',im:img('room.jpg'),fr:[515,530,840,810],k:()=>3.4,dark:0,
   walk:rectWalk([[420,505,735,895],[225,745,420,895],[150,825,225,895]]),
   obj:[{id:'bed',n:'Giường có mùng',r:[160,450,420,740],st:[440,650]},
        {id:'ward',n:'Tủ quần áo',r:[205,265,410,470],st:[450,520]},
        {id:'win',n:'Cửa sổ song sắt',r:[430,225,710,500],st:[585,560]},
        {id:'door',n:'Cửa sắt ra hành lang',r:[710,265,845,515],st:[725,545]},
        {id:'chair',n:'Ghế',r:[570,430,645,550],st:[600,575]},
        {id:'stove',n:'Bàn bếp · can nước · quạt',r:[745,580,885,830],st:[725,740]},
        {id:'food',n:'Thùng đồ ăn',r:[745,470,865,570],st:[725,560]},
        {id:'phone',n:'Tủ đầu giường · điện thoại',r:[135,655,230,820],st:[245,800]}]},
 hall:{n:'Hành lang tầng 9',im:img('hall.jpg'),fr:[512,560,1024,960],k:y=>lerpY(y,688,1010,3.3,6.1),dark:.12,
   walk:{inW:(x,y)=>y>=688&&y<=1010&&x>=hallL(y)&&x<=hallR(y),clamp(x,y){const py=cl(y,688,1010);return[cl(x,hallL(py),hallR(py)),py]}},
   obj:[{id:'d904',n:'Cửa 9.04 · nhà mình',r:[195,375,262,650],st:[394,712]},
        {id:'d902',n:'Cửa 9.02 · nhà chú Sáu',r:[285,410,392,690],st:[420,700]},
        {id:'stair',n:'Cửa cầu thang bộ',r:[440,395,570,692],st:[505,700]},
        {id:'fridge',n:'Tủ lạnh chung',r:[683,480,752,722],st:[672,712]},
        {id:'bike',n:'Xe đạp của ai đó',r:[548,610,682,748],st:[612,760]},
        {id:'plants',n:'Chậu kiểng',r:[130,640,320,960],st:[332,900]},
        {id:'d906',n:'Cửa 9.06 · phòng Minh',r:[760,365,850,750],st:[716,790]}]},
 r902:{n:'Căn 9.02 · nhà chú Sáu',im:img('r902.jpg'),fr:[512,600,1024,900],k:()=>3.6,dark:.05,
   walk:rectWalk([[380,470,600,540],[585,500,800,560],[585,560,790,650],[700,650,860,830],[410,690,545,830],[545,780,700,830],[410,830,660,1010]]),
   obj:[{id:'exit',n:'Cửa ra hành lang',r:[430,955,660,1024],st:[540,965]},
        {id:'altar',n:'Tủ thờ · tủ sách',r:[190,170,345,500],st:[400,510]},
        {id:'tv',n:'Kệ TV',r:[380,340,550,505],st:[480,515]},
        {id:'cab',n:'Tủ chén',r:[860,600,1010,800],st:[842,720]},
        {id:'jar',n:'Khạp gạo',r:[945,790,1024,895],st:[850,805]},
        {id:'tools',n:'Bàn nước · hộp đồ nghề',r:[660,830,1000,1024],st:[640,905]},
        {id:'sofa',n:'Bộ sofa gỗ',r:[100,530,410,930],st:[430,760]}]},
 r906:{n:'Căn 9.06 · phòng Minh',im:img('r906.jpg'),fr:[512,600,1024,900],k:()=>3.9,dark:.05,
   walk:rectWalk([[230,650,800,1010],[100,810,240,1010]]),
   obj:[{id:'exit',n:'Cửa ra hành lang',r:[420,960,620,1024],st:[520,965]},
        {id:'desk',n:'Bàn học của Minh',r:[60,370,440,560],st:[330,662]},
        {id:'bed',n:'Giường',r:[400,290,820,640],st:[600,668]},
        {id:'shelf',n:'Kệ sách',r:[810,380,1005,760],st:[790,705]},
        {id:'drawer',n:'Tủ hồ sơ · máy in',r:[40,560,235,800],st:[252,790]}]},
};
const ENTRY={'hall>room':[725,560],'room>hall':[394,712],'hall>r902':[540,960],'r902>hall':[420,702],'hall>r906':[520,960],'r906>hall':[716,790]};
const DOOR={'room|hall':'d904','hall|room':'d904','r902|hall':'d902','hall|r902':'d902','r906|hall':'d906','hall|r906':'d906'};
// chỗ zombie đứng đập cửa, theo phía
const BANGPOS={'d904@hall':[400,720],'d902@hall':[425,705],'d906@hall':[712,785],'d902@r902':[540,975],'d906@r906':[520,975]};

let W=0,H=0,dpr=1,S=1,OX=0,OY=0;
function frame(){const[cx,cy,fw,fh]=SC[G?G.sc:'room'].fr;S=Math.min(W/fw,(H-40)/fh);OX=W/2-cx*S;OY=(H+30)/2-cy*S}
function resize(){dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;frame()}
addEventListener('resize',resize);
const toScr=(x,y)=>[OX+x*S,OY+y*S],toImg=(x,y)=>[(x-OX)/S,(y-OY)/S];

