// node training/build.js : بيجمع اللعبة في ملف واحد office.html
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(root,f),'utf8');
const h=rd('index.html').replace(/<link rel="stylesheet" href="(.*?)">/,(m,f)=>'<style>'+rd(f)+'</style>').replace(/<script src="(.*?)"><\/script>/g,(m,f)=>"<script>\n"+rd(f)+"</script>");
fs.writeFileSync(path.join(root,'office.html'),h);
