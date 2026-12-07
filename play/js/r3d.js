/* ================= NHÂN VẬT 3D (Three.js) =================
   Giống cách Project Zomboid: nền vẽ 2D, nhân vật là mô hình 3D có khung xương, diễn hoạt thật.
   Mỗi nhân vật được vẽ riêng vào một canvas WebGL nhỏ rồi dán vào canvas 2D đúng chỗ, đúng thứ tự trước-sau,
   nên đèn pin, khói, bóng tối của game vẫn phủ lên nhân vật như cũ.
   Mô hình: Zombie Apocalypse Kit của Quaternius (CC0). */
import * as THREE from 'three';
import {GLTFLoader} from '../lib/GLTFLoader.js';
import {clone as skClone} from '../lib/SkeletonUtils.js';

const SIZE=384;                     // độ phân giải khung vẽ mỗi nhân vật
const VIEW=2.7;                     // khung nhìn (đơn vị thế giới)
const PITCH=0.5;                    // góc cúi camera (~29°) cho hợp góc nhìn các phòng
const MODELS={hero:'Characters_Matt',na:'Characters_Lis',walker:'Zombie_Basic',bloat:'Zombie_Chubby',shrieker:'Zombie_Basic',crawler:'Zombie_Ribcage'};
const WEAPONS=['Axe','Guitar','Knife','Pistol','Rifle','Shotgun','SMG','Spear','WoodenBat_Barbed','WoodenBat_Saw','Shoulder'];

let renderer,scene,cam,ready=false;const src={},ents={};
function init(){
  const c=document.createElement('canvas');c.width=c.height=SIZE;
  try{renderer=new THREE.WebGLRenderer({canvas:c,alpha:true,antialias:true,preserveDrawingBuffer:true})}catch(e){console.warn('Không có WebGL, dùng sprite 2D');return}
  renderer.setSize(SIZE,SIZE,false);renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
  scene=new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xdfe6ff,0x3a3328,1.6));
  const key=new THREE.DirectionalLight(0xfff1dc,2.2);key.position.set(-2,4,3);scene.add(key);
  const rim=new THREE.DirectionalLight(0x9fb8ff,1.2);rim.position.set(3,2,-3);scene.add(rim);
  cam=new THREE.OrthographicCamera(-VIEW/2,VIEW/2,VIEW/2,-VIEW/2,-20,20);
  cam.position.set(0,0.9+Math.sin(PITCH)*5,Math.cos(PITCH)*5);cam.lookAt(0,0.9,0);cam.updateMatrixWorld();
  // điểm bàn chân (0,0,0) rơi vào đâu trong khung vẽ
  const f=new THREE.Vector3(0,0,0).project(cam);R3D.footX=(f.x+1)/2*SIZE;R3D.footY=(1-f.y)/2*SIZE;
  const L=new GLTFLoader();let n=0;const keys=Object.keys(MODELS);
  keys.forEach(k=>L.load('m3d/'+MODELS[k]+'.glb',g=>{
    const box=new THREE.Box3().setFromObject(g.scene);src[k]={scene:g.scene,clips:g.animations,h:box.max.y-box.min.y};
    if(++n===keys.length){ready=true;R3D.ready=true}},undefined,e=>console.warn('Lỗi tải',k,e)));
  R3D.canvas=c}
function get(id,kind){let e=ents[id];if(e&&e.kind===kind)return e;
  const s=src[kind];const o=skClone(s.scene);
  o.traverse(c=>{if(c.isMesh){c.frustumCulled=false;if(WEAPONS.includes(c.name))c.visible=false;
    if(c.material){c.material=c.material.clone();c.material.roughness=1;c.material.metalness=0}}});
  const mixer=new THREE.AnimationMixer(o),acts={};for(const cl of s.clips)acts[cl.name]=mixer.clipAction(cl);
  const root=new THREE.Group();root.add(o);
  e=ents[id]={kind,root,o,mixer,acts,cur:null,yaw:0,t:performance.now(),weapon:null,h:s.h};return e}
function play(e,name,opt={}){const a=e.acts[name]||e.acts.Idle;if(e.cur===a&&!opt.restart){a.timeScale=opt.speed||1;return}
  a.reset();a.timeScale=opt.speed||1;a.setLoop(opt.once?THREE.LoopOnce:THREE.LoopRepeat,Infinity);a.clampWhenFinished=!!opt.once;
  if(e.cur)a.crossFadeFrom(e.cur,opt.fade??.18,false);a.play();e.cur=a}
function setWeapon(e,w){if(e.weapon===w)return;e.weapon=w;e.o.traverse(c=>{if(c.isMesh&&WEAPONS.includes(c.name))c.visible=c.name===w})}
const R3D=window.R3D={ready:false,
  /* vẽ một nhân vật: trả về false nếu chưa sẵn sàng (game sẽ dùng sprite cũ) */
  draw(g,id,kind,anim,opt,yaw,sx,sy,heightPx,filter){
    if(!ready||!src[kind])return false;const e=get(id,kind),now=performance.now(),dt=Math.min(.1,(now-e.t)/1000);e.t=now;
    play(e,anim,opt);setWeapon(e,opt.weapon||null);
    let d=yaw-e.yaw;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;e.yaw+=d*Math.min(1,dt*10);
    e.o.rotation.y=e.yaw;e.mixer.update(dt);
    scene.add(e.root);renderer.render(scene,cam);scene.remove(e.root);
    const scale=heightPx/(e.h/VIEW*SIZE);            // px màn hình trên mỗi px khung vẽ
    const w=SIZE*scale;g.save();g.filter=filter||'none';g.imageSmoothingEnabled=true;
    g.drawImage(R3D.canvas,sx-R3D.footX*scale,sy-R3D.footY*scale,w,w);g.restore();return true},
  forget(id){delete ents[id]}
};
init();
