'use strict';
/* ---------- الكمبيوتر ---------- */
const TABS={mail:'✉️ الرسائل',trade:'📈 التداول',acc:'💰 الحسابات',task:'✅ المهام',co:'🏢 الشركة',set:'⚙️ الذكاء'};let tab='mail';
function closeAll(){$('chat').style.display=$('pc').style.display='none'}
document.querySelectorAll('[data-x]').forEach(b=>b.onclick=closeAll);
function openPc(){closeAll();$('pc').style.display='flex';render()}
function render(msg){
 $('tabs').innerHTML=Object.entries(TABS).map(([k,v])=>`<button data-t="${k}" class="${k===tab?'p':''}">${v}</button>`).join('');
 let h='';
 if(tab==='mail')h='<p class="note">رسالة لموظف، أو تعميم للكل.</p>'+E.map(e=>`<div class="row"><button style="flex:1" data-chat="${e.id}">${e.n} — ${e.r}</button></div>`).join('')+'<div class="row"><input id="all" placeholder="تعميم للموظفين..."><button class="p" id="bAll">إرسال للكل</button></div>';
 if(tab==='trade')h=`<p class="note">${src()}<br>القروش هنا وهمية للتدريب فقط.</p><p>رصيد المحفظة: <b>${fmt(S.usd)} $</b></p><table><tr><th>الأصل</th><th>السعر $</th><th>قيمة ما نملك $</th></tr>`+Object.entries(MK).map(([k,m])=>`<tr><td>${m.n}</td><td>${fmt(m.p)}</td><td>${fmt((S.hold[k]||0)*m.p)}</td></tr>`).join('')+'</table><div class="row"><select id="sym">'+Object.entries(MK).map(([k,m])=>`<option value="${k}">${m.n}</option>`).join('')+'</select><input id="amt" type="number" placeholder="المبلغ $"><button class="g" id="buy">شراء</button><button class="r" id="sell">بيع</button></div>';
 if(tab==='acc')h=`<p>الخزنة: <b>${fmt(S.cash)} جنيه</b></p><div class="row"><input id="why" placeholder="البيان"><input id="val" type="number" placeholder="المبلغ"><button class="g" id="inc">إيراد</button><button class="r" id="exp">منصرف</button></div><table>`+S.ledger.map(l=>`<tr><td>${esc(l.why)}</td><td>${l.amount>0?'+':'−'}${fmt(Math.abs(l.amount))}</td><td>${l.t}</td></tr>`).join('')+'</table>';
 if(tab==='task')h=S.tasks.length?'<table>'+S.tasks.slice().reverse().map(t=>`<tr><td>${esc(t.text)}</td><td>${E.find(e=>e.id===t.who).n}</td><td>${t.done?'✅ تمت':'⏳ جارية'}</td></tr>`).join('')+'</table>':'<p class="note">ما في مهام. أرسل لأي موظف رسالة تبدأ بـ "سوي" أو "جهز".</p>';
 if(tab==='co')h=`<p>الموظفين: <b>${E.length}</b> · المشاريع المنجزة: <b>${S.projects}</b> · مساحة المكتب: <b>${S.level+1} من 3</b></p>`+(S.level<2?`<div class="row"><button class="g" id="grow">وسّع المكتب (${fmt(150000*(S.level+1))} ج)</button></div>`:'<p class="note">المكتب في أكبر حجم.</p>')+'<div class="row"><button class="p" id="cand">اطلب مقابلة موظف جديد</button></div>';
 if(tab==='set')h=`<p class="note">شغّل llama-server على نفس التلفون، وبعدها فعّل الموديل المحلي هنا. من غيره الموظفين شغالين بالعقل المدمج البسيط.</p><div class="row"><input id="url" dir="ltr" value="${esc(S.ai.url)}"><button class="p" id="test">فعّل واختبر</button></div><div class="row"><button id="off">استخدم العقل المدمج</button></div><p class="note">الحالة: ${S.ai.on?'🟢 الموديل المحلي':'⚪ العقل المدمج'}</p>`;
 if(tab==='set'&&window.Android)h+=`<div class="row"><button class="g" id="upd">⬇️ فحص التحديث</button></div><p class="note">الإصدار ${Android.version()}</p>`;
 $('app').innerHTML=h+(msg?`<p class="note">${esc(msg)}</p>`:'');
}
$('tabs').onclick=ev=>{const k=ev.target.dataset.t;if(k){tab=k;render()}};
$('app').onclick=async ev=>{
 const b=ev.target.closest('button');if(!b)return;
 if(b.dataset.chat)openChat(E.find(e=>e.id===b.dataset.chat));
 else if(b.id==='bAll'){const v=$('all').value.trim();if(!v)return;E.forEach(e=>{addMsg(e.id,v,true);const r=brain(e,v);addMsg(e.id,r.a)});render('وصل التعميم للكل، وردودهم في محادثاتهم.')}
 else if(b.id==='buy'||b.id==='sell')render(trade($('sym').value,+$('amt').value,b.id==='buy'));
 else if(b.id==='inc'||b.id==='exp'){const v=+$('val').value;if(v>0){money(b.id==='inc'?v:-v,$('why').value||'بدون بيان');render()}}
 else if(b.id==='grow')render(expand());
 else if(b.id==='cand'){closeAll();interview()}
 else if(b.id==='test'){S.ai.url=$('url').value.trim();render('بختبر...');try{const r=await fetch(S.ai.url.replace(/\/$/,'')+'/v1/models',{signal:AbortSignal.timeout(6000)});if(!r.ok)throw 0;S.ai.on=true;save();render('اتوصل بالموديل ✅')}catch(x){S.ai.on=false;save();render('ما قدرت أصل للسيرفر. اتأكد إنه شغال.')}}
 else if(b.id==='upd')Android.update();
 else if(b.id==='off'){S.ai.on=false;save();render()}
};
function hud(){$('cash').textContent='الخزنة: '+fmt(S.cash)+' ج'}
$('bPc').onclick=openPc;
$('bSnd').onclick=()=>{S.snd=!S.snd;$('bSnd').textContent=S.snd?'🔊':'🔇';if(!S.snd){if(window.Android)Android.stopSpeak();else if(window.speechSynthesis)speechSynthesis.cancel()}save()};

