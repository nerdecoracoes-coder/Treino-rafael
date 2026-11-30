import re,json,base64,hashlib,sys
R='/home/claude/treino-rafael/index.html'
t=open(R,encoding='utf-8').read()
i=t.index("const pageData=")+len("const pageData=")
pdj,end=json.JSONDecoder().raw_decode(t[i:])
old=pdj['ficha'];h=base64.b64decode(old).decode('utf-8')
if 'function jrDrag' in h: sys.exit('já aplicado')
a=h.index('function jumpSheet(){');b=h.index('function go(d){')
fn=r'''/* evolute: lista do anel com reordenação (segurar meio segundo e arrastar) */
function jrRows(){return F.exercises.map(function(z,k){return '<button type="button" data-j="'+k+'" class="'+(k===GI?'cur ':'')+(z.completed?'dn':'')+'"><span class="nn">'+(k+1)+'</span><span class="tx"><b>'+esc(z.name)+'</b><small>'+esc(z.group||"")+'</small></span>'+(z.completed?'<span class="ok">Concluído</span>':'')+'<span class="jr-grip" aria-hidden="true"><i></i><i></i><i></i></span></button>'}).join("")}
function jrLocked(){try{return (typeof RX!=="undefined"&&!!RX)||!!(F&&F.shared)}catch(e){return false}}
function jrDrag(bg,sh){
 var HOLD=500,SLOP=8,st=null,swallow=false;
 var rm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 function rows(){return Array.prototype.slice.call(sh.querySelectorAll("button[data-j]"))}
 function clear(){st=null}
 function cancelHold(){if(st&&st.timer){clearTimeout(st.timer);st.timer=0}}
 function lift(){
  var rs=rows(),el=st.el;st.rs=rs;st.from=rs.indexOf(el);if(st.from<0){clear();return}
  st.h=el.offsetHeight||56;st.on=true;st.sc0=sh.scrollTop;st.to=st.from;
  rs.forEach(function(r){r.style.transition=rm?"none":"transform .24s cubic-bezier(.2,.8,.2,1)"});
  el.style.transition="none";el.classList.add("jr-lift");sh.classList.add("jr-on");
  try{navigator.vibrate&&navigator.vibrate(10)}catch(e){}}
 function paint(){
  var dy=st.cy-st.y0+(sh.scrollTop-st.sc0),n=st.rs.length;
  var to=Math.max(0,Math.min(n-1,Math.round(st.from+dy/st.h)));st.to=to;
  var lo=Math.max(0,Math.min(n-1,st.from))*st.h;
  var eff=Math.max(-st.from*st.h,Math.min((n-1-st.from)*st.h,dy));
  st.el.style.transform="translateY("+eff+"px) scale(1.03)";
  st.rs.forEach(function(r,k){if(k===st.from)return;var s=0;if(st.from<to&&k>st.from&&k<=to)s=-st.h;else if(st.from>to&&k>=to&&k<st.from)s=st.h;r.style.transform=s?"translateY("+s+"px)":""})}
 function auto(){
  if(!st||!st.on){return}
  var r=sh.getBoundingClientRect(),zone=56,v=0;
  if(st.cy<r.top+zone)v=-Math.ceil((r.top+zone-st.cy)/6);else if(st.cy>r.bottom-zone)v=Math.ceil((st.cy-(r.bottom-zone))/6);
  if(v){sh.scrollTop+=v;paint()}
  st.raf=requestAnimationFrame(auto)}
 function finish(cancel){
  if(!st)return;cancelHold();
  if(!st.on){clear();return}
  cancelAnimationFrame(st.raf);var s=st,from=s.from,to=cancel?s.from:s.to;swallow=true;setTimeout(function(){swallow=false},350);
  var settle=(to-from)*s.h;
  s.el.style.transition=rm?"none":"transform .26s cubic-bezier(.2,.9,.25,1), box-shadow .26s";
  s.el.style.transform="translateY("+settle+"px) scale(1)";s.el.classList.remove("jr-lift");
  var done=function(){
   s.rs.forEach(function(r){r.style.transition="none";r.style.transform=""});sh.classList.remove("jr-on");
   if(to!==from){
    flush();var cur=F.exercises[GI];var mv=F.exercises.splice(from,1)[0];F.exercises.splice(to,0,mv);
    GI=Math.max(0,F.exercises.indexOf(cur));
    var cs=sh.querySelectorAll("button[data-j]");Array.prototype.forEach.call(cs,function(c){c.remove()});
    sh.insertAdjacentHTML("beforeend",jrRows());
    try{sessPut()}catch(e){}try{render()}catch(e){}
    try{persistExec()}catch(e){}
    var ne=sh.querySelectorAll("button[data-j]")[to];if(ne){ne.classList.add("jr-drop");setTimeout(function(){ne.classList.remove("jr-drop")},400)}
   }
   clear()};
  s.fin=true;if(rm)done();else setTimeout(done,270)}
 sh.addEventListener("pointerdown",function(e){
  if(st&&st.fin)return;
  var el=e.target.closest&&e.target.closest("button[data-j]");if(!el||!sh.contains(el))return;
  if(jrLocked())return;
  st={el:el,x0:e.clientX,y0:e.clientY,cy:e.clientY,pid:e.pointerId,on:false,timer:0};
  st.timer=setTimeout(function(){st.timer=0;try{sh.setPointerCapture(st.pid)}catch(_){}lift();if(st&&st.on){paint();st.raf=requestAnimationFrame(auto)}},HOLD)},true);
 sh.addEventListener("pointermove",function(e){
  if(!st||e.pointerId!==st.pid)return;st.cy=e.clientY;
  if(!st.on){if(Math.abs(e.clientY-st.y0)>SLOP||Math.abs(e.clientX-st.x0)>SLOP){cancelHold();clear()}return}
  paint()},true);
 sh.addEventListener("pointerup",function(e){if(st&&e.pointerId===st.pid){if(st.on)finish(false);else{cancelHold();clear()}}},true);
 sh.addEventListener("pointercancel",function(e){if(st&&e.pointerId===st.pid){if(st.on)finish(true);else{cancelHold();clear()}}},true);
 /* com o dedo segurando, a lista não rola nem fecha */
 var stop=function(e){if(st&&st.on){e.preventDefault();e.stopImmediatePropagation()}};
 sh.addEventListener("touchmove",stop,{capture:true,passive:false});
 sh.addEventListener("touchend",function(e){if(st&&st.on)e.stopImmediatePropagation()},true);
 sh.addEventListener("contextmenu",function(e){if(st)e.preventDefault()});
 bg.addEventListener("click",function(e){if(swallow){e.stopImmediatePropagation();e.preventDefault()}},true)}
function jumpSheet(){var n=F.exercises.length,bg=document.createElement("div");bg.className="gxj-bg";bg.innerHTML='<div class="gxj" role="dialog" aria-label="Ir para exercício"><div class="gp"></div><h4>Ir para o exercício</h4>'+(jrLocked()?'':'<p class="jr-hint">Segure um exercício e arraste para mudar a ordem.</p>')+jrRows()+'</div>';
 bg.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-j]");if(b){flush();GI=+b.dataset.j;sessPut();pos(true);bg.remove();return}if(e.target===bg)bg.remove()});document.body.appendChild(bg);var sh=bg.querySelector(".gxj");jrDrag(bg,sh);sheetFx(bg,sh,".gp,h4");var c=bg.querySelector(".cur");if(c&&c.scrollIntoView)try{c.scrollIntoView({block:"center"})}catch(e){}}
'''
h=h[:a]+fn+h[b:]
css='''/* evolute: reordenar na lista do anel */
.gxj .jr-hint{margin:-4px 4px 8px;font-size:12px;color:#8b98a3}
.gxj button{position:relative;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.gxj .jr-grip{flex:none;display:grid;gap:3px;padding:0 4px;opacity:.38}
.gxj .jr-grip i{display:block;width:16px;height:2px;border-radius:2px;background:#cfd8de}
.gxj.jr-on{overflow:hidden}
.gxj button.jr-lift{z-index:5;background:#1b232a;box-shadow:0 14px 30px rgba(0,0,0,.55),0 0 0 1px rgba(255,106,31,.45);will-change:transform}
.gxj button.jr-drop{animation:jrDrop .38s ease-out}
@keyframes jrDrop{0%{background:rgba(255,106,31,.28)}100%{background:transparent}}
@media (prefers-reduced-motion:reduce){.gxj button.jr-drop{animation:none}}
'''
k=h.rindex('</style>');h=h[:k]+css+h[k:]
nw=base64.b64encode(h.encode('utf-8')).decode('ascii')
if t.count(old)!=1: sys.exit('ficha não única')
t=t.replace(old,nw)
bd=hashlib.sha1(t.encode('utf-8')).hexdigest()[:12]
t=re.sub(r'(<meta name="ev-build" content=")[a-f0-9]+(")',r'\g<1>'+bd+r'\2',t,count=1)
open(R,'w',encoding='utf-8').write(t);print('ok',bd)
open('/tmp/pg/ficha_new.html','w').write(h)
