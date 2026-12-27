'use strict';
/* ---------- الأسعار ---------- */
const MK={BTCUSDT:{n:'بيتكوين',p:60000},ETHUSDT:{n:'إيثريوم',p:2500},PAXGUSDT:{n:'ذهب (أونصة رقمية)',p:2600}};
let live=false;
async function prices(){
 try{
  if(!navigator.onLine)throw 0;
  for(const k in MK){const r=await fetch('https://api.binance.com/api/v3/ticker/price?symbol='+k,{signal:AbortSignal.timeout(5000)});const v=+(await r.json()).price;if(!(v>0))throw 0;MK[k].p=v;MK[k].real=true}
  live=true;
 }catch(e){live=false;for(const k in MK){MK[k].p*=1+(Math.random()-.5)*.004}}
 if(tab==='trade'&&$('pc').style.display==='flex'&&document.activeElement.tagName!=='INPUT')render();
}
const src=()=>live?'🟢 أسعار حقيقية (Binance)':'🟠 ما في اتصال بالسعر الحقيقي: الأرقام محاكاة';
/* محفظة تجريبية مفصولة، بالدولار */
if(S.usd===undefined)S.usd=10000;
function trade(k,usd,buy){
 const p=MK[k].p,h=S.hold[k]||0;
 if(!(usd>0))return 'اكتب مبلغ صحيح.';
 if(buy){if(usd>S.usd)return 'رصيد المحفظة التجريبية ما كفاية.';S.usd-=usd;S.hold[k]=h+usd/p}
 else{const q=Math.min(h,usd/p);if(!q)return 'ما عندنا من الأصل ده.';S.usd+=q*p;S.hold[k]=h-q;usd=q*p}
 save();return (buy?'اشترينا ':'بعنا ')+MK[k].n+' بقيمة '+fmt(usd)+' دولار تجريبي.';
}

