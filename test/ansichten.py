import sys
from playwright.sync_api import sync_playwright
from umgebung import server,browser,BILDER,WURZEL
U=server()
want=sys.argv[1:] 
with sync_playwright() as p:
    b=browser(p)
    for dev,vw,vh,sc in (('d',1440,900,1),('m',390,844,2)):
        for look in ('karton','klar','papier'):
            c=b.new_context(viewport={'width':vw,'height':vh},device_scale_factor=sc,is_mobile=dev=='m',has_touch=dev=='m')
            c.add_init_script("try{localStorage.setItem('wb-look','%s')}catch(e){}"%look); g=c.new_page()
            g.on('pageerror',lambda e:print('ERR',e)); g.on('console',lambda m:m.type=='error' and 'favicon' not in m.text and print('CON',m.text[:200]))
            g.goto(U+'index.html'); g.wait_for_selector('.wb-board'); ids=g.evaluate("Object.fromEntries([...document.querySelectorAll('.kl-tile[data-id]')].map(e=>[e.querySelector('.kl-tile__title').textContent.trim(),e.dataset.id]))")
            for n,h in (('board','#wb/board'),('bauen','#wb/projekt/'+ids['Info-Postfach']),('klaeren','#wb/projekt/'+ids['Regelwerk Steuern']),('idee','#wb/projekt/'+ids['Raumbuchung']),('erproben','#wb/projekt/'+ids['Bistumsexplorer']),('einsatz','#wb/projekt/'+ids['Diversity-Trainings']),('grundsaetze','#wb/grundsaetze'),('ablauf','#wb/ablauf'),('verwaltung','#wb/verwaltung'),('portal',None)):
                if want and f'{dev}-{look}-{n}' not in want and n not in want and f'{look}-{n}' not in want: continue
                if h: g.evaluate("h=>{location.hash=h}",h)
                else: g.goto(U+'projekte.html')
                g.wait_for_timeout(450); g.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')")
                H=g.evaluate("Math.max(innerHeight,document.body.scrollHeight)"); ov=g.evaluate("document.documentElement.scrollWidth")-vw
                g.set_viewport_size({'width':vw,'height':H}); g.wait_for_timeout(150)
                g.evaluate("(()=>{const b=document.querySelector('.wb-board');if(b&&b.scrollWidth>b.clientWidth+20){b.style.scrollSnapType='none';b.scrollLeft=b.querySelector('.wb-col--bauen').offsetLeft-b.offsetLeft-16}})()"); g.wait_for_timeout(80)
                g.screenshot(path=f'{BILDER}/{dev}-{look}-{n}.png'); g.set_viewport_size({'width':vw,'height':vh}); print(dev,look,n,'ueber',ov)
            c.close()
