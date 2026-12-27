'use strict';
/* فهم الكلام: مصنف صغير اتدرب على أمثلة (training/train.js) */
function feats(s){
 s=s.replace(/[\u064B-\u0652ـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[0-9٠-٩][0-9٠-٩.,]*/g,'#').replace(/[^\u0621-\u064A# ]/g,' ').trim().replace(/\s+/g,' ');
 const f=new Set();for(const w of s.split(' ')){f.add('w:'+w);const p=' '+w+' ';for(let n=2;n<=4;n++)for(let i=0;i+n<=p.length;i++)f.add(p.slice(i,i+n))}
 return[...f];
}
function classify(text,M){
 const f=feats(text).filter(k=>M.w[k]),x=1/Math.sqrt(f.length||1);
 const z=M.labels.map((_,c)=>M.b[c]+f.reduce((a,k)=>a+M.w[k][c]*x,0)),m=Math.max(...z),p=z.map(v=>Math.exp(v-m)),sum=p.reduce((a,b)=>a+b);
 const i=z.indexOf(m);return{intent:M.labels[i],p:f.length?p[i]/sum:0};
}
if(typeof module!=='undefined')module.exports={feats,classify};
