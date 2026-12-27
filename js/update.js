'use strict';
/* شاشة التحديث (في التطبيق بس) */
function showUpdate(n,notes){
 if($('updScreen'))return;
 document.body.insertAdjacentHTML('beforeend',`<div class="win" id="updScreen" style="display:flex;inset:0;border-radius:0;max-width:none;z-index:20;justify-content:center;text-align:center;padding:28px"><h2>⬇️ تحديث جديد 1.${n}</h2><p class="note" style="white-space:pre-line">${esc(notes)}</p><p id="updPct" class="note"></p><button class="g" id="updGo">حدّث الآن</button></div>`);
 $('updGo').onclick=()=>{$('updPct').textContent='بنزّل...';Android.download()};
}
function updProgress(p){if($('updPct'))$('updPct').textContent=p+'%'}
function updFailed(){if($('updPct'))$('updPct').textContent='ما تم. اتأكد من النت واضغط تاني.'}
