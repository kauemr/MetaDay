import React, { useEffect, useRef } from 'react';

const vertexShader = `
attribute vec2 position;
void main(){ gl_Position = vec4(position, 0.0, 1.0); }
`;

const fragmentShader = `
precision highp float;
uniform vec2 resolution;
uniform float time;
float sdSphere(vec3 p,float r){return length(p)-r;}
float sdTorus(vec3 p,vec2 t){return length(vec2(length(p.xz)-t.x,p.y))-t.y;}
float sdRoundBox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b;return length(max(q,0.0))+min(max(q.x,max(q.y,q.z)),0.0)-r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 scene(vec3 p){
  vec3 a=p-vec3(-1.25,0.22,0.0);
  a.xy=rot(time*0.18)*a.xy; a.yz=rot(time*0.12)*a.yz;
  float ring=sdTorus(a,vec2(0.58,0.045));
  vec3 b=p-vec3(1.05,-0.32,0.0);
  b.xz=rot(time*0.22)*b.xz;
  float orb=sdSphere(b,0.31);
  vec3 c=p-vec3(1.05,-0.32,0.0);
  c.xy=rot(time*0.32)*c.xy; c.yz=rot(1.05)*c.yz;
  float halo=sdTorus(c,vec2(0.48,0.018));
  vec3 d=p-vec3(-0.25,-0.9,-0.25);
  d.xy=rot(time*0.12)*d.xy; d.xz=rot(time*0.16)*d.xz;
  float cube=sdRoundBox(d,vec3(0.22),0.055);
  vec2 result=vec2(ring,1.0);
  if(orb<result.x)result=vec2(orb,2.0);
  if(halo<result.x)result=vec2(halo,3.0);
  if(cube<result.x)result=vec2(cube,4.0);
  return result;
}
vec3 normalAt(vec3 p){vec2 e=vec2(0.0015,0.0);return normalize(vec3(scene(p+e.xyy).x-scene(p-e.xyy).x,scene(p+e.yxy).x-scene(p-e.yxy).x,scene(p+e.yyx).x-scene(p-e.yyx).x));}
void main(){
  vec2 uv=(gl_FragCoord.xy-0.5*resolution.xy)/resolution.y;
  vec3 ro=vec3(0.0,0.0,4.8), rd=normalize(vec3(uv*1.18,-1.8));
  float travel=0.0; vec2 hit=vec2(0.0); bool found=false;
  for(int i=0;i<88;i++){
    vec3 p=ro+rd*travel; hit=scene(p);
    if(hit.x<0.0025){found=true;break;}
    travel+=hit.x*0.82;
    if(travel>12.0)break;
  }
  vec3 color=vec3(0.0);float alpha=0.0;
  if(found){
    vec3 p=ro+rd*travel,n=normalAt(p);
    vec3 light=normalize(vec3(-0.45,0.85,1.0)),view=normalize(ro-p),halfV=normalize(light+view);
    float diff=max(dot(n,light),0.0),spec=pow(max(dot(n,halfV),0.0),72.0);
    float fres=pow(1.0-max(dot(n,view),0.0),3.0);
    vec3 base=hit.y<1.5?vec3(0.20,0.76,0.43):hit.y<2.5?vec3(0.48,0.91,0.65):hit.y<3.5?vec3(0.72,0.84,0.72):vec3(0.16,0.43,0.27);
    color=base*(0.16+diff*0.72)+vec3(0.65,1.0,0.78)*spec*1.35+vec3(0.18,0.75,0.42)*fres*0.65;
    alpha=0.76;
  }
  float vignette=smoothstep(1.45,0.12,length(uv));
  gl_FragColor=vec4(color,alpha*vignette);
}
`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function Ambient3D() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, powerPreference: 'low-power' });
    if (!gl) return undefined;
    const vs = compile(gl, gl.VERTEX_SHADER, vertexShader);
    const fs = compile(gl, gl.FRAGMENT_SHADER, fragmentShader);
    if (!vs || !fs) return undefined;
    const program = gl.createProgram();
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined;
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
    gl.useProgram(program);
    const position = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const resolution = gl.getUniformLocation(program, 'resolution');
    const time = gl.getUniformLocation(program, 'time');
    let frame = 0, last = 0, elapsed = 0, width = 0, height = 0;
    const resize = () => {
      const quality = window.innerWidth < 700 ? 0.42 : 0.55;
      const dpr = Math.min(window.devicePixelRatio || 1, 1) * quality;
      width = Math.max(1, Math.floor(window.innerWidth*dpr));
      height = Math.max(1, Math.floor(window.innerHeight*dpr));
      canvas.width = width; canvas.height = height;
      gl.viewport(0,0,width,height);
      gl.uniform2f(resolution,width,height);
    };
    const draw = stamp => {
      if (document.hidden) { frame=requestAnimationFrame(draw); return; }
      if (!reduced && stamp-last<33) { frame=requestAnimationFrame(draw); return; }
      if (!reduced) { elapsed+=Math.min((stamp-last)/1000,0.05); last=stamp; }
      gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(time,reduced?0:elapsed);
      gl.drawArrays(gl.TRIANGLES,0,6);
      if (!reduced) frame=requestAnimationFrame(draw);
    };
    resize();
    window.addEventListener('resize',resize,{passive:true});
    frame=requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize',resize);
      gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs);
    };
  }, []);
  return <canvas ref={canvasRef} className="metaday-3d-world" aria-hidden="true"/>;
}
