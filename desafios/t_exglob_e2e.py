import json
from playwright.sync_api import sync_playwright
SB=open('/home/claude/gx/stub_sb.txt').read().replace("rpc:async()=>({data:null,error:null})","rpc:async(n,a)=>{(window.__rpc=window.__rpc||[]).push([n,a]);var d=null;if(n==='ev_ex_list')d=[];if(n==='ev_ex_global_is_dev')d=true;if(n==='ev_ex_global_list')d=[];if(n==='ev_ex_global_publish')d={ok:true};return{data:d,error:null}}")
UID='11111111-1111-1111-1111-111111111111'
dat=lambda n:{"n":n,"c":[1],"c2":[],"e":"Peito","t":"Isolado","l":1,"d":"","mp":"","ms":""}
lib=[{"key":"c:123456789","base":None,"data":dat("Meu exercício 1"),"del":False,"ts":1700000000000},{"key":"c:123456790","base":None,"data":dat("Meu exercício 2"),"del":False,"ts":1700000001000}]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_context(viewport={'width':390,'height':844}).new_page();errs=[]
    pg.on('console',lambda m:print('CONSOLE',m.type,m.text[:200]) if m.type in('warning','error') else None);pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*supabase*',lambda r:r.fulfill(body=SB,content_type='application/javascript'))
    pg.add_init_script("try{sessionStorage.setItem('evolute.autoEnter','1');localStorage.setItem('evolute.uid','%s');localStorage.setItem('evolute.u.%s.exlib',%s)}catch(e){}"%(UID,UID,json.dumps(json.dumps(lib))))
    pg.goto('file:///home/claude/treino-rafael/index.html');pg.wait_for_timeout(4000);pg.evaluate("window.dispatchEvent(new Event('evolute-cloud-ready'))");pg.wait_for_timeout(3000)
    r=pg.evaluate("(window.__rpc||[]).map(x=>x[0]+(x[1]&&x[1].p_key?':'+x[1].p_key:''))")
    print(r);print(errs[:3]);b.close()
