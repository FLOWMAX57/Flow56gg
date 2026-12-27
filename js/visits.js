'use strict';
/* ---------- الموظف يجيك بسؤال ---------- */
const Q=[
 ['sara','يا مدير، في زبون داير اجتماع بكرة. أأكد ليه؟',()=>S.tasks.push({who:'sara',text:'تأكيد اجتماع الزبون',left:30})],
 ['osman','يا مدير، فاتورة الكهرباء 15,000 جنيه. أدفعها؟',()=>money(-15000,'فاتورة الكهرباء')],
 ['mona','يا مدير، عندي حملة إعلانية بـ 30,000 جنيه. نمشي فيها؟',()=>{money(-30000,'حملة إعلانية');S.tasks.push({who:'mona',text:'تنفيذ الحملة الإعلانية',left:60})}],
 ['ahmed','يا مدير، موقع الشركة محتاج تحديث. أبدأ فيه؟',()=>S.tasks.push({who:'ahmed',text:'تحديث موقع الشركة',left:60})],
 ['hiba','يا مدير، أرتب تدريب للموظفين الأسبوع الجاي؟',()=>S.tasks.push({who:'hiba',text:'ترتيب تدريب الموظفين',left:45})],
 ['tarig','يا مدير، أشتري ذهب بـ 500 دولار من المحفظة التجريبية؟',()=>trade('PAXGUSDT',500,true)]];
let qi=0,pending=null,nextQ=20;
const MEET=[0,-3.6];
const way=e=>[[e.home[0],e.z+1.4],[0,e.z+1.4],MEET];
function visit(){
 if(pending)return;const q=Q[qi++%Q.length],e=E.find(x=>x.id===q[0]);
 pending={q,e};e.path=way(e).map(p=>[...p]);e.state='coming';
}
function arrive(e){
 e.state='asking';const q=pending.q;addMsg(e.id,q[1]);speak(q[1],e);
 $('ask').innerHTML=`<b>${e.n} (${e.r})</b><br>${q[1]}<div class="row"><button class="g" data-a="1">أيوه</button><button class="r" data-a="0">لا</button></div>`;
 $('ask').style.display='block';
}
$('ask').onclick=ev=>{
 const a=ev.target.dataset.a;if(a===undefined)return;const{q,e}=pending;
 addMsg(e.id,a==='1'?'أيوه':'لا',true);
 if(a==='1')q[2]();const r=a==='1'?'تمام يا مدير، حاضر.':'خلاص يا مدير، ما بنعملها.';
 addMsg(e.id,r);speak(r,e);$('ask').style.display='none';
 e.path=[[0,e.z+1.4],[e.home[0],e.z+1.4],[...e.home]];e.state='back';pending=null;nextQ=60;
};

