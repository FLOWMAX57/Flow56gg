'use strict';
/* ---------- الحركة والتحكم ---------- */
const me={x:0,z:5.5,yaw:0,pitch:-.12};const keys={};let joy=[0,0],jid=null,lid=null,last=null;
addEventListener('keydown',e=>{if(e.target.tagName!=='INPUT')keys[e.code]=1});addEventListener('keyup',e=>keys[e.code]=0);
const J=$('joy'),K=$('knob');
const jmove=e=>{const r=J.getBoundingClientRect();let x=(e.clientX-r.left-60)/45,y=(e.clientY-r.top-60)/45,l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy=[x,y];K.style.transform=`translate(${x*40}px,${y*40}px)`};
J.onpointerdown=e=>{jid=e.pointerId;J.setPointerCapture(jid);jmove(e)};J.onpointermove=e=>{if(e.pointerId===jid)jmove(e)};
J.onpointerup=J.onpointercancel=()=>{jid=null;joy=[0,0];K.style.transform=''};
cv.onpointerdown=e=>{lid=e.pointerId;last=[e.clientX,e.clientY];cv.setPointerCapture(lid)};
cv.onpointermove=e=>{if(e.pointerId!==lid)return;me.yaw-=(e.clientX-last[0])*.006;me.pitch=Math.max(-1,Math.min(.7,me.pitch-(e.clientY-last[1])*.004));last=[e.clientX,e.clientY]};
cv.onpointerup=cv.onpointercancel=()=>lid=null;
const blocked=(x,z)=>solid.some(b=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3])||Math.abs(x)>25||z<-14||z>24;

const tags=E.map(()=>{const d=document.createElement('div');d.className='tag';$('tags').appendChild(d);return d});
let near=null;
$('bAct').onclick=()=>{if(near==='pc')openPc();else if(near)openChat(near)};
function vpMat(asp){
 const f=1/Math.tan((asp<1?1.25:1.05)/2),n=.1,F=120,cy=Math.cos(me.yaw),sy=Math.sin(me.yaw),cp=Math.cos(me.pitch),sp=Math.sin(me.pitch);
 const r=[cy,0,-sy],u=[sy*sp,cp,cy*sp],b=[sy*cp,-sp,cy*cp],eye=[me.x,1.7,me.z],d=a=>-(a[0]*eye[0]+a[1]*eye[1]+a[2]*eye[2]);
 const V=[r[0],u[0],b[0],0,r[1],u[1],b[1],0,r[2],u[2],b[2],0,d(r),d(u),d(b),1];
 const P=[f/asp,0,0,0,0,f,0,0,0,0,(F+n)/(n-F),-1,0,0,2*F*n/(n-F),0],M=new Array(16).fill(0);
 for(let c=0;c<4;c++)for(let q=0;q<4;q++)for(let k=0;k<4;k++)M[c*4+q]+=P[k*4+q]*V[c*4+k];
 return{M,eye};
}
let prev=performance.now();
function frame(now){
 const dt=Math.min(.05,(now-prev)/1000),t=now/1000;prev=now;
 const modal=!!$('start')||$('chat').style.display==='flex'||$('pc').style.display==='flex';
 if(!modal){
  const fw=-joy[1]+((keys.KeyW||keys.ArrowUp)?1:0)-((keys.KeyS||keys.ArrowDown)?1:0),sd=joy[0]+(keys.KeyD?1:0)-(keys.KeyA?1:0);
  me.yaw+=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*2*dt;
  const c=Math.cos(me.yaw),s=Math.sin(me.yaw),nx=me.x+(-s*fw+c*sd)*3.6*dt,nz=me.z+(-c*fw-s*sd)*3.6*dt;
  if(!blocked(nx,me.z))me.x=nx;if(!blocked(me.x,nz))me.z=nz;
  if(!pending&&(nextQ-=dt)<=0)visit();
  S.tasks.forEach(k=>{if(!k.done&&(k.left-=dt)<=0){k.done=true;const e=E.find(x=>x.id===k.who);addMsg(e.id,'خلصت المهمة: '+k.text);save()}});
 }
 E.forEach(e=>{
  if(e.path.length){const[tx,tz]=e.path[0],dx=tx-e.p[0],dz=tz-e.p[1],l=Math.hypot(dx,dz),step=2*dt;e.yaw=Math.atan2(dx,dz);
   if(l<=step){e.p=[tx,tz];e.path.shift();if(!e.path.length){if(e.state==='coming')arrive(e);else{e.state='desk';e.yaw=-e.side*Math.PI/2}}}else{e.p[0]+=dx/l*step;e.p[1]+=dz/l*step}}
  else if(e.state==='asking')e.yaw=Math.atan2(me.x-e.p[0],me.z-e.p[1]);
 });
 const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,1.5);
 if(cv.width!==(w*dpr|0)||cv.height!==(h*dpr|0)){cv.width=w*dpr;cv.height=h*dpr}
 gl.viewport(0,0,cv.width,cv.height);gl.enable(gl.DEPTH_TEST);gl.clearColor(.55,.72,.9,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const{M,eye}=vpMat(w/h);gl.uniformMatrix4fv(U.VP,false,M);gl.uniform3fv(U.eye,eye);
 for(const o of scene)draw(...o);E.forEach(e=>person(e,t));
 E.forEach((e,i)=>{const p=[e.p[0],e.state==='desk'?1.9:2.2,e.p[1],1],q=[0,1,2,3].map(r=>p.reduce((a,v,c)=>a+M[c*4+r]*v,0)),d=tags[i];
  if(q[3]>0&&q[3]<14){d.style.display='block';d.style.left=(q[0]/q[3]+1)/2*w+'px';d.style.top=(1-q[1]/q[3])/2*h+'px';d.textContent=e.n+' • '+e.r}else d.style.display='none'});
 near=null;let best=2.4;E.forEach(e=>{const l=Math.hypot(e.p[0]-me.x,e.p[1]-me.z);if(l<best){best=l;near=e}});
 if(Math.hypot(me.x,me.z+6.3)<2)near='pc';
 $('act').style.display=near&&!modal?'block':'none';if(near)$('bAct').textContent=near==='pc'?'💻 استخدم الكمبيوتر':'💬 كلّم '+near.n;
 requestAnimationFrame(frame);
}
$('go').onclick=()=>{$('start').remove();speak('صباح الخير يا مدير، المكتب جاهز.',E[0])};
 hud();prices();setInterval(prices,15000);setInterval(save,10000);
requestAnimationFrame(t=>{prev=t;frame(t)});
