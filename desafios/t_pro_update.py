import re,threading,http.server,socketserver,functools,os,time
from playwright.sync_api import sync_playwright
SB=open('/home/claude/gx/stub_sb.txt').read()
src=open('/home/claude/treino-rafael/pro/index.html',encoding='utf-8').read()
cur=re.search(r'name="ev-build" content="([a-f0-9]+)"',src).group(1)
newer=src.replace(cur,'ffffffffffff',1)
with sync_playwright() as p:
    b=p.chromium.launch()
    def run(logged):
        pg=b.new_context(viewport={'width':390,'height':844}).new_page();hits={'nav':0,'probe':0}
        pg.route('**/*supabase*',lambda r:r.fulfill(body=SB,content_type='application/javascript'))
        def h(r):
            u=r.request.url
            if '?v=' in u: hits['probe']+=1;r.fulfill(body=newer,content_type='text/html')
            elif u.endswith('index.html'): hits['nav']+=1;r.fulfill(body=src,content_type='text/html')
            else: r.fulfill(status=404,body='')
        pg.route('http://pro.test/**',h)
        pg.add_init_script("setInterval(()=>{if(!document.body)return;var o=document.getElementById('evolute-auth');if(%s){if(o)o.remove();document.body.classList.add('evolute-authenticated')}else{if(!o){o=document.createElement('div');o.id='evolute-auth';document.body.appendChild(o)}document.body.classList.remove('evolute-authenticated')}},50)"%('true' if logged else 'false'))
        pg.goto('http://pro.test/pro/index.html');pg.wait_for_timeout(5500)
        return hits,pg.evaluate("!!document.getElementById('ev-upd')")
    print('na tela de login   → (carregamentos, aviso):',run(False),'(esperado: recarrega sozinho, 2 carregamentos)')
    print('já logado          → (carregamentos, aviso):',run(True),'(esperado: sem recarregar, aviso aparece)')
    b.close()
