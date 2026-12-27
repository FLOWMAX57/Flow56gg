'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* ---------- الحالة ---------- */
const DEF={cash:500000,ledger:[],tasks:[],chats:{},hold:{},ai:{on:false,url:'http://127.0.0.1:8080'},snd:true,hired:[],level:0,projects:0};
let S=JSON.parse(JSON.stringify(DEF));
try{Object.assign(S,JSON.parse(localStorage.getItem('office1')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('office1',JSON.stringify(S))}catch(e){};hud()};
const fmt=n=>Math.round(n).toLocaleString('en-US');
function money(amount,why){S.cash+=amount;S.ledger.unshift({amount,why,t:new Date().toLocaleString('ar')});save()}

/* ---------- الموظفين ---------- */
const E=[
 {id:'sara',n:'سارة',r:'السكرتيرة',c:[.75,.25,.5],f:1,pitch:1.3,desk:[5,4.5]},
 {id:'osman',n:'عثمان',r:'المحاسب',c:[.15,.45,.7],pitch:.8,desk:[-5,-3]},
 {id:'tarig',n:'طارق',r:'المبيعات والتداول',c:[.1,.55,.35],pitch:.95,desk:[-5,1]},
 {id:'mona',n:'منى',r:'التسويق',c:[.85,.5,.1],f:1,pitch:1.15,desk:[5,-3]},
 {id:'ahmed',n:'أحمد',r:'المبرمج',c:[.4,.3,.7],pitch:1.05,desk:[-10,-3]},
 {id:'hiba',n:'هبة',r:'الموارد البشرية',c:[.1,.6,.65],f:1,pitch:1.4,desk:[5,1]}];
