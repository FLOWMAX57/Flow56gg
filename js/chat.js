'use strict';
/* ---------- المحادثة ---------- */
let cur=null;
function addMsg(id,t,me){(S.chats[id]=S.chats[id]||[]).push({t,me});S.chats[id]=S.chats[id].slice(-40);save()}
function drawChat(){$('log').innerHTML=(S.chats[cur.id]||[]).map(m=>`<div class="msg ${m.me?'me':'them'}">${esc(m.t)}</div>`).join('');$('log').scrollTop=1e9}
function openChat(e){cur=e;closeAll();$('cName').textContent=e.n+' — '+e.r;$('chat').style.display='flex';if(!(S.chats[e.id]||[]).length)addMsg(e.id,`أهلا يا مدير، أنا ${e.n}، ${e.r}.`);drawChat()}
async function sendTo(e,text){
 addMsg(e.id,text,true);if(cur===e)drawChat();
 const cmd=command(e,text),res=cmd?{a:cmd}:brain(e,text);let a=res.a;
 if(!cmd&&S.ai.on){if(cur===e)$('log').insertAdjacentHTML('beforeend','<div class="msg them">...</div>');
  try{a=await llm(e,res.free?'':res.a)||a}catch(x){a+=' (الموديل المحلي ما رد)'}}
 addMsg(e.id,a);if(cur===e)drawChat();speak(a,e);if(cmd)setTimeout(()=>{if(cur===e)closeAll()},1500);return a;
}
$('send').onclick=()=>{const v=$('inp').value.trim();if(v){$('inp').value='';sendTo(cur,v)}};
$('inp').onkeydown=ev=>{if(ev.key==='Enter')$('send').click()};
const heard=t=>{if(cur){$('inp').value=t;$('send').click()}};
$('mic').onclick=()=>{
 if(window.Android)return Android.listen();
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;
 const no=()=>{$('inp').placeholder='استخدم مايك الكيبورد 🎤';$('inp').focus()};
 if(!R)return no();const r=new R();r.lang='ar-SD';r.onresult=ev=>{$('inp').value=ev.results[0][0].transcript;$('send').click()};r.onerror=no;r.start();$('inp').placeholder='بسمعك...';
};

