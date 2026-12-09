import re,hashlib,sys
R='/home/claude/treino-rafael/pro/index.html'
t=open(R,encoding='utf-8').read()
if 'ev-build' in t: sys.exit('já aplicado')
JS=r'''<meta name="ev-build" content="x"><script>(function(){try{var me=(document.querySelector("meta[name=ev-build]")||{}).content;if(!me||!/^https?:$/.test(location.protocol))return;var last=0;
function onLogin(){return !!document.getElementById("evolute-auth")&&!(document.body&&document.body.classList.contains("evolute-authenticated"))}
function banner(){if(document.getElementById("ev-upd")||!document.body)return;var b=document.createElement("button");b.id="ev-upd";b.type="button";b.textContent="Nova versão disponível. Toque para atualizar";b.style.cssText="position:fixed;left:16px;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:2147483000;min-height:48px;border:0;border-radius:14px;background:#ff681c;color:#1a0b02;font:800 14px/1.2 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.45)";b.onclick=function(){location.reload()};document.body.appendChild(b)}
function chk(){if(Date.now()-last<15000)return;last=Date.now();fetch(location.pathname+"?v="+Date.now(),{cache:"no-store"}).then(function(r){return r.text()}).then(function(t){var m=t.match(/name="ev-build" content="([a-f0-9]+)"/);if(!m||m[1]===me)return;if(!onLogin()){banner();return}var k="evBuildReload";try{if(sessionStorage.getItem(k)===m[1])return;sessionStorage.setItem(k,m[1])}catch(e){}location.reload()}).catch(function(){})}
setTimeout(chk,2500);setInterval(function(){if(document.visibilityState==="visible")chk()},60000);document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")chk()})}catch(e){}})();
try{if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register("../sw.js").catch(function(){})}catch(e){}</script>
'''
a='<meta charset="utf-8">'
assert t.count(a)==1
t=t.replace(a,a+'\n'+JS,1)
bd=hashlib.sha1(t.encode('utf-8')).hexdigest()[:12]
t=t.replace('<meta name="ev-build" content="x">','<meta name="ev-build" content="%s">'%bd,1)
open(R,'w',encoding='utf-8').write(t);print('ok',bd)
