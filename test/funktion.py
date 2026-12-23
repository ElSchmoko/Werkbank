import re,json
from playwright.sync_api import sync_playwright
from umgebung import server,browser,BILDER,WURZEL
U=server(); ok=0
def t(n,c):
    global ok; print(('ok   ' if c else 'FEHLER ')+n); ok+=bool(c)
with sync_playwright() as p:
    b=browser(p); c=b.new_context(viewport={'width':1440,'height':1000}); c.grant_permissions(['clipboard-read','clipboard-write']); g=c.new_page(); er=[]
    g.on('pageerror',lambda e:er.append(str(e)))
    g.goto(U+'index.html'); g.wait_for_selector('.wb-board')
    t('Standard ist Karton',g.get_attribute('.kl[data-look]','data-look')=='karton')
    t('keine Balken',g.locator('.wb-board .tk,.wb-board progress').count()==0)
    t('Teaser auf jeder Karte',g.evaluate("[...document.querySelectorAll('.wb-board .kl-tile')].every(e=>e.querySelector('.kl-tile__text'))"))
    t('Icons tragen Text',g.evaluate("[...document.querySelectorAll('.kl-marks li')].every(e=>e.title&&e.querySelector('.kl-vh').textContent)"))
    g.click('.wb-legende [data-m=ki]'); t('Filter KI: 2 Karten hell',g.evaluate("document.querySelectorAll('.kl-tile[data-id]:not(.is-fade)').length")==2); g.click('.wb-legende [data-m=ki]')
    g.click('[data-look-set=papier]'); t('Papier',g.get_attribute('.kl[data-look]','data-look')=='papier'); g.reload(); g.wait_for_selector('.wb-board'); t('Look bleibt',g.get_attribute('.kl[data-look]','data-look')=='papier'); g.click('[data-look-set=karton]')
    g.drag_and_drop('.kl-tile:has-text("Raumbuchung")','.wb-col--klaeren'); g.wait_for_timeout(300); t('Karte gezogen',g.locator('.wb-col--klaeren .kl-tile').count()==2)
    g.click('text=Info-Postfach'); g.wait_for_selector('.wb-stapel'); g.wait_for_timeout(300)
    def prompt():
        g.click('.wb-blatt__lesen'); x=g.input_value('[data-prompttext]'); g.click('#wb-prompt [data-kl-close]'); g.wait_for_timeout(450); return x
    x0=prompt(); t('Prompt: Projekt, Stand, KDG, Ablauf',all(k in x0 for k in ('## Projekt','## Stand','KDG klären','```werkbank','Nächster Schritt'))); print('     Zeichen',len(x0))
    h0=g.evaluate("document.querySelector('[data-dicke] i').offsetHeight")
    g.click('[data-zettel=entscheidungen]'); g.wait_for_timeout(400); t('Zettel per Klick raus',g.locator('.wb-lose [data-zettel=entscheidungen]').count()==1 and 'Entscheidungen (gelten)' not in prompt())
    a=g.locator('[data-zettel=projekt]').bounding_box(); z=g.locator('.wb-lose').bounding_box()
    g.mouse.move(a['x']+60,a['y']+15); g.mouse.down(); g.mouse.move(a['x']+90,a['y']+60,steps=4); g.wait_for_timeout(50); g.screenshot(path=BILDER+'/zug.png',clip={'x':840,'y':285,'width':520,'height':900}); g.mouse.move(z['x']+300,z['y']+20,steps=8); g.mouse.up(); g.wait_for_timeout(450)
    t('Zettel gezogen',g.locator('.wb-lose [data-zettel=projekt]').count()==1)
    h1=g.evaluate("document.querySelector('[data-dicke] i').offsetHeight"); t(f'Stapel wird duenner ({h0} -> {h1})',h1<h0)
    a=g.locator('.wb-lose [data-zettel=projekt]').bounding_box(); s=g.locator('.wb-zettel').bounding_box()
    g.mouse.move(a['x']+30,a['y']+15); g.mouse.down(); g.mouse.move(s['x']+200,s['y']+60,steps=8); g.mouse.up(); g.wait_for_timeout(450); t('und zurueck',g.locator('.wb-zettel [data-zettel=projekt]').count()==1)
    g.click('[data-zettel="m.personendaten"]'); g.wait_for_timeout(300); t('Personendaten bleiben fest',g.locator('.wb-zettel [data-zettel="m.personendaten"]').count()==1)
    g.click('[data-karte=fehler]'); g.wait_for_timeout(450); g.fill('[data-heute]','Speichern klappt nicht'); x=prompt(); t('Karte Reparieren',' Ursache' in x and 'Heute: Speichern klappt nicht' in x and 'nächsten Version' not in x)
    a=g.locator('[data-karte=schliff]').bounding_box(); s=g.locator('.wb-blatt').bounding_box()
    g.mouse.move(a['x']+40,a['y']+40); g.mouse.down(); g.mouse.move(s['x']+200,s['y']+80,steps=8); g.mouse.up(); g.wait_for_timeout(450); t('Karte gezogen, Text bleibt','Keine neuen Funktionen' in prompt() and g.input_value('[data-heute]')=='Speichern klappt nicht')
    g.focus('[data-zettel=stand]'); g.keyboard.press('Enter'); g.wait_for_timeout(400); t('Tastatur',g.locator('.wb-lose [data-zettel=stand]').count()==1)
    g.click('[data-act=copy]'); g.wait_for_timeout(750); g.screenshot(path=BILDER+'/kopiert.png',clip={'x':840,'y':285,'width':520,'height':900}); cp=g.evaluate("navigator.clipboard.readText()"); t('kopiert',cp.startswith('# Werkbank: Info-Postfach')); t('Ablage wartet',g.locator('.wb-ablage.is-wartet').count()==1)
    g.wait_for_timeout(1800)
    g.click('.wb-merkmale label:has-text("Öffentlich")'); g.wait_for_timeout(300); t('Merkmal wird Zettel und Pruefpunkt',g.locator('[data-zettel="m.oeffentlich"]').count()==1 and g.locator('.wb-gate:has-text("Freigabe")').count()==1)
    block='Fertig.\n```werkbank\n{"stand":"Weiterleitung steht.","version":"0.5","naechstes":"KDG klären.","entscheidungen":[{"titel":"Adressen aus Liste","grund":"eine Quelle"}],"erledigt":["kdg"]}\n```'
    g.evaluate("t=>{document.activeElement.blur();const d=new DataTransfer();d.setData('text',t);document.body.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true}))}",block); g.wait_for_timeout(500)
    t('Einfuegen von ueberall oeffnet Pruefung',g.locator('.wb-changes li').count()==5); g.screenshot(path=BILDER+'/ergebnis.png'); g.click('[data-act=apply]'); g.wait_for_timeout(700)
    t('uebernommen: Version, Punkt, neuer Schritt',g.inner_text('.wb-objekt .kl-tile__v')=='0.5' and g.is_checked('[data-item=kdg]') and 'KDG klären' in g.get_attribute('[data-heute]','placeholder')); t('Stapel zurueckgesetzt',g.locator('.wb-lose .wb-z').count()==1)
    g.set_input_files('[data-bild]',WURZEL+'/SiteAssets/werkbank/demo/t-map.jpg'); g.wait_for_timeout(900); t('Bild hochgeladen',g.get_attribute('.wb-objekt img','src').startswith('data:image/jpeg'))
    g.goto(U+'projekte.html'); g.wait_for_selector('.wb-klein'); t('Bild im Intranet',g.locator('.kl-tile:has-text("Info-Postfach") img').get_attribute('src').startswith('data:image'))
    g.fill('#wb-idee-t','Schlüssel ausleihen dauert ewig. Man sucht immer die Person.'); g.click('.wb-idee [type=submit]'); g.wait_for_timeout(300); t('Idee eingereicht',g.locator('.kl-list:has-text("Schlüssel ausleihen dauert ewig")').count()==1)
    g.goto(U+'index.html'); g.wait_for_selector('.wb-board'); t('Idee auf dem Board',g.locator('.wb-col--idee:has-text("Schlüssel ausleihen")').count()==1)
    t('keine Skriptfehler '+str(er),not er)
    # Finger
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2); g=c.new_page(); g.goto(U+'index.html'); g.wait_for_selector('.wb-board'); t('Handy startet bei Bauen',g.get_attribute('.wb-schritte [data-s=bauen]','aria-selected')=='true')
    g.tap('.wb-schritte [data-s=einsatz]'); g.wait_for_timeout(700); t('Wechsel Im Einsatz',g.get_attribute('.wb-schritte [data-s=einsatz]','aria-selected')=='true')
    g.goto(U+'index.html#wb/board'); g.evaluate("location.hash='#wb/projekt/'+document.querySelector('.kl-tile[data-id]').dataset.id"); g.wait_for_timeout(500); n=g.locator('.wb-zettel .wb-z').count(); g.locator('.wb-zettel .wb-z:not(.is-fest)').first.tap(); g.wait_for_timeout(400); t('Zettel antippen',g.locator('.wb-zettel .wb-z').count()==n-1)
    # SharePoint nachgestellt
    g=b.new_page(); g.goto(U+'index.html'); g.wait_for_selector('.wb-board')
    r=g.evaluate("""async()=>{const log=[];const f=window.fetch;window.fetch=async(u,o)=>{o=o||{};log.push([o.method||'GET',u.replace(/^.*_api/,''),o.headers&&o.headers['Content-Type'],o.body instanceof Blob?'blob':o.body]);const J=(x,s)=>new Response(JSON.stringify(x),{status:s||200});if(/contextinfo/.test(u))return J({d:{GetContextWebInformation:{FormDigestValue:'x',FormDigestTimeoutSeconds:1800}}});if(/files\\/add/.test(u))return J({d:{ServerRelativeUrl:'/sites/W/SiteAssets/werkbank/bilder/p.jpg'}});if(/bilder'\\)\\?/.test(u))return J({error:{message:{value:'weg'}}},404);if(/folders$/.test(u))return J({d:{}},201);return J({d:{Exists:true}})};const s=new WB.SpStore('https://x.sharepoint.com/sites/W');const url=await s.saveImage(7,new Blob(['x']));window.fetch=f;const o=WB.map.portfolio;return {url,log,mit:'WbBild' in o.to({titel:'a',bild:'/b.jpg'}),ohne:'WbBild' in o.to({titel:'a'})}}""")
    t('SharePoint: Bild landet im Ordner',r['url'].endswith('p.jpg') and any('folders' in l[1] for l in r['log']) and r['log'][-1][3]=='blob' and r['log'][-1][2]=='application/octet-stream'); t('WbBild nur mit Bild',r['mit'] and not r['ohne']); print(json.dumps([l[:2] for l in r['log']])[:600])
print(ok,'Prüfungen bestanden')
