'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* ---------- الحالة ---------- */
const DEF={cash:500000,ledger:[],tasks:[],chats:{},hold:{},ai:{on:false,url:'http://127.0.0.1:8080'},snd:true};
let S=JSON.parse(JSON.stringify(DEF));
try{Object.assign(S,JSON.parse(localStorage.getItem('office1')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('office1',JSON.stringify(S))}catch(e){};hud()};
const fmt=n=>Math.round(n).toLocaleString('en-US');
function money(amount,why){S.cash+=amount;S.ledger.unshift({amount,why,t:new Date().toLocaleString('ar')});save()}

/* ---------- الموظفين ---------- */
const E=[
 {id:'sara',n:'سارة',r:'السكرتيرة',c:[.75,.25,.5],x:6,z:-2,f:1,pitch:1.3},
 {id:'osman',n:'عثمان',r:'المحاسب',c:[.15,.45,.7],x:-6,z:-2,pitch:.8},
 {id:'tarig',n:'طارق',r:'المتداول',c:[.1,.55,.35],x:-6,z:2,pitch:.95},
 {id:'mona',n:'منى',r:'التسويق',c:[.85,.5,.1],x:6,z:2,f:1,pitch:1.15},
 {id:'ahmed',n:'أحمد',r:'المبرمج',c:[.4,.3,.7],x:-6,z:5,pitch:1.05},
 {id:'hiba',n:'هبة',r:'الموارد البشرية',c:[.1,.6,.65],x:6,z:5,f:1,pitch:1.4}];
E.forEach(e=>{e.side=Math.sign(e.x);e.home=[e.x+e.side,e.z];e.p=[...e.home];e.path=[];e.state='desk';e.yaw=-e.side*Math.PI/2});

