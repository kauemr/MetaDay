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
  // A quieter, more anatomical seated figure: tapered forms and restrained facial details.
  const skin=new T.MeshPhysicalMaterial({color:'#b98263',roughness:.58,metalness:0,clearcoat:.035,clearcoatRoughness:.82,envMapIntensity:.7});
  const skinLight=new T.MeshPhysicalMaterial({color:'#c99170',roughness:.55,metalness:0,clearcoat:.035,clearcoatRoughness:.8,envMapIntensity:.72});
  const fabric=new T.MeshPhysicalMaterial({color:'#34302a',roughness:.82,metalness:0,sheen:.18,sheenRoughness:.92,envMapIntensity:.5});
  const trim=new T.MeshStandardMaterial({color:'#27221b',roughness:.86});
  const hair=new T.MeshStandardMaterial({color:'#201c19',roughness:.62});
  const eye=new T.MeshStandardMaterial({color:'#30251f',roughness:.48});
  const eyeWhite=new T.MeshStandardMaterial({color:'#d8d0c3',roughness:.52});
  const mouth=new T.MeshStandardMaterial({color:'#754b40',roughness:.72});
  const person=new T.Group();root.add(person);
  // Tailored torso with a natural shoulder-to-waist taper.
  const torsoProfile=[[.22,0],[.31,.08],[.36,.25],[.39,.53],[.46,.82],[.49,1.02],[.42,1.18],[.28,1.25]].map(([r,y])=>new T.Vector2(r,y));
  add(T,person,new T.LatheGeometry(torsoProfile,64),fabric,[-.55,.42,0],[1.08,1,.78]);
  add(T,person,new T.CylinderGeometry(.135,.16,.25,40),skin,[-.55,1.68,0],[1,1,.92]);
  const collar=add(T,person,new T.TorusGeometry(.205,.024,12,56),trim,[-.55,1.62,0]);collar.rotation.x=Math.PI/2;
  // Neckline and understated garment seams.
  const seam=new T.CatmullRomCurve3([new T.Vector3(-.84,1.42,.23),new T.Vector3(-.8,1.12,.29),new T.Vector3(-.79,.78,.26)]);
  add(T,person,new T.TubeGeometry(seam,32,.006,8,false),trim);
  const head=new T.Group();head.position.set(-.55,2.15,0);person.add(head);
  const headGeometry=new T.SphereGeometry(1,64,48);
  const hp=headGeometry.attributes.position;
  for(let i=0;i<hp.count;i++){
    const y=hp.getY(i),x=hp.getX(i),z=hp.getZ(i);
    const jaw=y<-.05?1-Math.min(.18,(-y-.05)*.22):1;
    hp.setXYZ(i,x*jaw,y,z*(1+Math.max(0,y)*.035));
  }
  headGeometry.computeVertexNormals();
  add(T,head,headGeometry,skin,[0,0,0],[.365,.47,.33]);
  // Facial features are deliberately small and integrated rather than toy-like.
  [-1,1].forEach(side=>{
    add(T,head,new T.SphereGeometry(1,24,16),skinLight,[side*.365,-.015,0],[.055,.09,.06]);
    add(T,head,new T.SphereGeometry(1,24,16),eyeWhite,[side*.132,.045,.305],[.031,.021,.012]);
    add(T,head,new T.SphereGeometry(1,20,14),eye,[side*.132,.043,.318],[.014,.018,.009]);
    rod(T,head,hair,[side*.19,.105,.306],[side*.075,.12,.322],.009);
  });
  add(T,head,new T.SphereGeometry(1,20,14),skinLight,[0,-.045,.326],[.025,.065,.026]);
  const mouthCurve=new T.CatmullRomCurve3([new T.Vector3(-.045,-.205,.298),new T.Vector3(0,-.212,.312),new T.Vector3(.045,-.205,.298)]);
  add(T,head,new T.TubeGeometry(mouthCurve,16,.006,8,false),mouth);
  // Hair cap with a clean silhouette and a few fine locks.
  add(T,head,new T.SphereGeometry(.385,48,32,0,Math.PI*2,0,Math.PI*.62),hair,[0,.17,-.015],[1,1,.98]);
  const lockCurve=new T.CatmullRomCurve3([new T.Vector3(-.3,.22,.12),new T.Vector3(-.19,.34,.19),new T.Vector3(-.04,.36,.2),new T.Vector3(.1,.3,.18)]);
  add(T,head,new T.TubeGeometry(lockCurve,24,.018,10,false),hair);
  // Far arm rests beside the body, using tapered segments with small blended joints.
  rod(T,person,skin,[-.91,1.55,-.07],[-1.08,1.08,-.07],.082);
  add(T,person,new T.SphereGeometry(1,24,16),skin,[-1.08,1.08,-.07],[.078,.085,.075]);
  rod(T,person,skin,[-1.08,1.08,-.07],[-1.02,.72,-.07],.068);
  add(T,person,new T.SphereGeometry(1,24,16),skin,[-1.02,.68,-.07],[.075,.095,.07]);
  // The near arm is a single articulated group: shoulder, elbow, wrist and hand move together.
  const arm=new T.Group();arm.position.set(-.8,1.72,.16);root.add(arm);a.arm=arm;
  rod(T,arm,skin,[0,0,0],[.27,-.1,0],.105);
  add(T,arm,new T.SphereGeometry(1,24,16),skin,[.27,-.1,0],[.096,.095,.09]);
  rod(T,arm,skin,[.27,-.1,0],[.42,-.32,.02],.074);
  const cup=new T.Group();cup.position.set(.42,-.32,.1);arm.add(cup);a.cup=cup;
  const glass=new T.MeshPhysicalMaterial({color:'#d9e7df',roughness:.12,metalness:0,transmission:.82,transparent:true,opacity:.34,thickness:.42,ior:1.32,envMapIntensity:1.2});
  const water=new T.MeshPhysicalMaterial({color:'#8ebbb0',roughness:.16,metalness:0,transmission:.35,transparent:true,opacity:.62,thickness:.18,envMapIntensity:.9});
  add(T,cup,new T.CylinderGeometry(.142,.12,.58,64,1,true),glass,[0,.015,0]);
  add(T,cup,new T.CylinderGeometry(.12,.115,.014,48),glass,[0,-.278,0]);
  add(T,cup,new T.CylinderGeometry(.117,.113,.19,48),water,[0,-.16,0]);
  const waterSurface=add(T,cup,new T.CircleGeometry(.116,48),water,[0,-.06,0]);waterSurface.rotation.x=-Math.PI/2;
  const rim=add(T,cup,new T.TorusGeometry(.142,.009,12,64),glass,[0,.307,0]);rim.rotation.x=Math.PI/2;
  // Palm and individually tapered fingers sit in front of the glass.
  add(T,cup,new T.SphereGeometry(1,28,20),skinLight,[-.105,-.13,.145],[.085,.12,.065]);
  for(let i=0;i<3;i++){
    const x=-.045+i*.052;
    rod(T,cup,skinLight,[x,-.09,.196],[x+.008,-.235,.194],.018);
  }
  rod(T,cup,skinLight,[-.18,-.12,.13],[-.125,-.205,.19],.022);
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
export default function MetaDayScene({type='habits'}){const host=useRef(null);const[failed,setFailed]=useState(false);useEffect(()=>{let dead=false,renderer,scene,camera,observer,visibility,raf,root,a={},active=false,enter,leave,environment,environmentTarget,pmrem;const el=host.current;if(!el)return;const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;(async()=>{try{const T=THREE;if(dead)return;scene=new T.Scene();camera=new T.PerspectiveCamera(34,1,.1,40);camera.position.set(0,2.65,7.6);camera.lookAt(0,1.1,0);renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.25));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;renderer.domElement.className='md-webgl-canvas';el.appendChild(renderer.domElement);pmrem=new T.PMREMGenerator(renderer);environment=new RoomEnvironment();environmentTarget=pmrem.fromScene(environment,.04);scene.environment=environmentTarget.texture;pmrem.dispose();pmrem=null;scene.add(new T.HemisphereLight(0xffe8c7,0x17130d,1.05));const key=new T.DirectionalLight(0xffe3b2,3.1);key.position.set(-3.5,6,4.5);key.castShadow=true;key.shadow.camera.left=-4;key.shadow.camera.right=4;key.shadow.camera.top=4;key.shadow.camera.bottom=-4;key.shadow.mapSize.set(1024,1024);key.shadow.camera.near=.5;key.shadow.camera.far=18;key.shadow.bias=-.00012;key.shadow.normalBias=.025;key.shadow.radius=4;scene.add(key);const rim=new T.DirectionalLight(0xd9b36e,2.25);rim.position.set(4,3,-4);scene.add(rim);const fill=new T.PointLight(0xd8c6a5,4,9);fill.position.set(0,2.4,3);scene.add(fill);root=new T.Group();root.position.y=-.1;scene.add(root);build(T,type,root,a);const resize=()=>{const w=Math.max(1,el.clientWidth),h=Math.max(1,el.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()};observer=new ResizeObserver(resize);observer.observe(el);resize();let visible=true,animating=false,lastTime=0;const render=()=>{if(!dead&&visible)renderer.render(scene,camera)};const schedule=()=>{if(!raf&&!dead&&visible)raf=requestAnimationFrame(tick)};const settle=()=>{animating=false;raf=0;render()};enter=()=>{active=true;if(!reduced){animating=true;schedule()}else render()};leave=()=>{active=false;if(!reduced){animating=true;schedule()}else render()};el.addEventListener('pointerenter',enter);el.addEventListener('pointerleave',leave);visibility=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;if(visible){render();if(active&&!reduced){animating=true;schedule()}}else{cancelAnimationFrame(raf);raf=0}}, {threshold:0.05});visibility.observe(el);const tick=ms=>{raf=0;if(dead||!visible)return;const dt=Math.min((ms-lastTime)/1000,.05);lastTime=ms;const ease=Math.min(1,dt*9);if(!reduced){const target=active?1:0;let moving=false;const approach=(obj,axis,value)=>{if(!obj)return;const next=obj[axis]+(value-obj[axis])*ease;obj[axis]=next;if(Math.abs(value-next)>.001)moving=true};approach(root.rotation,'y',active?.22:0);if(a.arm)approach(a.arm.rotation,'z',active?.95:0);if(a.cup)approach(a.cup.rotation,'z',active?-.12:0);if(a.book)approach(a.book.rotation,'y',active?-.16:0);if(a.page)approach(a.page.rotation,'y',active?-.55:0);if(a.milestones)approach(a.milestones.rotation,'y',active?-.09:0);if(a.board)approach(a.board.rotation,'y',active?-.13:0);if(a.clock)approach(a.clock.rotation,'y',active?-.12:0);if(a.bars){a.bars.forEach(b=>{const next=b.scale.y+( (active?1.035:1)-b.scale.y)*ease;if(Math.abs(next-b.scale.y)>.001)moving=true;b.scale.y=next;b.position.y=b.geometry.parameters.height*next/2})}renderer.render(scene,camera);if(moving){raf=requestAnimationFrame(tick)}else settle()}else render()};render()}catch(err){console.error('MetaDay WebGL scene:',err);if(!dead)setFailed(true)}})();return()=>{dead=true;cancelAnimationFrame(raf);observer?.disconnect();visibility?.disconnect();if(enter)el.removeEventListener('pointerenter',enter);if(leave)el.removeEventListener('pointerleave',leave);if(scene)scene.traverse(o=>{o.geometry?.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())});environment?.traverse(o=>{o.geometry?.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())});environmentTarget?.dispose();pmrem?.dispose();renderer?.dispose();renderer?.domElement.remove()}},[type]);return <div ref={host} className={`md-scene md-scene-${type} md-webgl-scene`} data-scene={type} aria-hidden="true">{failed&&<div className="md-scene-fallback">Visual 3D indisponível neste navegador</div>}</div>}
