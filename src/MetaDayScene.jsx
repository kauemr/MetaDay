import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const microTextureCache = new Map();
function makeMicroMaps(T, seed = 1) {
  if (microTextureCache.has(seed)) return microTextureCache.get(seed);
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(size, size);
  let n = seed >>> 0;
  const rand = () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
  for (let i = 0; i < size * size; i++) {
    const v = 112 + Math.floor(rand() * 48);
    const p = i * 4;
    image.data[p] = image.data[p + 1] = image.data[p + 2] = v;
    image.data[p + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  const texture = new T.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.generateMipmaps = true;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.magFilter = T.LinearFilter;
  microTextureCache.set(seed, texture);
  return texture;
}
let materialSeed = 7;
const material=(T,color,roughness=.45,metalness=0)=>{
  const micro = makeMicroMaps(T, materialSeed++);
  return new T.MeshStandardMaterial({
    color, roughness, metalness,
    roughnessMap: micro,
    bumpMap: micro,
    bumpScale: .012,
    envMapIntensity: 1.15
  });
};
function add(T,parent,geometry,mat,pos,scale){const o=new T.Mesh(geometry,mat);if(pos)o.position.set(...pos);if(scale)o.scale.set(...scale);o.castShadow=false;o.receiveShadow=false;parent.add(o);return o}
function box(T,p,m,pos,size){return add(T,p,new T.BoxGeometry(...size),m,pos)}
function rod(T,p,m,a,b,r=.05){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),o=add(T,p,new T.CylinderGeometry(r,r,d.length(),24),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
function build(T,type,root,a){
 const M={green:material(T,'#36a86b',.3),dark:material(T,'#123d29'),mint:material(T,'#a6e8bd',.3),paper:material(T,'#edf4e9',.72),ink:material(T,'#47765a'),skin:material(T,'#d49a76'),hair:material(T,'#202923'),shirt:material(T,'#277b4d'),gold:material(T,'#d8b66a',.25,.55),white:material(T,'#f6fff8',.25),glass:new T.MeshPhysicalMaterial({color:'#d7fff4',roughness:.08,transmission:.72,transparent:true,opacity:.48,thickness:.35}),water:new T.MeshPhysicalMaterial({color:'#48c9bd',roughness:.1,transmission:.3,transparent:true,opacity:.8})};
 const floor=add(T,root,new T.CircleGeometry(2.8,64),material(T,'#10251a',.9),[0,-.05,0]);floor.rotation.x=-Math.PI/2;floor.castShadow=false;
 const S=new T.SphereGeometry(1,40,28);
 if(type==='hydration'){
  const person=new T.Group();root.add(person);add(T,person,new T.CapsuleGeometry(.55,.9,8,24),M.shirt,[-.55,1.02,0],[1,1,.72]);add(T,person,S,M.skin,[-.55,2.12,0],[.46,.55,.42]);add(T,person,S,M.hair,[-.57,2.43,-.04],[.48,.3,.43]);add(T,person,S,M.hair,[-.75,2.16,.38],[.04,.03,.025]);add(T,person,S,M.hair,[-.4,2.16,.38],[.04,.03,.025]);
  const arm=new T.Group();arm.position.set(-.06,1.65,.08);root.add(arm);a.arm=arm;rod(T,arm,M.skin,[0,0,0],[.58,-.22,.04],.14);add(T,arm,S,M.skin,[.6,-.23,.04],[.15,.13,.13]);const cup=new T.Group();cup.position.set(.72,-.34,.1);arm.add(cup);a.cup=cup;add(T,cup,new T.CylinderGeometry(.17,.14,.7,48,1,true),M.glass,[0,.08,0]);add(T,cup,new T.CylinderGeometry(.145,.125,.31,48),M.water,[0,-.1,0]);const rim=add(T,cup,new T.TorusGeometry(.17,.016,12,48),M.white,[0,.43,0]);rim.rotation.x=Math.PI/2;
 }else if(type==='habits'){
  const book=new T.Group();root.add(book);a.book=book;box(T,book,M.dark,[0,.1,0],[2.65,.16,1.95]);box(T,book,M.green,[0,.2,.02],[2.58,.08,1.91]);box(T,book,M.paper,[0,.27,.03],[2.4,.05,1.78]);for(let i=0;i<4;i++){const z=.62-i*.39;box(T,book,M.mint,[-.82,.32,z],[.17,.035,.17]);rod(T,book,M.green,[-.87,.35,z],[-.81,.35,z-.06],.018);rod(T,book,M.green,[-.81,.35,z-.06],[-.73,.35,z+.06],.018);box(T,book,M.ink,[.08,.32,z],[1.22-i*.08,.03,.05])}const page=new T.Group();page.position.set(0,.34,0);book.add(page);box(T,page,M.white,[.62,.02,0],[1.08,.025,1.5]);a.page=page;
 }else if(type==='goals'){
  add(T,root,new T.CylinderGeometry(1.5,1.65,.22,64),M.dark,[0,.15,0]);for(let i=0;i<4;i++)add(T,root,new T.CylinderGeometry(.75-i*.14,.8-i*.14,.12,64),i%2?M.dark:M.green,[0,.34+i*.12,0]);const target=new T.Group();target.position.set(0,1.35,.12);root.add(target);a.target=target;add(T,target,new T.TorusGeometry(.68,.09,20,72),M.mint);add(T,target,new T.TorusGeometry(.43,.08,20,72),M.green,[0,0,.03]);add(T,target,new T.TorusGeometry(.18,.07,20,72),M.gold,[0,0,.06]);rod(T,root,M.gold,[-1.25,2.3,.2],[-.22,1.55,.2],.045);add(T,root,new T.ConeGeometry(.13,.3,32),M.gold,[-.2,1.55,.2]).rotation.z=-Math.PI/4;
 }else if(type==='planner'){
  const board=new T.Group();board.position.set(0,1.12,0);board.rotation.z=-.06;root.add(board);a.board=board;box(T,board,M.dark,[0,0,0],[2.5,1.95,.18]);box(T,board,M.paper,[0,0,.12],[2.28,1.72,.05]);box(T,board,M.green,[0,.66,.16],[2.28,.34,.04]);for(let i=0;i<3;i++){const y=.3-i*.43;box(T,board,M.green,[-.82,y,.2],[.16,.16,.05]);box(T,board,M.ink,[.05,y,.2],[1.25-i*.12,.05,.04])}for(let i=0;i<3;i++)add(T,board,new T.TorusGeometry(.09,.025,10,24),M.gold,[-.72+i*.72,1.02,.02]);const clock=new T.Group();clock.position.set(1.35,-.68,.18);root.add(clock);a.clock=clock;add(T,clock,new T.CylinderGeometry(.35,.35,.09,48),M.dark);add(T,clock,new T.TorusGeometry(.31,.025,12,48),M.gold,[0,.05,0]);rod(T,clock,M.white,[0,.07,0],[0,.07,-.2],.018);rod(T,clock,M.white,[0,.07,0],[.17,.07,.03],.018);
 }else{
  const hs=[.55,.85,1.18,1.52,1.92];a.bars=[];hs.forEach((h,i)=>a.bars.push(add(T,root,new T.BoxGeometry(.34,h,.34),i===4?M.mint:M.green,[-1.25+i*.62,h/2,0])));const pts=hs.map((h,i)=>new T.Vector3(-1.25+i*.62,h+.16,.23));add(T,root,new T.TubeGeometry(new T.CatmullRomCurve3(pts),64,.035,10,false),M.gold);pts.forEach(p=>add(T,root,new T.SphereGeometry(.075,24,16),M.white,p.toArray()));
 }
}
export default function MetaDayScene({type='habits'}){const host=useRef(null);const[failed,setFailed]=useState(false);useEffect(()=>{let dead=false,renderer,scene,camera,observer,visibility,raf,root,a={},active=false,enter,leave;const el=host.current;if(!el)return;const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;(async()=>{try{const T=THREE;if(dead)return;scene=new T.Scene();camera=new T.PerspectiveCamera(34,1,.1,40);camera.position.set(0,2.65,7.6);camera.lookAt(0,1.1,0);renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;renderer.domElement.className='md-webgl-canvas';el.appendChild(renderer.domElement);const pmrem=new T.PMREMGenerator(renderer);const environment=new RoomEnvironment();scene.environment=pmrem.fromScene(environment,.04).texture;pmrem.dispose();scene.add(new T.HemisphereLight(0xffe8c7,0x17130d,1.05));const key=new T.DirectionalLight(0xffe3b2,3.1);key.position.set(-3.5,6,4.5);key.castShadow=true;key.shadow.camera.left=-4;key.shadow.camera.right=4;key.shadow.camera.top=4;key.shadow.camera.bottom=-4;key.shadow.mapSize.set(1024,1024);key.shadow.camera.near=.5;key.shadow.camera.far=18;key.shadow.bias=-.00012;key.shadow.normalBias=.025;key.shadow.radius=4;scene.add(key);const rim=new T.DirectionalLight(0xd9b36e,2.25);rim.position.set(4,3,-4);scene.add(rim);const fill=new T.PointLight(0xc9d9d2,4,9);fill.position.set(0,2.4,3);scene.add(fill);root=new T.Group();root.position.y=-.1;scene.add(root);build(T,type,root,a);const resize=()=>{const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};observer=new ResizeObserver(resize);observer.observe(el);resize();let visible=true,animating=false,lastTime=0;const render=()=>{if(!dead&&visible)renderer.render(scene,camera)};const schedule=()=>{if(!raf&&!dead&&visible)raf=requestAnimationFrame(tick)};const settle=()=>{animating=false;raf=0;render()};enter=()=>{active=true;if(!reduced){animating=true;schedule()}else render()};leave=()=>{active=false;if(!reduced){animating=true;schedule()}else render()};el.addEventListener('pointerenter',enter);el.addEventListener('pointerleave',leave);visibility=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;if(visible){render();if(active&&!reduced){animating=true;schedule()}}else{cancelAnimationFrame(raf);raf=0}}, {threshold:0.05});visibility.observe(el);const tick=ms=>{raf=0;if(dead||!visible)return;const dt=Math.min((ms-lastTime)/1000,.05);lastTime=ms;const ease=Math.min(1,dt*9);if(!reduced){const target=active?1:0;let moving=false;const approach=(obj,axis,value)=>{if(!obj)return;const next=obj[axis]+(value-obj[axis])*ease;obj[axis]=next;if(Math.abs(value-next)>.001)moving=true};approach(root.rotation,'y',active?.22:0);if(a.arm)approach(a.arm.rotation,'z',active?.95:0);if(a.cup){approach(a.cup.position,'y',active?.05:-.34);approach(a.cup.rotation,'z',active?-.12:0)}if(a.book)approach(a.book.rotation,'y',active?-.16:0);if(a.page)approach(a.page.rotation,'y',active?-.55:0);if(a.target)approach(a.target.rotation,'y',active?.18:0);if(a.board)approach(a.board.rotation,'y',active?-.13:0);if(a.clock){a.clock.rotation.y+=dt*.35;moving=active||moving}if(a.bars&&active){a.bars.forEach((b,i)=>{b.scale.y=1+Math.sin(ms*.001*1.5+i*.4)*.025;b.position.y=b.geometry.parameters.height*b.scale.y/2});moving=true}renderer.render(scene,camera);if(moving||active){raf=requestAnimationFrame(tick)}else settle()}else render()};render()}catch(err){console.error('MetaDay WebGL scene:',err);if(!dead)setFailed(true)}})();return()=>{dead=true;cancelAnimationFrame(raf);observer?.disconnect();visibility?.disconnect();if(enter)el.removeEventListener('pointerenter',enter);if(leave)el.removeEventListener('pointerleave',leave);if(scene)scene.traverse(o=>{o.geometry?.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())});renderer?.dispose();renderer?.domElement.remove()}},[type]);return <div ref={host} className={`md-scene md-scene-${type} md-webgl-scene`} data-scene={type} aria-hidden="true">{failed&&<div className="md-scene-fallback">Visual 3D indisponível neste navegador</div>}</div>}
