'use strict';
/* ---------- العقل المدمج ---------- */
const digits=s=>s.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/(\d),(?=\d{3})/g,'$1');
const open=id=>S.tasks.filter(t=>t.who===id&&!t.done);
function brain(e,raw){
 const t=digits(raw),num=+(t.match(/\d+(\.\d+)?/)||[0])[0];
 const c=classify(t,MODEL),it=c.p>.55?c.intent:'';
 const asking=/[؟?]|^\s*هل /.test(t);
 if(it==='expense'||it==='income'){
  if(e.id==='osman'&&num&&!asking&&c.p<.85)return{a:`ما متأكد يا مدير. لو منصرف قول "صرفنا ${num}"، ولو إيراد قول "استلمنا ${num}".`};
  if(e.id==='osman'&&num&&!asking){const s=it==='expense'?-1:1;money(s*num,t);return{a:`سجلت ${s<0?'منصرف':'إيراد'} ${fmt(num)} جنيه. الخزنة بقت ${fmt(S.cash)}. لو غلطت في الفهم قول "الغي".`}}
  if(e.id!=='osman')return{a:'القروش عند عثمان المحاسب يا مدير.'};
 }
 if(e.id==='osman'&&/^\s*(الغي|ألغي|إلغي)/.test(t)){const l=S.ledger.shift();if(!l)return{a:'ما في قيد ألغيه.'};S.cash-=l.amount;save();return{a:`لغيت القيد "${l.why}". الخزنة ${fmt(S.cash)}.`}}
 if(e.id==='osman'&&(it==='balance'||it==='expense'||it==='income')){const out=S.ledger.filter(l=>l.amount<0).reduce((a,l)=>a-l.amount,0);return{a:`الخزنة فيها ${fmt(S.cash)} جنيه، وجملة المنصرفات المسجلة ${fmt(out)}.`}}
 if(e.id==='tarig'&&it==='price')return{a:Object.values(MK).map(m=>`${m.n}: ${fmt(m.p)} دولار`).join('، ')+`. رصيدنا التجريبي ${fmt(S.usd)}. ${live?'الأسعار حقيقية.':'دي أسعار محاكاة لأن ما في اتصال.'}`};
 if(it==='task'&&!asking){S.tasks.push({who:e.id,text:raw.trim(),left:40,done:false});save();return{a:`حاضر يا مدير، سجلت المهمة: "${raw.trim()}".`}}
 if(it==='report'){const list=e.id==='sara'?S.tasks.filter(x=>!x.done):open(e.id);return{a:list.length?`المهام الجارية ${list.length}: `+list.map(x=>x.text).join('، '):`ما عندي مهام معلقة. خلصنا ${S.tasks.filter(x=>x.done&&x.who===e.id).length}.`}}
 if(it==='greet')return{a:`أهلا يا مدير، أنا ${e.n}، ${e.r}. تأمر بي شنو؟`,soft:1};
 if(ANSWERS[it]){const L=ANSWERS[it];return{a:L[Math.random()*L.length|0].replace('{name}',e.n).replace('{role}',e.r).replace('{advice}',ADVICE[e.id]),soft:1}}
 return{a:'ما فهمتك كويس يا مدير، قولها بطريقة تانية.',soft:1,free:1};
}
async function llm(e,fact){
 const hist=(S.chats[e.id]||[]).slice(-8).map(m=>({role:m.me?'user':'assistant',content:m.t}));
 const sys=`إنت ${e.n}، ${e.r} في شركة صغيرة، والمستخدم هو المدير. رد بالعربي السوداني في جملتين أو تلاتة. ما تخترع أرقام ولا تقول إنك نفذت شي ما نُفذ. حالة الشركة: الخزنة ${fmt(S.cash)} جنيه، مهامك الجارية: ${open(e.id).map(t=>t.text).join('، ')||'لا شي'}.`+(fact?` نتيجة النظام الأكيدة: ${fact}`:'');
 const r=await fetch(S.ai.url.replace(/\/$/,'')+'/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:[{role:'system',content:sys},...hist],max_tokens:180,temperature:.6}),signal:AbortSignal.timeout(90000)});
 if(!r.ok)throw 0;return (await r.json()).choices[0].message.content.trim();
}

