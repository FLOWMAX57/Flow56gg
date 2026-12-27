// التشغيل: node training/train.js  (بيكتب js/model.js)
const fs=require('fs'),path=require('path');
const {feats,classify}=require('../js/nlu.js'),test=require('./test.json');
const data=fs.readFileSync(path.join(__dirname,'dataset.jsonl'),'utf8').trim().split('\n').map(JSON.parse).map(o=>[o.question,o.intent]);
const labels=[...new Set(data.map(d=>d[1]))],b=labels.map(()=>0),w={};
let seed=1;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;
const X=data.map(([t,l])=>({f:feats(t),y:labels.indexOf(l)}));
X.forEach(x=>x.f.forEach(k=>w[k]||(w[k]=labels.map(()=>0))));
for(let ep=0;ep<25;ep++){
 for(let i=X.length-1;i>0;i--){const j=rnd()*(i+1)|0;[X[i],X[j]]=[X[j],X[i]]}
 const lr=.5/(1+ep*.05);
 for(const{f,y}of X){const v=1/Math.sqrt(f.length),z=labels.map((_,c)=>b[c]+f.reduce((a,k)=>a+w[k][c]*v,0)),m=Math.max(...z),p=z.map(q=>Math.exp(q-m)),s=p.reduce((a,c)=>a+c);
  labels.forEach((_,c)=>{const g=(c===y)-p[c]/s;b[c]+=lr*g*.1;f.forEach(k=>w[k][c]+=lr*g*v-lr*1e-4*w[k][c])})}
}
for(const k in w)w[k]=w[k].map(v=>+v.toFixed(3));
const M={labels,b:b.map(v=>+v.toFixed(3)),w};
fs.writeFileSync(path.join(__dirname,'../js/model.js'),'const MODEL='+JSON.stringify(M)+';\n');
let ok=0;for(const[t,l]of test){const r=classify(t,M);if(r.intent===l)ok++;else console.log('غلط:',t,'->',r.intent,r.p.toFixed(2),'الصاح',l)}
console.log('امثلة',data.length,'| اختبار',ok+'/'+test.length);
