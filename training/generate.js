// node training/generate.js : يولّد 5000 جملة وجوابها في training/dataset.jsonl و js/answers.js
const fs=require('fs'),path=require('path');
const base=require('./data.js');
const L=s=>s.split('|');
/* أمثلة إضافية للأوامر */
const more={
 expense:L('مشت {n} في {x}|راحت {n} في {x}|{n} طارت في {x}|اديت العامل {n}|حاسبنا بتاع ال{x} ب {n}'),
 income:L('الزبون سلمنا {n}|استلمت {n}|نزلت لينا {n}|حصلنا {n} من العميل'),
 balance:L('القروش البقت قدر شنو|عندنا هسي كم|الخزنة وضعها شنو'),
 report:L('وصلت وين في {w}|{w} خلص ولا لسه|{w} وصل وين'),
};
/* كلام عام: كل نية ليها أمثلتها وأجوبتها */
const talk={
 howare:['كيفك|عامل كيف|صحتك كيف|مزاجك شنو الليلة|مرتاح في الشغل','الحمد لله تمام يا مدير، وإنت كيفك؟|بخير والحمد لله، جاهز للشغل.|تمام التمام، تسلم على السؤال.'],
 who:['إنت منو|عرفني بي نفسك|شغلك شنو هنا|وظيفتك شنو|اسمك منو','أنا {name}، {role} في الشركة.|معاك {name}، شغلي {role}.'],
 thanks:['شكرا ليك|تسلم|ما قصرت|يديك العافية|مشكور شديد','العفو يا مدير، دا واجبي.|الله يعافيك.|تسلم إنت يا مدير.'],
 praise:['شغلك ممتاز|أحسنت|برافو عليك|عمل جميل|أنا مبسوط منك','تسلم يا مدير، دي شهادة بعتز بيها.|الحمد لله إنه عجبك.'],
 blame:['شغلك ما عاجبني|إنت اتأخرت|في غلط في شغلك|ليه التأخير دا|الكلام دا ما مقبول','حقك علي يا مدير، وريني الغلط وين عشان أصلحو.|فهمتك يا مدير، حأركز أكتر.'],
 rest:['امشي ارتاح|خد ليك بريك|اشرب شاي|امشي فطر|كفاية شغل الليلة','تسلم يا مدير، ربع ساعة وبرجع.|الله يريحك، ما بطول.'],
 help:['محتاج مساعدة|بتقدر تعمل شنو|ساعدني|أقول ليك شنو|كيف استفيد منك','قول لي "جهز" أو "سوي" أي حاجة وبسجلها مهمة. والقروش عند عثمان، والأسعار عند طارق.'],
 advice:['رأيك شنو|تنصحني بي شنو|عندك اقتراح|نعمل شنو عشان الشغل يمشي|أديني فكرة','{advice}'],
 bye:['مع السلامة|انا ماشي|نتلاقى بكرة|تصبح على خير|باي','مع السلامة يا مدير.|في أمان الله، المكتب في إيد أمينة.'],
};
const who=[['sara','سارة','السكرتيرة','أقترح نرتب مواعيد الأسبوع من بدري.'],['osman','عثمان','المحاسب','أقترح نسجل أي منصرف في يومو.'],['tarig','طارق','المتداول','أقترح نجرب بالمحفظة التجريبية قبل أي قروش حقيقية.'],['mona','منى','التسويق','أقترح نبدا بإعلان صغير ونقيس نتيجتو.'],['ahmed','أحمد','المبرمج','أقترح نحفظ نسخة من الشغل كل يوم.'],['hiba','هبة','الموارد البشرية','أقترح اجتماع قصير مع الموظفين كل أسبوع.']];
const things=L('كهربا|ترحيل|ايجار|موية|نت|فطور|ورق|وقود|صيانة|مرتبات|اثاث|رصيد|ضيافة|نظافة|طباعة');
const works=L('التقرير|العقد|الاعلان|الموقع|الجدول|الاجتماع|العرض|الفاتورة|البوست|التصميم|الملف|المقابلة|الميزانية|الايميل|العينة');
const pre=['','طيب ','هسي ','اسمع ','عليك الله ','يا {name} ','يا {name} عليك الله ','خلاص '],post=['',' الليلة',' يا زول',' هسي',' لو سمحت'];
const reply={expense:'سجلت منصرف {amount} جنيه.',income:'سجلت إيراد {amount} جنيه.',balance:'الخزنة فيها {cash} جنيه.',price:'دي الأسعار: {prices}',task:'حاضر يا مدير، سجلت المهمة.',report:'دي المهام الجارية: {tasks}',greet:'أهلا يا مدير، تأمر بي شنو؟'};
const only={expense:['osman'],income:['osman'],balance:['osman'],price:['tarig']};
let seed=7;const rnd=n=>(seed=(seed*48271)%2147483647)%n;const pick=a=>a[rnd(a.length)];
const groups={};
for(const l of Object.keys(reply))groups[l]=[...new Set(base.data.filter(d=>d[1]===l).map(d=>d[0]))];
const tpl={...groups};for(const l in more)tpl[l]=tpl[l].concat(more[l]);for(const l in talk)tpl[l]=L(talk[l][0]);
const labels=Object.keys(tpl),seen=new Set(base.test.map(t=>t[0])),out=[];
let tries=0;
while(out.length<5000&&tries++<200000){
 const l=labels[out.length%labels.length],e=only[l]?who.find(w=>w[0]===only[l][0]):pick(who);
 const q=(pick(pre)+pick(tpl[l])+pick(post)).replace('{name}',e[1]).replace('{n}',(1+rnd(400))*500).replace('{x}',pick(things)).replace('{w}',pick(works));
 if(seen.has(q))continue;
 const a=(talk[l]?pick(L(talk[l][1])):reply[l]).replace('{name}',e[1]).replace('{role}',e[2]).replace('{advice}',e[3]).replace('{amount}',(q.match(/\d+/)||[''])[0]);
 seen.add(q);out.push({employee:e[0],intent:l,question:q,answer:a});
}
fs.writeFileSync(path.join(__dirname,'dataset.jsonl'),out.map(o=>JSON.stringify(o)).join('\n')+'\n');
const ans={};for(const l in talk)ans[l]=L(talk[l][1]);
fs.writeFileSync(path.join(__dirname,'../js/answers.js'),'const ANSWERS='+JSON.stringify(ans)+';\nconst ADVICE='+JSON.stringify(Object.fromEntries(who.map(w=>[w[0],w[3]])))+';\n');
console.log('جمل',out.length,'| نيات',labels.length);
