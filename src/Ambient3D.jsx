import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const vertexShader = `
attribute vec2 position;
void main(){ gl_Position = vec4(position, 0.0, 1.0); }
`;

const fragmentShader = `
precision highp float;
uniform vec2 resolution;
void main(){
  vec2 uv=gl_FragCoord.xy/resolution.xy;
  float a=exp(-distance(uv,vec2(.18,.24))*5.0);
  float b=exp(-distance(uv,vec2(.82,.68))*5.8);
  float c=exp(-distance(uv,vec2(.52,.98))*6.5);
  vec3 brass=vec3(.27,.22,.12);
  vec3 warm=vec3(.25,.22,.13);
  vec3 color=brass*(a*.34+b*.24+c*.13)+warm*(a*.08+b*.06);
  float alpha=clamp(a*.12+b*.09+c*.055,0.0,.16);
  gl_FragColor=vec4(color,alpha);
}
`;

function compile(gl,type,source){
  const shader=gl.createShader(type);
  gl.shaderSource(shader,source);
  gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null}
  return shader;
}

export default function Ambient3D(){
  const canvasRef=useRef(null);
  useEffect(()=>{
    const canvas=canvasRef.current;
    if(!canvas)return undefined;
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(!gl)return undefined;
    const vs=compile(gl,gl.VERTEX_SHADER,vertexShader);
    const fs=compile(gl,gl.FRAGMENT_SHADER,fragmentShader);
    if(!vs||!fs)return undefined;
    const program=gl.createProgram();
    gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return undefined;
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    gl.useProgram(program);
    const position=gl.getAttribLocation(program,'position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
    const resolution=gl.getUniformLocation(program,'resolution');
    const resize=()=>{
      const dpr=Math.min(window.devicePixelRatio||1,1);
      const width=Math.max(1,Math.floor(window.innerWidth*dpr));
      const height=Math.max(1,Math.floor(window.innerHeight*dpr));
      canvas.width=width;canvas.height=height;
      gl.viewport(0,0,width,height);
      gl.uniform2f(resolution,width,height);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES,0,6);
    };
    resize();
    window.addEventListener('resize',resize,{passive:true});
    return()=>{
      window.removeEventListener('resize',resize);
      gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
    };
  },[]);
  return createPortal(<canvas ref={canvasRef} className="metaday-3d-world" aria-hidden="true"/>, document.body);
}
