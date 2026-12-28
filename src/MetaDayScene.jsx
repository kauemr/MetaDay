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
  const micro = makeMicroMaps(T, materialSeed++ % 8);
  return new T.MeshStandardMaterial({
    color, roughness, metalness,
    roughnessMap: micro,
    bumpMap: micro,
    bumpScale: .012,
    envMapIntensity: 1.15
  });
};
function add(T,parent,geometry,mat,pos,scale){const o=new T.Mesh(geometry,mat);if(pos)o.position.set(...pos);if(scale)o.scale.set(...scale);o.castShadow=!(mat?.transparent && mat.opacity < .95);o.receiveShadow=true;parent.add(o);return o}
function box(T,p,m,pos,size){return add(T,p,new T.BoxGeometry(...size),m,pos)}
function rod(T,p,m,a,b,r=.05){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),o=add(T,p,new T.CylinderGeometry(r,r,d.length(),24),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
function build(T,type,root,a){
 const M={green:material(T,'#b49661',.3),dark:material(T,'#2a251d'),mint:material(T,'#e0d2b6',.3),paper:material(T,'#e6dcc8',.72),ink:material(T,'#776b55'),skin:material(T,'#d49a76'),hair:material(T,'#202923'),shirt:material(T,'#3b342a'),gold:material(T,'#d8b66a',.25,.55),white:material(T,'#f4eee2',.25),glass:new T.MeshPhysicalMaterial({color:'#e1e5df',roughness:.08,transmission:.72,transparent:true,opacity:.48,thickness:.35}),water:new T.MeshPhysicalMaterial({color:'#cbbf9f',roughness:.1,transmission:.3,transparent:true,opacity:.8})};
 const floor=add(T,root,new T.CircleGeometry(2.8,64),material(T,'#241f17',.9),[0,-.05,0]);floor.rotation.x=-Math.PI/2;floor.castShadow=false;
 const S=new T.SphereGeometry(1,40,28);
 if(type==='hydration'){
  // A refined still-life composition: a glass of water, a floating droplet and quiet ripples.
  const glassGroup=new T.Group();glassGroup.position.set(-.12,-.3,0);glassGroup.scale.set(1.12,1.12,1.12);root.add(glassGroup);a.glassGroup=glassGroup;
  const glassMat=new T.MeshPhysicalMaterial({color:'#e2e5dc',roughness:.1,metalness:0,transmission:.88,transparent:true,opacity:.42,thickness:.42,ior:1.32,envMapIntensity:1.35,clearcoat:.35,clearcoatRoughness:.12});
  const waterMat=new T.MeshPhysicalMaterial({color:'#a9bcae',roughness:.12,metalness:.015,transmission:.48,transparent:true,opacity:.72,thickness:.24,ior:1.33,envMapIntensity:1.2});
  const glassBody=add(T,glassGroup,new T.CylinderGeometry(.355,.315,1.42,96,1,true),glassMat,[0,.96,0]);
  glassBody.castShadow=false;
  add(T,glassGroup,new T.CylinderGeometry(.318,.318,.045,64),glassMat,[0,.25,0]);
  const foot=add(T,glassGroup,new T.TorusGeometry(.305,.018,12,72),glassMat,[0,.275,0]);foot.rotation.x=Math.PI/2;
  const waterLevel=add(T,glassGroup,new T.CylinderGeometry(.292,.276,.78,72),waterMat,[0,.72,0]);
  waterLevel.castShadow=false;
  const surface=add(T,glassGroup,new T.CircleGeometry(.291,72),waterMat,[0,1.115,0]);surface.rotation.x=-Math.PI/2;surface.castShadow=false;
  const rim=add(T,glassGroup,new T.TorusGeometry(.355,.012,14,96),glassMat,[0,1.67,0]);rim.rotation.x=Math.PI/2;
  const waterline=add(T,glassGroup,new T.TorusGeometry(.292,.006,10,72),M.gold,[0,1.115,0]);waterline.rotation.x=Math.PI/2;
  // Tiny measurement strokes are etched into the front of the glass.
  for(let i=0;i<4;i++){
    const mark=add(T,glassGroup,new T.BoxGeometry(i===3?.075:.052,.009,.008),M.gold,[.205,.48+i*.2,.264]);
    mark.castShadow=false;
  }
  // Two restrained concentric ripples ground the object without introducing a platform.
  const rippleA=add(T,root,new T.TorusGeometry(.72,.009,10,96),M.gold,[0,-.025,0]);rippleA.rotation.x=Math.PI/2;
  const rippleB=add(T,root,new T.TorusGeometry(1.02,.006,8,96),M.ink,[0,-.025,0]);rippleB.rotation.x=Math.PI/2;
  a.ripples=[rippleA,rippleB];
  const dropShape=[[0,0],[.035,.045],[.075,.13],[.105,.23],[.082,.32],[.042,.39],[0,.42]].map(([r,y])=>new T.Vector2(r,y));
  const dropMat=new T.MeshPhysicalMaterial({color:'#c7d6c9',roughness:.1,metalness:0,transmission:.72,transparent:true,opacity:.72,thickness:.15,envMapIntensity:1.1});
  const drop=add(T,root,new T.LatheGeometry(dropShape,40),dropMat,[.78,1.32,.12],[.78,.78,.78]);a.waterDrop=drop;
  const smallDrop=add(T,root,new T.LatheGeometry(dropShape,32),dropMat,[-.72,.88,-.06],[.34,.34,.34]);
  smallDrop.rotation.z=-.38;
 }else if(type==='habits'){
  const book=new T.Group();root.add(book);a.book=book;box(T,book,M.dark,[0,.1,0],[2.65,.16,1.95]);box(T,book,M.green,[0,.2,.02],[2.58,.08,1.91]);box(T,book,M.paper,[0,.27,.03],[2.4,.05,1.78]);for(let i=0;i<4;i++){const z=.62-i*.39;box(T,book,M.mint,[-.82,.32,z],[.17,.035,.17]);rod(T,book,M.green,[-.87,.35,z],[-.81,.35,z-.06],.018);rod(T,book,M.green,[-.81,.35,z-.06],[-.73,.35,z+.06],.018);box(T,book,M.ink,[.08,.32,z],[1.22-i*.08,.03,.05])}const page=new T.Group();page.position.set(0,.34,0);book.add(page);box(T,page,M.white,[.62,.02,0],[1.08,.025,1.5]);a.page=page;
 }else if(type==='goals'){
  // A sequence of tangible milestones replaces the literal arrow-and-target metaphor.
  const milestones=new T.Group();root.add(milestones);a.milestones=milestones;
  const pathPoints=[new T.Vector3(-1.05,.48,.02),new T.Vector3(-.35,.83,.02),new T.Vector3(.35,1.18,.02),new T.Vector3(1.02,1.53,.02)];
  const path=new T.CatmullRomCurve3(pathPoints);
  add(T,milestones,new T.TubeGeometry(path,64,.018,10,false),M.gold);
  const levels=[.62,1.04,1.46];
  levels.forEach((y,i)=>{
    const card=new T.Group();card.position.set(-.78+i*.78,y,.06);card.rotation.z=-.08;milestones.add(card);
    add(T,card,new T.BoxGeometry(.82,.3,.12),M.dark,[0,0,0]);
    add(T,card,new T.BoxGeometry(.78,.26,.035),M.green,[0,.012,.078]);
    add(T,card,new T.CylinderGeometry(.055,.055,.025,32),M.gold,[-.29,.012,.103]);
    add(T,card,new T.BoxGeometry(.34-i*.035,.025,.018),M.paper,[.075,.035,.105]);
    add(T,card,new T.BoxGeometry(.22,.018,.018),M.mint,[.015,-.045,.105]);
  });
  add(T,milestones,new T.SphereGeometry(.075,32,24),M.gold,[1.08,1.62,.1]);
  add(T,milestones,new T.TorusGeometry(.12,.012,12,40),M.mint,[1.08,1.62,.08]);
 }else if(type==='planner'){
  const board=new T.Group();board.position.set(0,1.12,0);board.rotation.z=-.06;root.add(board);a.board=board;box(T,board,M.dark,[0,0,0],[2.5,1.95,.18]);box(T,board,M.paper,[0,0,.12],[2.28,1.72,.05]);box(T,board,M.green,[0,.66,.16],[2.28,.34,.04]);for(let i=0;i<3;i++){const y=.3-i*.43;box(T,board,M.green,[-.82,y,.2],[.16,.16,.05]);box(T,board,M.ink,[.05,y,.2],[1.25-i*.12,.05,.04])}for(let i=0;i<3;i++)add(T,board,new T.TorusGeometry(.09,.025,10,24),M.gold,[-.72+i*.72,1.02,.02]);const clock=new T.Group();clock.position.set(1.35,-.68,.18);root.add(clock);a.clock=clock;add(T,clock,new T.CylinderGeometry(.35,.35,.09,48),M.dark);add(T,clock,new T.TorusGeometry(.31,.025,12,48),M.gold,[0,.05,0]);rod(T,clock,M.white,[0,.07,0],[0,.07,-.2],.018);rod(T,clock,M.white,[0,.07,0],[.17,.07,.03],.018);
 }else{
  const hs=[.55,.85,1.18,1.52,1.92];a.bars=[];hs.forEach((h,i)=>a.bars.push(add(T,root,new T.BoxGeometry(.34,h,.34),i===4?M.mint:M.green,[-1.25+i*.62,h/2,0])));const pts=hs.map((h,i)=>new T.Vector3(-1.25+i*.62,h+.16,.23));add(T,root,new T.TubeGeometry(new T.CatmullRomCurve3(pts),64,.035,10,false),M.gold);pts.forEach(p=>add(T,root,new T.SphereGeometry(.075,24,16),M.white,p.toArray()));
 }
}
export default function MetaDayScene({type='habits'}){const host=useRef(null);const[failed,setFailed]=useState(false);useEffect(()=>{let dead=false,renderer,scene,camera,observer,visibility,raf,root,a={},active=false,enter,leave,environment,environmentTarget,pmrem;const el=host.current;if(!el)return;const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;(async()=>{try{const T=THREE;if(dead)return;scene=new T.Scene();camera=new T.PerspectiveCamera(34,1,.1,40);camera.position.set(0,2.65,7.6);camera.lookAt(0,1.1,0);renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;renderer.domElement.className='md-webgl-canvas';el.appendChild(renderer.domElement);pmrem=new T.PMREMGenerator(renderer);environment=new RoomEnvironment();environmentTarget=pmrem.fromScene(environment,.04);scene.environment=environmentTarget.texture;pmrem.dispose();pmrem=null;scene.add(new T.HemisphereLight(0xffe8c7,0x17130d,1.05));const key=new T.DirectionalLight(0xffe3b2,3.1);key.position.set(-3.5,6,4.5);key.castShadow=true;key.shadow.camera.left=-4;key.shadow.camera.right=4;key.shadow.camera.top=4;key.shadow.camera.bottom=-4;key.shadow.mapSize.set(1024,1024);key.shadow.camera.near=.5;key.shadow.camera.far=18;key.shadow.bias=-.00012;key.shadow.normalBias=.025;key.shadow.radius=4;scene.add(key);const rim=new T.DirectionalLight(0xd9b36e,2.25);rim.position.set(4,3,-4);scene.add(rim);const fill=new T.PointLight(0xd8c6a5,4,9);fill.position.set(0,2.4,3);scene.add(fill);root=new T.Group();root.position.y=-.1;scene.add(root);build(T,type,root,a);const resize=()=>{const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};observer=new ResizeObserver(resize);observer.observe(el);resize();let visible=true,animating=false,lastTime=0;const render=()=>{if(!dead&&visible)renderer.render(scene,camera)};const schedule=()=>{if(!raf&&!dead&&visible)raf=requestAnimationFrame(tick)};const settle=()=>{animating=false;raf=0;render()};enter=()=>{active=true;if(!reduced){animating=true;schedule()}else render()};leave=()=>{active=false;if(!reduced){animating=true;schedule()}else render()};el.addEventListener('pointerenter',enter);el.addEventListener('pointerleave',leave);visibility=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;if(visible){render();if(active&&!reduced){animating=true;schedule()}}else{cancelAnimationFrame(raf);raf=0}}, {threshold:0.05});visibility.observe(el);const tick=ms=>{raf=0;if(dead||!visible)return;const dt=Math.min((ms-lastTime)/1000,.05);lastTime=ms;const ease=Math.min(1,dt*9);if(!reduced){const target=active?1:0;let moving=false;const approach=(obj,axis,value)=>{if(!obj)return;const next=obj[axis]+(value-obj[axis])*ease;obj[axis]=next;if(Math.abs(value-next)>.001)moving=true};approach(root.rotation,'y',active?.22:0);if(a.glassGroup)approach(a.glassGroup.rotation,'z',active?-.018:0);if(a.waterDrop)approach(a.waterDrop.position,'y',active?1.52:1.32);if(a.ripples){a.ripples.forEach((ring,i)=>{const targetScale=active?1.08+i*.06:1;const scale=ring.scale.x+(targetScale-ring.scale.x)*ease;if(Math.abs(targetScale-scale)>.001)moving=true;ring.scale.set(scale,scale,1)})}if(a.book)approach(a.book.rotation,'y',active?-.16:0);if(a.page)approach(a.page.rotation,'y',active?-.55:0);if(a.milestones)approach(a.milestones.rotation,'y',active?-.09:0);if(a.board)approach(a.board.rotation,'y',active?-.13:0);if(a.clock)approach(a.clock.rotation,'y',active?-.12:0);if(a.bars){a.bars.forEach(b=>{const next=b.scale.y+( (active?1.035:1)-b.scale.y)*ease;if(Math.abs(next-b.scale.y)>.001)moving=true;b.scale.y=next;b.position.y=b.geometry.parameters.height*next/2})}renderer.render(scene,camera);if(moving){raf=requestAnimationFrame(tick)}else settle()}else render()};render()}catch(err){console.error('MetaDay WebGL scene:',err);if(!dead)setFailed(true)}})();return()=>{dead=true;cancelAnimationFrame(raf);observer?.disconnect();visibility?.disconnect();if(enter)el.removeEventListener('pointerenter',enter);if(leave)el.removeEventListener('pointerleave',leave);if(scene)scene.traverse(o=>{o.geometry?.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())});environment?.traverse(o=>{o.geometry?.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())});environmentTarget?.dispose();pmrem?.dispose();renderer?.dispose();renderer?.domElement.remove()}},[type]);return <div ref={host} className={`md-scene md-scene-${type} md-webgl-scene`} data-scene={type} aria-hidden="true">{failed&&<div className="md-scene-fallback">Visual 3D indisponível neste navegador</div>}</div>}
