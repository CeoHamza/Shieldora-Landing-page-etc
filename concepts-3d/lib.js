// Shared scene kit for the round 2 concepts: renderer setup, a 3D iPhone, cards, the shield.
import * as THREE from 'three';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
export {THREE};
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const ease=t=>t*t*(3-2*t);
export const seg=(p,a,b)=>ease(clamp((p-a)/(b-a)));
export const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

export function setup(canvas,fov=30){
  let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true})}
  catch(e){document.documentElement.classList.add('no-gl');return null}
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
  const scene=new THREE.Scene();
  scene.environment=new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture;
  const camera=new THREE.PerspectiveCamera(fov,1,.1,400);
  const key=new THREE.DirectionalLight(0xffffff,1.3);key.position.set(8,14,18);scene.add(key);
  const st={renderer,scene,camera,narrow:false,w:1,h:1,px:0,py:0};
  const size=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;st.w=w;st.h=h;
    renderer.setSize(w,h,false);camera.aspect=w/h;st.narrow=w/h<.85;camera.updateProjectionMatrix()};
  addEventListener('resize',size);size();
  let tx=0,ty=0;
  addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5}});
  st.tick=()=>{st.px+=(tx-st.px)*.06;st.py+=(ty-st.py)*.06};
  return st}

export function pinProgress(el){const r=el.getBoundingClientRect();return clamp(-r.top/Math.max(1,r.height-innerHeight))}

export function rr(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;
  s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);
  s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);
  s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);
  s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s}
function flat(w,h,r){const g=new THREE.ShapeGeometry(rr(w,h,r),16),uv=g.attributes.uv,p=g.attributes.position;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(p.getX(i)+w/2)/w,(p.getY(i)+h/2)/h);return g}

export function loadTex(url,st){return new Promise(res=>new THREE.TextureLoader().load(url,t=>{
  t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=st.renderer.capabilities.getMaxAnisotropy();res(t)}))}
export const loadImg=url=>new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.src=url});
export const fonts=()=>Promise.all(['600 30px Inter','400 28px Inter','500 28px Inter'].map(f=>document.fonts.load(f))).catch(()=>{});

// iPhone: metal frame with bevelled edges, glass front, screen texture, island, matte green back, camera bump
export const PW=7.2,PH=15.2;
export function makePhone(tex){
  const g=new THREE.Group(),R=1.3,D=.5,Z=D/2+.18;
  const body=new THREE.ExtrudeGeometry(rr(PW-.36,PH-.36,R-.18),{depth:D,bevelEnabled:true,bevelThickness:.18,bevelSize:.18,bevelSegments:6,curveSegments:20});
  body.translate(0,0,-D/2);
  g.add(new THREE.Mesh(body,new THREE.MeshStandardMaterial({color:0x56615b,metalness:1,roughness:.32})));
  const glass=new THREE.Mesh(flat(PW-.28,PH-.28,R-.14),new THREE.MeshStandardMaterial({color:0x050606,roughness:.12,metalness:.2}));glass.position.z=Z+.002;g.add(glass);
  const screen=new THREE.Mesh(flat(PW-.62,PH-.62,R-.31),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));screen.position.z=Z+.006;g.add(screen);
  const isl=new THREE.Mesh(flat(1.95,.56,.28),new THREE.MeshBasicMaterial({color:0x000000}));isl.position.set(0,PH/2-1.02,Z+.01);g.add(isl);
  const back=new THREE.Mesh(flat(PW-.28,PH-.28,R-.14),new THREE.MeshStandardMaterial({color:0x1d3528,roughness:.55,metalness:.3}));back.rotation.y=Math.PI;back.position.z=-Z-.002;g.add(back);
  const bumpG=new THREE.ExtrudeGeometry(rr(3.1,3.1,.85),{depth:.1,bevelEnabled:true,bevelThickness:.06,bevelSize:.06,bevelSegments:3});
  const bump=new THREE.Mesh(bumpG,new THREE.MeshStandardMaterial({color:0x223d2e,roughness:.4,metalness:.4}));bump.rotation.y=Math.PI;bump.position.set(1.65,PH/2-2.1,-Z);g.add(bump);
  const lensM=new THREE.MeshStandardMaterial({color:0x0a0d0c,roughness:.15,metalness:.9}),ringM=new THREE.MeshStandardMaterial({color:0x6b766f,roughness:.3,metalness:1});
  [[2.35,PH/2-1.4],[2.35,PH/2-2.8],[.98,PH/2-2.1]].forEach(([x,y])=>{
    const r=new THREE.Mesh(new THREE.CylinderGeometry(.58,.58,.14,32),ringM);r.rotation.x=Math.PI/2;r.position.set(x,y,-Z-.2);g.add(r);
    const l=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.16,32),lensM);l.rotation.x=Math.PI/2;l.position.set(x,y,-Z-.22);g.add(l)});
  g.userData.screen=screen;return g}

