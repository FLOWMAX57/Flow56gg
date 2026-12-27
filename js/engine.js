'use strict';
/* ---------- محرك 3D ---------- */
const cv=$('c'),gl=cv.getContext('webgl',{antialias:true});
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
const pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,`attribute vec3 p,n;uniform mat4 VP;uniform vec3 pos,scl;uniform float ry;varying vec3 N,W;
void main(){float c=cos(ry),s=sin(ry);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);W=R*(p*scl)+pos;N=R*normalize(n/scl);gl_Position=VP*vec4(W,1.);}`));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision mediump float;uniform vec3 col,eye;uniform float glow;varying vec3 N,W;
void main(){vec3 n=normalize(N);float d=max(dot(n,normalize(vec3(.4,.9,.3))),0.);vec3 h=vec3(.42,.44,.52)+vec3(.62,.58,.5)*d+vec3(.08)*max(n.y,0.);
vec3 c=mix(col*h,col,glow);float f=clamp((distance(W,eye)-20.)/45.,0.,1.);gl_FragColor=vec4(mix(c,vec3(.55,.72,.9),f),1.);}`));
gl.linkProgram(pr);gl.useProgram(pr);
const U={};['VP','pos','scl','ry','col','eye','glow'].forEach(n=>U[n]=gl.getUniformLocation(pr,n));
function mesh(v){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);return{b,n:v.length/6}}
const cube=(()=>{const v=[];for(let a=0;a<3;a++)for(const s of[-1,1]){const n=[0,0,0];n[a]=s;const q=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];for(const[u,w]of q){const p=[0,0,0];p[a]=s*.5;p[(a+1)%3]=u*.5;p[(a+2)%3]=w*.5;v.push(...p,...n)}}return mesh(v)})();
const ball=(()=>{const v=[],N=12,M=16,at=(i,j)=>{const a=Math.PI*i/N,b=2*Math.PI*j/M;return[Math.sin(a)*Math.cos(b)/2,Math.cos(a)/2,Math.sin(a)*Math.sin(b)/2]};for(let i=0;i<N;i++)for(let j=0;j<M;j++)for(const[x,y]of[[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]]){const p=at(x,y);v.push(...p,...p)}return mesh(v)})();
let bound;
function draw(m,pos,scl,col,ry=0,glow=0){
 if(bound!==m){bound=m;gl.bindBuffer(gl.ARRAY_BUFFER,m.b);['p','n'].forEach((a,i)=>{const l=gl.getAttribLocation(pr,a);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,24,i*12)})}
 gl.uniform3fv(U.pos,pos);gl.uniform3fv(U.scl,scl);gl.uniform3fv(U.col,col);gl.uniform1f(U.ry,ry);gl.uniform1f(U.glow,glow);gl.drawArrays(gl.TRIANGLES,0,m.n);
}
const scene=[],solid=[];
function box(x,y,z,w,h,d,col,s,glow){scene.push([cube,[x,y,z],[w,h,d],col,0,glow||0]);if(s)solid.push([x-w/2-.25,x+w/2+.25,z-d/2-.25,z+d/2+.25])}
const dark=[.13,.14,.17];
function person(e,t){
 const moving=e.moving,[x,z]=e.p,y=e.yaw,c=Math.cos(y),s=Math.sin(y),sit=e.sit,dy=sit?-.3:0;
 const at=(lx,ly,lz)=>[x+lx*c+lz*s,ly+dy,z-lx*s+lz*c],skin=[.55,.37,.25],sw=moving?Math.sin(t*9)*.22:0;
 draw(cube,at(0,1.12,0),[.52,.7,.3],e.c,y);
 draw(ball,at(0,1.73,0),[.38,.42,.38],skin,y);
 if(e.f){draw(ball,at(0,1.82,-.05),[.46,.42,.46],e.c,y);draw(cube,at(0,1.55,-.15),[.4,.4,.14],e.c,y)}else draw(ball,at(0,1.88,-.02),[.4,.2,.4],dark,y);
 for(const i of[-1,1]){
  draw(ball,at(i*.08,1.75,.18),[.05,.05,.03],dark,y);
  draw(cube,at(i*.34,1.12+(sit?.05:0),sit?.14:-i*sw),[.13,sit?.45:.65,.14],e.c,y);
  if(sit){draw(cube,at(i*.14,.75,.22),[.18,.18,.55],dark,y);draw(cube,at(i*.14,.55,.46),[.17,.4,.17],dark,y)}
  else draw(cube,at(i*.14,.39,i*sw),[.19,.78,.2],dark,y);
 }
}

