'use strict';
/* ---------- الصوت ---------- */
function speak(text,e){
 if(!S.snd)return;
 if(window.Android)return Android.speak(text,e?e.pitch:1);
 if(!window.speechSynthesis)return;
 speechSynthesis.cancel();
 const u=new SpeechSynthesisUtterance(text.replace(/[^\u0600-\u06FF0-9a-zA-Z .,،؟!:%\n-]/g,''));
 u.lang='ar-SA';const v=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('ar'));
 if(v.length)u.voice=v.find(x=>x.localService)||v[0];
 u.pitch=e?e.pitch:1;speechSynthesis.speak(u);
}

