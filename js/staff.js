'use strict';
/* ---------- الموظفين: المشي والأوامر والأحداث ---------- */
const V=[]; // الزوار
const NAMES=[['سامي',0],['رزان',1],['مصعب',0],['آلاء',1],['خالد',0],['تسنيم',1],['وليد',0],['نهى',1],['ياسر',0],['ميادة',1]];
const ROLES=['مصمم','مبرمج','مندوب مبيعات','خدمة عملاء','مونتير','محلل بيانات'];
const seat=e=>[e.desk[0],e.desk[1]+1];
/* خطوات */
const go=(to,doing)=>({go:to,doing}),wait=(s,doing,o={})=>({wait:s,doing,...o}),run=fn=>({run:fn});
const home=e=>[go(seat(e),'راجع مكتبو'),run(()=>{e.p=seat(e);e.sit=true;e.yaw=Math.PI;e.doing=''})];
const nearMe=()=>{const dx=-Math.sin(me.yaw),dz=-Math.cos(me.yaw),x=me.x+dx*1.5,z=me.z+dz*1.5;return blocked(x,z)?[me.x,me.z+.8]:[x,z]};
const face=e=>run(()=>{e.yaw=Math.atan2(me.x-e.p[0],me.z-e.p[1])});
const say=(e,text)=>run(()=>{addMsg(e.id,text);speak(text,e)});
const report=(e,text)=>[go(nearMe,'جاي ليك'),face(e),say(e,text),wait(3,'بيبلغك')];
function order(e,steps){if(e.idle){e.q=[];e.path=[];e.timer=0;e.idle=false}e.q.push(...steps)}
function init(e){e.q=[];e.path=[];e.timer=0;e.p=seat(e);e.sit=true;e.yaw=Math.PI;e.rest=5+Math.random()*25}
function stepAll(dt){
 for(const e of E.concat(V)){
  e.moving=false;
  if(e.path.length){const[tx,tz]=e.path[0],dx=tx-e.p[0],dz=tz-e.p[1],l=Math.hypot(dx,dz),s=2.4*dt;e.moving=true;e.yaw=Math.atan2(dx,dz);
   if(l<=s){e.p=[tx,tz];e.path.shift()}else{e.p[0]+=dx/l*s;e.p[1]+=dz/l*s}continue}
  if(e.timer>0){if((e.timer-=dt)<=0)e.away=false;continue}
  const a=e.q.shift();
  if(a){
   if(a.go){const to=typeof a.go==='function'?a.go():a.go;e.sit=false;e.doing=a.doing||'';e.path=findPath(e.p,to)}
   else if(a.wait){e.timer=a.wait;e.doing=a.doing||'';e.sit=!!a.sit;e.away=!!a.away;if(a.yaw!==undefined)e.yaw=a.yaw}
   else a.run();
  }else if(!e.visitor){e.idle=false;if((e.rest-=dt)<=0){e.rest=12+Math.random()*25;wander(e)}}
 }
}
function wander(e){
 const o=E[Math.random()*E.length|0],j=()=>Math.random()-.5;
 const[to,doing,s]=[[[SPOT.kitchen[0]+j(),SPOT.kitchen[1]+j()],'بيعمل شاي',5],[[SPOT.printer[0],SPOT.printer[1]+j()],'بيطبع',5],[[o.desk[0]+1.5,o.desk[1]+.8],'بيشاور '+o.n,6],[[SPOT.board[0]+j()*3,SPOT.board[1]],'بيراجع الخطة',5]][Math.random()*4|0];
 order(e,[go(to,doing),wait(s,doing),...home(e)]);e.idle=true;
}
function task(e,text,secs,spot){
 const k={who:e.id,text,left:600,done:false};S.tasks.push(k);save();
 return[go(spot||seat(e),'ماشي يشتغل'),wait(secs,'شغال: '+text.slice(0,18),{sit:!spot,yaw:Math.PI}),run(()=>{k.done=true;save()}),...report(e,'خلصت يا مدير: '+text),...home(e)];
}
function meeting(people,secs=20){
 people.forEach((e,i)=>{const[x,z,y]=SEATS[i%6];order(e,[go([x,z],'ماشي الاجتماع'),wait(secs,'في الاجتماع',{sit:true,yaw:y}),...(e.visitor?[]:home(e))])});
}
/* فهم الأوامر المتسلسلة */
const VERB='(?:امشي|امش|روحي|روح|تعالي|تعال|نادي|ناد|جيبي|جيب|ارجعي|ارجع|اعملي|اعمل|جهزي|جهز|سوي|اطبعي|اطبع|رتبي|رتب|اكتبي|اكتب|ودي|وديي|اطلعي|اطلع|اجمعي|اجمع)';
function command(e,raw){
 const t=raw.replace(/[أإآ]/g,'ا');
 const parts=t.split(new RegExp('[،,.؛\\n]|\\s(?:و?بعدين|وبعدها|وبعد داك|ثم)\\s|\\sو(?='+VERB+'(?:\\s|$))')).map(s=>s.trim().replace(/^(?:يا \S+ |عليك الله |لو سمحتي? |هسي )+/,'')).filter(Boolean);
 const starts=new RegExp('^'+VERB+'(?:\\s|$)');
 if(!parts.some(p=>starts.test(p)))return null;
 const done=[],steps=[];
 for(const p of parts){
  const other=E.find(o=>o!==e&&p.includes(o.n.replace(/[أإآ]/g,'ا')));let m;
  if(/اجتماع/.test(p)){steps.push(run(()=>meeting(E)));done.push('أجمع الكل في غرفة الاجتماعات')}
  else if(other&&/^(نادي|ناد|كلمي|امشي|امش|روحي|روح)/.test(p)){
   steps.push(go([other.desk[0]+1.5,other.desk[1]+.8],'ماشي لي '+other.n),say(e,other.n+'، المدير دايرك.'),run(()=>order(other,[...report(other,'نعم يا مدير، طلبتني؟'),wait(8,'مع المدير'),...home(other)])));done.push('أنادي '+other.n)}
  else if(/^(جيبي?)\s/.test(p)&&/(قهوه|قهوة|شاي|مويه|موية)/.test(p)){steps.push(go(SPOT.kitchen,'ماشي المطبخ'),wait(4,'بيجهز الضيافة'),...report(e,'اتفضل يا مدير.'));done.push('أجيب ليك الضيافة')}
  else if((m=p.match(/(البنك|السوق|البريد|المطبعه|المطبعة|بره|برا|خارج|الزبون|الوزاره|الوزارة|المحل)/))&&/^(امشي|امش|روحي|روح|اطلعي|اطلع|ودي|وديي)/.test(p)){
   const where=/بره|برا|خارج/.test(m[1])?'مشوار برا':m[1];steps.push(go(SPOT.door,'طالع: '+where),go(SPOT.out,'طالع: '+where),wait(15,'برا المكتب',{away:true}),go(SPOT.door,'راجع'),...report(e,'رجعت من '+where+' يا مدير، المشوار تم.'));done.push('أطلع '+where)}
  else if(/^تعالي?(\s|$)/.test(p)){steps.push(...report(e,'حاضر، أنا هنا.'),wait(6,'مستني أمرك'));done.push('أجيك')}
  else if(/^ارجعي?(\s|$)|مكتبك/.test(p)){steps.push(...home(e));done.push('أرجع مكتبي')}
  else if((m=p.match(/(المطبخ|الاجتماعات|المقابلات|مكتبي|الطابعه|الطابعة)/))&&/^(امشي|امش|روحي|روح)/.test(p)){
   const k={المطبخ:'kitchen',الاجتماعات:'meet',المقابلات:'interview',مكتبي:'boss',الطابعه:'printer',الطابعة:'printer'}[m[1]];steps.push(go(SPOT[k],'ماشي '+m[1]),wait(6,'في '+m[1]));done.push('أمشي '+m[1])}
  else if(/مقابله|مقابلة|موظف جديد/.test(p)){steps.push(run(()=>interview()));done.push('أرتب مقابلة')}
  else{const print=/^اطبع/.test(p);steps.push(run(()=>order(e,task(e,p,10,print?SPOT.printer:null))));done.push(p)}
 }
 steps.push(run(()=>{if(!e.q.length)order(e,home(e))}));order(e,steps);
 return'حاضر يا مدير: '+done.join('، وبعدين ')+'.';
}
/* ---------- سؤال من موظف ---------- */
let pending=null,nextQ=15,evi=0;
function ask(e,text,yes,no){
 if(pending)return false;pending={e,yes,no,text};
 order(e,[go(nearMe,'جاي ليك'),face(e),run(()=>{addMsg(e.id,text);speak(text,e);$('ask').innerHTML=`<b>${e.n} (${e.r})</b><br>${esc(text)}<div class="row"><button class="g" data-a="1">أيوه</button><button class="r" data-a="0">لا</button></div>`;$('ask').style.display='block'}),wait(1e6,'مستني ردك')]);
 return true;
}
$('ask').onclick=ev=>{
 const a=ev.target.dataset.a;if(a===undefined)return;const{e,yes,no}=pending;
 addMsg(e.id,a==='1'?'أيوه':'لا',true);$('ask').style.display='none';pending=null;nextQ=40;e.timer=0;e.q=[];
 speak(a==='1'?'تمام يا مدير.':'خلاص يا مدير.',e);
 (a==='1'?yes:no||(()=>order(e,home(e))))();
};
/* ---------- المشاريع والتوظيف والتوسع ---------- */
const PROJECTS=[['تصميم هوية لمطعم',60000,'mona'],['موقع لشركة ترحيل',120000,'ahmed'],['حملة إعلانية لمحل ملابس',80000,'mona'],['نظام حسابات لصيدلية',150000,'ahmed'],['توريد أجهزة لمدرسة',90000,'tarig'],['تدريب موظفين لمنظمة',70000,'hiba'],['مراجعة حسابات لمصنع',100000,'osman']];
const who=id=>E.find(e=>e.id===id);
function visitor(n,f,c){const v={id:'v'+Date.now(),n,r:'زائر',f,c,visitor:true,desk:[0,0],q:[],path:[],timer:0,p:[...SPOT.out]};V.push(v);return v}
const leave=v=>order(v,[go(SPOT.door),go(SPOT.out),run(()=>V.splice(V.indexOf(v),1))]);
function offer(){
 const[name,value,id]=PROJECTS[Math.random()*PROJECTS.length|0],w=who(id),s=who('sara');
 ask(s,`يا مدير، في اجتماع مع زبون داير "${name}" بقيمة ${fmt(value)} جنيه. ندخل معاه؟`,()=>{
  const v=visitor('الزبون',0,[.35,.35,.38]);meeting([v,s,w],16);order(v,[run(()=>leave(v))]);
  order(w,task(w,name,25));
  order(w,[run(()=>{S.projects++;money(value,'مشروع: '+name)}),say(w,`استلمنا ${fmt(value)} جنيه من مشروع ${name}.`),...home(w)]);
  order(s,home(s));
 });
}
function interview(){
 const s=who('sara');if(E.length>=deskSlots().length){addMsg('sara','ما في مكتب فاضي يا مدير، وسّع المكتب أول.');speak('ما في مكتب فاضي يا مدير، وسع المكتب أول.',s);return}
 if(V.length||pending)return;
 const used=E.map(e=>e.n),[n,f]=NAMES.find(x=>!used.includes(x[0]))||NAMES[0],r=ROLES[Math.random()*ROLES.length|0],c=[Math.random()*.7+.1,Math.random()*.6+.1,Math.random()*.7+.2];
 const v=visitor(n,f,c);v.r='متقدم: '+r;
 order(v,[go([9,-11.6],'جاي المقابلة'),wait(1e6,'في المقابلة',{sit:true,yaw:0})]);
 order(s,[go(SPOT.interview,'بتقابل '+n),wait(8,'بتقابل '+n),run(()=>{if(!ask(s,`يا مدير، قابلنا ${n} لوظيفة ${r}. التعيين والتجهيز 40,000 جنيه. نوظفو؟`,()=>{money(-40000,'تعيين '+n);hire({n,r,f,c},v);order(s,home(s))},()=>{leave(v);order(s,home(s))})){leave(v);order(s,home(s))}})]);
}
function hire(h,v){
 const id='h'+S.hired.length,taken=E.map(e=>e.desk+''),desk=deskSlots().find(d=>!taken.includes(d+''));
 const e={id,...h,pitch:h.f?1.2:.9,desk};S.hired.push(e);save();
 const live={...e};init(live);live.p=v?[...v.p]:seat(live);live.sit=false;E.push(live);if(v)V.splice(V.indexOf(v),1);buildWorld();order(live,home(live));
}
function expand(){
 if(S.level>=2)return'المكتب في أكبر حجم.';const cost=150000*(S.level+1);
 if(S.cash<cost)return'الخزنة ما كفاية للتوسعة.';
 S.level++;money(-cost,'توسعة المكتب');buildWorld();return'المكتب اتوسّع ✅';
}
function event(){
 const s=who('sara');if(V.length||s.q.length&&!s.idle){nextQ=10;return}
 const n=evi++%5;nextQ=20;
 if(n===0||n===2)offer();
 else if(n===1)ask(s,'يا مدير، في ورق لازم يتودى البنك. أمشي هسي؟',()=>order(s,[go(SPOT.door),go(SPOT.out,'ماشي البنك'),wait(15,'برا',{away:true}),...report(s,'رجعت من البنك، الورق اتسلم.'),...home(s)]));
 else if(n===3)interview();
 else if(S.level<2&&S.cash>150000*(S.level+1)+100000)ask(s,`يا مدير، الشركة كبرت. نوسّع المكتب بـ ${fmt(150000*(S.level+1))} جنيه؟`,()=>{expand();order(s,home(s))});
 else{const o=who('osman');ask(o,'يا مدير، فاتورة الكهرباء 15,000 جنيه. أدفعها؟',()=>{money(-15000,'فاتورة الكهرباء');order(o,home(o))})}
}
function initStaff(){
 const slots=deskSlots();
 S.hired.forEach(h=>E.push({...h,desk:h.desk||slots[E.length]}));
 E.forEach(init);if(S.hired.length)buildWorld();
}