// Flat rounded card with a canvas texture. draw(ctx,w,h) paints the whole face.
export function makeCard(w,h,r,draw,ppu=110){
  const c=document.createElement('canvas');c.width=Math.round(w*ppu);c.height=Math.round(h*ppu);
  draw(c.getContext('2d'),c.width,c.height);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  return new THREE.Mesh(flat(w,h,r),new THREE.MeshBasicMaterial({map:t,toneMapped:false,transparent:true,side:THREE.DoubleSide}))}

function wrap(ctx,text,max){const out=[];let line='';for(const w of text.split(' ')){const t=line?line+' '+w:w;
  if(ctx.measureText(t).width>max&&line){out.push(line);line=w}else line=t}out.push(line);return out}

// Notification banner, same wording as the app's alerts
export function noteCard(icon,title,time,body){
  const card=makeCard(7.6,2.15,.5,(x,w,h)=>{
    x.fillStyle='#FAFAF8';x.fillRect(0,0,w,h);
    x.save();x.beginPath();x.roundRect(30,34,84,84,20);x.clip();x.drawImage(icon,30,34,84,84);x.restore();
    x.fillStyle='#16261F';x.font='600 30px Inter, sans-serif';x.textBaseline='alphabetic';x.fillText(title,138,70);
    x.fillStyle='#5A6761';x.font='400 26px Inter, sans-serif';x.textAlign='right';x.fillText(time,w-30,70);x.textAlign='left';
    x.fillStyle='#2b3632';x.font='400 28px Inter, sans-serif';
    wrap(x,body,w-170).slice(0,2).forEach((l,i)=>x.fillText(l,138,114+i*38))});
  const sh=makeShadow(9.6,4.2,.34);sh.rotation.x=0;sh.position.set(0,-.45,-.06);card.add(sh);card.userData.shadow=sh;return card}

// Soft contact shadow under an object
export function makeShadow(w,h,alpha=.3){
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,`rgba(10,20,15,${alpha})`);g.addColorStop(1,'rgba(10,20,15,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,toneMapped:false}));
  m.rotation.x=-Math.PI/2;return m}

// The Shieldora shield from the logo path, extruded
export function makeShield(){
  const P=(x,y)=>new THREE.Vector2(x-12,11.5-y);
  const shape=k=>{const s=new THREE.Shape(),p=(x,y)=>{const v=P(x,y);return [v.x*k,v.y*k]};
    s.moveTo(...p(12,2.2));s.lineTo(...p(3.8,5.4));s.lineTo(...p(3.8,11.4));
    s.bezierCurveTo(...p(3.8,16),...p(7,19.3),...p(12,20.8));s.bezierCurveTo(...p(17,19.3),...p(20.2,16),...p(20.2,11.4));
    s.lineTo(...p(20.2,5.4));s.lineTo(...p(12,2.2));return s};
  const g=new THREE.Group();
  const green=new THREE.MeshPhysicalMaterial({color:0x1d5634,metalness:.35,roughness:.42,clearcoat:.8,clearcoatRoughness:.3});
  const gold=new THREE.MeshPhysicalMaterial({color:0xdcb978,metalness:1,roughness:.28});
  const white=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.35});
  const b=new THREE.ExtrudeGeometry(shape(1),{depth:2.4,bevelEnabled:true,bevelThickness:.5,bevelSize:.35,bevelSegments:6,curveSegments:40});b.translate(0,0,-1.2);g.add(new THREE.Mesh(b,green));
  const r=new THREE.ExtrudeGeometry(shape(1.1),{depth:1.6,bevelEnabled:true,bevelThickness:.3,bevelSize:.25,bevelSegments:4,curveSegments:40});r.translate(0,0,-1.4);g.add(new THREE.Mesh(r,gold));
  const pts=[P(8.2,12.1),P(10.8,14.7),P(15.8,9.5)].map(v=>new THREE.Vector3(v.x,v.y,1.85));
  const path=new THREE.CurvePath();path.add(new THREE.LineCurve3(pts[0],pts[1]));path.add(new THREE.LineCurve3(pts[1],pts[2]));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(path,64,.62,20,false),white));
  pts.forEach(p=>{const s=new THREE.Mesh(new THREE.SphereGeometry(.62,24,16),white);s.position.copy(p);g.add(s)});
  return g}

// Place an HTML element at a 3D point
const _v=new THREE.Vector3();
export function place(el,st,x,y,z){_v.set(x,y,z).project(st.camera);
  el.style.transform=`translate(-50%,-50%) translate(${(_v.x*.5+.5)*st.w}px,${(-_v.y*.5+.5)*st.h}px)`;
  el.style.visibility=_v.z<1?'visible':'hidden'}

// Show the chapter whose index matches
export function chapters(els,i){els.forEach((e,k)=>e.classList.toggle('on',k===i))}
