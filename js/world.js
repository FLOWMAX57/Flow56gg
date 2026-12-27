'use strict';
/* ---------- المبنى: بيتبني من جديد مع كل توسعة ---------- */
const half=()=>14+6*S.level;
function deskSlots(){
 const l=[];for(const x of[-10,10,-5,5])for(const z of[-3,1,4.5])l.push([x,z]);
 for(let v=1;v<=S.level;v++)for(const x of[-(10+6*v),10+6*v])for(const z of[-3,1,4.5])l.push([x,z]);
 return l;
}
const SPOT={meet:[-9,-10.5],interview:[9,-10.5],boss:[0,-9.6],kitchen:[-11.5,6.5],printer:[11.8,6.3],board:[0,-6.8],door:[0,7],out:[0,17]};
const SEATS=[-1,0,1].flatMap(i=>[[-9+i*1.5,-11.8,0],[-9+i*1.5,-9.2,Math.PI]]);
function buildWorld(){
 scene.length=0;solid.length=0;
 const W=half(),wall=[.93,.9,.84],wood=[.5,.32,.18],dark=[.13,.14,.17],glass=[.6,.82,.95],green=[.2,.5,.25],partition=[.45,.52,.62];
 const plant=(x,z)=>{box(x,.3,z,.5,.6,.5,[.65,.35,.2],1);scene.push([ball,[x,1,z],[.9,1.1,.9],green,0,0])};
 const chair=(x,z,back)=>{box(x,.45,z,.55,.1,.55,dark);box(x,.9,z+back*.3,.55,.8,.09,dark)};
 box(0,-.2,6,90,.2,70,[.38,.55,.3]);box(0,-.08,-3,W*2,.1,22,[.66,.58,.48]);
 box(0,-.06,13,3,.08,10,[.62,.62,.64]);box(0,-.07,20,90,.08,5,[.2,.2,.23]);
 for(let x=-42;x<43;x+=5)box(x,-.02,20,2,.02,.2,[.95,.85,.3]);
 box(0,1.7,-14,W*2,3.4,.3,wall,1);box(-W,1.7,-3,.3,3.4,22,wall,1);box(W,1.7,-3,.3,3.4,22,wall,1);
 for(const s of[-1,1])box(s*(W+1.3)/2,1.7,8,W-1.3,3.4,.3,wall,1);
 box(0,3.15,8,2.6,.5,.3,wall);box(0,3.5,8,W*2+.3,.18,.5,[.15,.3,.6]);
 for(let x=4;x<W;x+=3.5)for(const s of[-1,1]){box(s*x,1.9,8,1.8,1.5,.34,glass,0,.7);box(s*x,1.9,-14,1.8,1.5,.34,glass,0,.7)}
 for(const z of[-11,-5,-1,3])for(const s of[-1,1])box(s*W,1.9,z,.34,1.5,2,glass,0,.7);
 /* غرف: اجتماعات، مدير، مقابلات */
 for(const x of[-4,4])box(x,.9,-11,.15,1.8,6,partition,1);
 for(const[x,w]of[[-2.5,3],[2.5,3],[-12,4],[-5.5,3],[5.5,3],[12,4]])box(x,.9,-8,w,1.8,.15,partition,1);
 for(const x of[-W+.6,W-.6])if(W>14)box(x*1,.9,-8,.9,1.8,.15,partition,1);
 box(0,0,-11,7.6,.04,5.6,[.45,.15,.18]);box(-9,0,-10.5,8,.04,5,[.25,.35,.5]);box(9,0,-10.5,8,.04,5,[.3,.45,.35]);
 box(0,.8,-10.9,2.8,.12,1.1,wood,1);box(-1.3,.38,-10.9,.12,.76,1,wood);box(1.3,.38,-10.9,.12,.76,1,wood);
 box(0,1.25,-10.75,1,.62,.08,dark);box(0,1.25,-10.7,.9,.52,.02,[.2,.55,.95],0,1);box(0,.93,-10.75,.1,.18,.1,dark);box(0,.89,-11.2,.8,.04,.28,dark);
 chair(0,-12.1,-1);box(-2.8,1,-13.6,1.6,2,.4,wood,1);for(let i=0;i<5;i++)box(-3.4+i*.3,1.5,-13.38,.2,.4,.05,E[i].c);
 box(0,2.3,-13.82,2.6,.8,.04,[.96,.96,.98]);
 box(-9,.75,-10.5,4.6,.12,1.6,wood,1);SEATS.forEach(([x,z,y])=>chair(x,z,y?1:-1));box(-9,2,-13.8,3.6,1.5,.05,[.96,.96,.98]);
 box(9,.75,-10.5,1.8,.12,1.2,wood,1);chair(9,-11.6,-1);chair(9,-9.4,1);
 /* مطبخ وطابعة */
 box(-13,.5,6.5,1,1,2.4,[.85,.85,.88],1);box(-13,1.2,6,.5,.45,.5,dark);box(-13,1.02,7,.25,.2,.25,[.8,.2,.2]);
 box(13,.55,6.3,1,1.1,1.2,[.8,.8,.83],1);box(13,1.18,6.3,.7,.12,.8,dark);
 [[-13.3,-7.3],[13.3,-7.3],[-2,7.3],[2,7.3],[-3.4,-8.7],[3.4,-8.7]].forEach(p=>plant(...p));
 for(const[x,z]of[[-9,13],[9,14],[-15,17],[16,17],[-W-5,0],[W+5,3],[-W-4,-10],[W+6,-9]]){box(x,1,z,.5,2,.5,wood,1);scene.push([ball,[x,2.8,z],[2.6,2.4,2.6],green,0,0])}
 /* المكاتب المشغولة بس */
 E.forEach(e=>{const[x,z]=e.desk;
  box(x,.76,z,1.8,.1,.9,wood,1);box(x-.82,.36,z,.1,.72,.8,dark);box(x+.82,.36,z,.1,.72,.8,dark);
  box(x,1.18,z-.2,.8,.5,.07,dark);box(x,1.18,z-.155,.72,.42,.02,[.35,.75,.9],0,1);box(x,.83,z+.22,.65,.04,.25,dark);chair(x,z+1,1)});
 /* شبكة المشي */
 grid=null;
}
let grid=null;
const CELL=.4,GX=145,GZ=96,cx=i=>-28.8+i*CELL,cz=j=>-14+j*CELL;
function makeGrid(){grid=new Uint8Array(GX*GZ);for(const b of solid)for(let i=0;i<GX;i++){const x=cx(i);if(x<=b[0]||x>=b[1])continue;for(let j=0;j<GZ;j++){const z=cz(j);if(z>b[2]&&z<b[3])grid[j*GX+i]=1}}}
function findPath(from,to){
 if(!grid)makeGrid();
 const cell=p=>{let i=Math.max(0,Math.min(GX-1,Math.round((p[0]+28.8)/CELL))),j=Math.max(0,Math.min(GZ-1,Math.round((p[1]+14)/CELL)));
  for(let r=0;r<8;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const u=i+a,v=j+b;if(u>=0&&u<GX&&v>=0&&v<GZ&&!grid[v*GX+u])return v*GX+u}return j*GX+i};
 const s=cell(from),g=cell(to),gi=g%GX,gj=g/GX|0,cost=new Float32Array(GX*GZ).fill(1e9),prev=new Int32Array(GX*GZ).fill(-1),heap=[[0,s]];cost[s]=0;
 const push=n=>{heap.push(n);let i=heap.length-1;while(i){const p=i-1>>1;if(heap[p][0]<=n[0])break;heap[i]=heap[p];i=p}heap[i]=n};
 const pop=()=>{const top=heap[0],n=heap.pop();if(heap.length){let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=n[0])break;heap[i]=heap[c];i=c}heap[i]=n}return top};
 while(heap.length){const k=pop()[1];if(k===g)break;const i=k%GX,j=k/GX|0;
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const u=i+a,v=j+b;if((!a&&!b)||u<0||u>=GX||v<0||v>=GZ)continue;const n=v*GX+u;
   if(grid[n]||(a&&b&&(grid[j*GX+u]||grid[v*GX+i])))continue;const c=cost[k]+(a&&b?1.414:1);
   if(c<cost[n]){cost[n]=c;prev[n]=k;push([c+Math.hypot(u-gi,v-gj),n])}}}
 if(prev[g]<0)return[to];
 const path=[];for(let k=g;k!==s;k=prev[k])path.unshift([cx(k%GX),cz(k/GX|0)]);path.push(to);return path;
}
