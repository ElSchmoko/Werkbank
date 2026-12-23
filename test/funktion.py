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
    def prompt(): return g.evaluate("[...document.querySelectorAll('.wb-blatt .wb-z')].map(e=>e.textContent).join('\\n')")
    def block(j): return 'Fertig.\n```werkbank\n'+json.dumps(j,ensure_ascii=False)+'\n```'
    def einfuegen(j,erwarte='.wb-neues'):
        g.evaluate("t=>{document.activeElement.blur();const d=new DataTransfer();d.setData('text',t);document.body.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true}))}",block(j)); g.wait_for_selector(erwarte); g.wait_for_timeout(500)
    def offen(): return g.evaluate("(document.querySelector('.wb-l.is-auf')||{getAttribute(){return ''}}).getAttribute('data-luecke')")
    def nimm(n): g.click(f'.wb-opt:has(b:text-is("{n}"))'); g.wait_for_timeout(450)
    def auf(k): g.click(f'[data-luecke={k}]'); g.wait_for_timeout(200)
    def satz(): return ' '.join(g.inner_text('.wb-satz').split())
    # Idee: ein Feld, dann führt der Satz
    g.click('.kl-mast [data-act=new]'); t('Neue Idee: nur ein Feld',g.locator('#wb-new input,#wb-new textarea').count()==1)
    g.fill('#wb-new textarea','eine Anmeldung für Ferienfreizeiten'); g.click('#wb-new [type=submit]'); g.wait_for_selector('.wb-satz'); g.wait_for_timeout(400)
    t('Titel ohne Artikel, Text schon in der Lücke',g.inner_text('[data-ptitle]')=='Anmeldung für Ferienfreizeiten' and 'bauen wir eine Anmeldung für Ferienfreizeiten.' in satz())
    t('Erste leere Lücke ist offen, Cursor drin',offen()=='wer' and g.evaluate("document.activeElement.dataset.luecke")=='wer'); t('Datenschutz erkannt',g.locator('[data-stueck=Datenschutz]').count()==1)
    g.hover('.wb-opt:has(b:text-is("Ehrenamtliche"))'); g.wait_for_timeout(100); t('Vorschau zeigt, was in den Prompt käme',g.locator('.wb-z.is-neu:has-text("ohne Caritas-Konto")').count()==1); g.hover('.wb-satz'); g.mouse.move(5,5); g.wait_for_timeout(100); t('Vorschau geht wieder weg','Ehrenamtliche' not in prompt())
    nimm('Ehrenamtliche'); t('Gewählt: kurz im Satz, genau im Prompt','Für Ehrenamtliche bauen wir' in satz() and 'Für wen: Ehrenamtliche, oft unterwegs' in prompt()); t('Folgen der Wahl erkannt',g.locator('[data-stueck="das Handy"]').count()==1 and g.locator('[data-stueck="Zugang für Externe"]').count()==1)
    t('Führt zur nächsten Lücke',offen()=='heute'); g.keyboard.type('sammeln wir Zettel ein'); g.wait_for_timeout(150); t('Direkt in die Lücke geschrieben','Bisher: sammeln wir Zettel ein.' in prompt()); g.keyboard.press('Enter'); g.wait_for_timeout(250)
    t('Enter führt weiter',offen()=='klappt' and 'Bisher sammeln wir Zettel ein.' in satz()); nimm('es schnell geht'); t('Alle Pflichtlücken gefüllt',g.locator('[data-act=zu-bauen]').count()==1 and 'unter einer Minute' in prompt() and 'Das fehlt noch' not in prompt())
    t('dann die freiwilligen',offen()=='ohne'); g.click('[data-weiter]'); g.wait_for_timeout(200); t('Überspringen',offen()=='dazu'); g.keyboard.type('Eltern bekommen eine Bestätigung per Mail'); g.wait_for_timeout(200); t('Beim Schreiben erkannt: Nachrichten',g.locator('[data-stueck="Nachrichten nach draußen"]').count()==1); g.keyboard.press('Enter'); g.wait_for_timeout(300)
    t('Freier Text liegt im Satz','Außerdem: Eltern bekommen' in satz()); g.keyboard.press('Escape'); g.wait_for_timeout(150); t('Esc schließt',g.locator('.wb-wahl').count()==0)
    g.click('[data-stueck="das Handy"] button'); g.wait_for_timeout(200); auf('ohne'); g.keyboard.type('Warteliste am Handy'); g.keyboard.press('Escape'); g.wait_for_timeout(200); t('Entferntes kommt nicht von selbst wieder',g.locator('[data-stueck="das Handy"]').count()==0)
    g.click('[data-act=zu-bauen]'); g.wait_for_timeout(700); t('Bauen: erste Version steht schon im Satz','Heute bauen wir die erste Version.' in satz() and 'Es klappt, wenn der wichtigste Ablauf einmal läuft' in satz() and '## Beschreibung' in prompt() and 'oft unterwegs' in prompt())
    # Rest mit Claude klären, Beschreibung komplett -> von selbst weiter, Rückgängig
    g.click('.kl-back'); g.wait_for_selector('.wb-board'); g.click('.kl-tile:has-text("Regelwerk Steuern") a'); g.wait_for_selector('.wb-satz'); g.wait_for_timeout(400)
    t('Prompt nennt, was fehlt','Das fehlt noch: Was bauen wir? Woran merkst du' in prompt()); g.click('[data-bitte=skizze]'); g.wait_for_selector('.wb-holen'); t('Entwürfe: eigener Auftrag','drei sehr verschiedene Entwürfe' in g.evaluate("navigator.clipboard.readText()"))
    einfuegen({'projekt':'Regelwerk Steuern','beschreibung':{'was':'eine Suche über alle Regeln','fertig':'jede Regel in zwei Klicks da ist'}}); t('Beschreibung komplett: von selbst zum Bauen',g.locator('.wb-p--bauen').count()==1)
    g.click('[data-act=zurueck]'); g.wait_for_timeout(600); t('Rückgängig: wieder mitten in der Runde',g.locator('.wb-p--klaeren .wb-holen').count()==1); g.click('[data-act=weiterpacken]'); g.wait_for_timeout(200); t('Satz ändern, Lücke wieder leer',g.locator('[data-luecke=was].is-leer').count()==1)
    # Bauen: vorausgefüllt
    g.click('.kl-back'); g.wait_for_selector('.wb-board'); g.click('text=Info-Postfach'); g.wait_for_selector('.wb-satz'); g.wait_for_timeout(400); x=prompt(); print('     Zeichen Bauen',len(x))
    t('Satz ist fertig vorausgefüllt',g.locator('.wb-wahl').count()==0 and 'Heute bauen wir die Weiterleitung an Dienststellen. Es klappt, wenn eine Mail in zwei Klicks' in satz() and len(x)<1000)
    auf('was'); nimm_txt='.wb-opt:has-text("Standardantworten zum Bearbeiten")'; g.click(nimm_txt); g.wait_for_timeout(400); t('Vorschlag bringt sein Ziel mit','Es klappt, wenn das Team Texte' in satz())
    auf('art'); nimm('reparieren wir'); t('Andere Art: Lücke geht auf, Regel im Prompt',offen()=='was' and 'Nenn erst die Ursache' in prompt() and 'der Fehler weg ist' in satz()); t('Notiz als Vorschlag',g.locator('.wb-opt:has-text("Aus den Notizen"):has-text("Rechnungen rutschen")').count()==1); nimm('das Speichern'); t('Kurz und genau','reparieren wir das Speichern' in satz() and 'Einträge fehlen oder kommen doppelt' in prompt())
    auf('dazu'); g.keyboard.type('Anhänge fehlen'); g.keyboard.press('Enter'); g.wait_for_timeout(250); t('Notiz dazu, Lücke wieder frei',g.locator('[data-stueck="Anhänge fehlen"]').count()==1 and g.evaluate("document.activeElement.textContent")==''); g.keyboard.type('Zweite Sache'); g.click('.wb-kopieren'); g.wait_for_timeout(400); g.screenshot(path=BILDER+'/kopiert.png')
    cp=g.evaluate("navigator.clipboard.readText()"); t('Kopiert ist genau das Gelesene, auch frisch Getipptes','- Zweite Sache' in cp and cp.startswith('# Info-Postfach · Bauen')); g.wait_for_selector('.wb-holen'); t('Karte heißt In Claude',g.locator('.wb-objekt :text("In Claude")').count()==1)
    g.click('.wb-wort'); g.wait_for_timeout(200); t('Feierabend kopierbar','```werkbank' in g.evaluate("navigator.clipboard.readText()"))
    g.click('.wb-holen'); g.wait_for_timeout(400); t('Leere Vorlage wird nicht übernommen',g.locator('.wb-perr').count()==1 and g.locator('.wb-neues').count()==0)
    e5={'projekt':'Info-Postfach','stand':'Weiterleitung steht.','version':'0.5','geprueft':'12 Testmails','weiter':[{'titel':'die Erkennung von Rechnungen','fertig':'20 richtig liegen'}],'entscheidungen':[{'titel':'Adressen aus Liste','grund':'eine Quelle'}],'erledigt':['KDG','Rechnungen rutschen manchmal in Akut'],'projektdatei':True}
    g.evaluate("t=>navigator.clipboard.writeText(t)",block(dict(e5,projekt='Mediathek'))); g.evaluate("dispatchEvent(new Event('focus'))"); g.wait_for_timeout(700); t('Fremdes Ergebnis wird nicht von selbst übernommen',g.locator('.wb-neues').count()==0)
    g.click('.wb-holen'); g.wait_for_timeout(400); t('Fremdes Ergebnis: Rückfrage',g.locator('dialog[open]:has-text("Mediathek")').count()==1); g.keyboard.press('Escape'); g.wait_for_timeout(450)
    g.evaluate("t=>navigator.clipboard.writeText(t)",block(e5)); g.evaluate("dispatchEvent(new Event('focus'))"); g.wait_for_selector('.wb-neues'); g.wait_for_timeout(500); t('Beim Zurückkommen liegt es schon da',g.inner_text('.wb-neues__v')=='0.5'); g.screenshot(path=BILDER+'/ergebnis.png')
    t('Der nächste Satz steht bereit','Heute bauen wir die Erkennung von Rechnungen. Es klappt, wenn 20 richtig liegen.' in satz())
    t('KDG bleibt offen, Claude fragt nur',not g.is_checked('[data-item=kdg]') and g.locator('.wb-frage:has-text("Claude meint: ja")').count()==1)
    t('nur erledigte Notiz weg','Rechnungen rutschen' not in satz() and 'Anhänge fehlen' in satz())
    einfuegen({'stand':'Alt.','version':'0.6','naechstes':'Altes Format'},'.wb-neues__v:text("0.6")'); t('altes Format geht noch','bauen wir Altes Format' in satz())
    auf('achte'); nimm('vorhandene Daten'); t('Besonderheit dazugelegt, Claude prüft mit',g.locator('.wb-pruefen:has-text("Vorhandene Daten")').count()==1 and 'Bitte mitprüfen: Vorhandene Daten' in prompt()); g.keyboard.type('Barrierefreiheit prüfen lassen'); g.keyboard.press('Enter'); g.wait_for_timeout(250); t('Eigene Besonderheit',g.locator('[data-stueck="Barrierefreiheit prüfen lassen"]').count()==1); g.keyboard.press('Escape')
    # Nur Tastatur
    g.focus('[data-luecke=klappt]'); g.keyboard.press('Enter'); g.wait_for_timeout(200); g.keyboard.press('ArrowDown'); g.keyboard.press('Tab'); g.keyboard.press('Enter'); g.wait_for_timeout(400); t('Nur mit Tastatur gewählt',g.locator('[data-luecke=klappt]:not(.is-leer)').count()==1 and g.locator('.wb-wahl').count()==0)
    g.click('[data-act=advance]'); g.wait_for_timeout(300); t('Offene Fragen: Rückfrage',g.locator('dialog[open]:has-text("noch offen")').count()==1); g.keyboard.press('Escape'); g.wait_for_timeout(450)
    for s in ('.wb-frage','.wb-pruefen label'):
        while g.locator(s+':has(input:not(:checked))').count(): g.locator(s+':has(input:not(:checked))').first.click(); g.wait_for_timeout(60)
    t('Alles beantwortet',g.locator('.wb-fragen.is-voll').count()==1); g.wait_for_timeout(900)
    vor=satz(); g.reload(); g.wait_for_selector('.wb-fragen'); g.wait_for_timeout(500); t('nach Neuladen derselbe Satz',satz()==vor and g.locator('.wb-fragen.is-voll').count()==1)
    # Link zum Claude-Projekt
    g.goto(U+'index.html#wb/grundsaetze'); g.wait_for_selector('#wb-link-f'); g.fill('#wb-link-f input','https://boese.example/'); g.click('#wb-link-f button'); g.wait_for_timeout(200); t('Fremder Link abgelehnt',g.evaluate("!document.querySelector('.kl-list').innerText.includes('Link zum Claude')"))
    g.fill('#wb-link-f input','https://claude.ai/project/abc'); g.click('#wb-link-f button'); g.wait_for_timeout(300); g.goto(U+'index.html'); g.wait_for_selector('.wb-board'); g.click('text=Info-Postfach'); g.wait_for_selector('.wb-satz'); g.wait_for_timeout(400)
    g.evaluate("()=>{window.open=function(u){window._auf=u}}"); g.click('.wb-kopieren'); g.wait_for_timeout(400); t('Kopieren öffnet das Claude-Projekt',g.evaluate("window._auf")=='https://claude.ai/project/abc'); g.wait_for_selector('.wb-holen')
    g.evaluate("()=>{navigator.clipboard.readText=()=>Promise.reject(new Error('x'))}"); g.click('.wb-holen'); g.wait_for_timeout(200); t('Zwischenablage gesperrt: Feld erscheint',g.locator('.wb-slot:visible').count()==1)
    g.fill('[data-pastetext]',block({'stand':'Von Hand eingefügt.','version':'0.7'})); g.wait_for_selector('.wb-neues__v:text("0.7")'); t('Einfügen ins Feld geht',True)
    g.set_input_files('[data-bild]',WURZEL+'/SiteAssets/werkbank/demo/t-map.jpg'); g.wait_for_timeout(900); t('Bild hochgeladen',g.get_attribute('.wb-objekt img','src').startswith('data:image/jpeg'))
    g.goto(U+'projekte.html'); g.wait_for_selector('.wb-klein'); t('Bild im Intranet',g.locator('.kl-tile:has-text("Info-Postfach") img').get_attribute('src').startswith('data:image'))
    g.fill('#wb-idee-t','Schlüssel ausleihen dauert ewig. Man sucht immer die Person.'); g.click('.wb-idee [type=submit]'); g.wait_for_timeout(300); t('Idee eingereicht',g.locator('.kl-list:has-text("Schlüssel ausleihen dauert ewig")').count()==1)
    g.goto(U+'index.html'); g.wait_for_selector('.wb-board'); t('Idee auf dem Board',g.locator('.wb-col--idee:has-text("Schlüssel ausleihen")').count()==1)
    t('keine Skriptfehler '+str(er),not er)
    # Finger
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2); g=c.new_page(); g.goto(U+'index.html'); g.wait_for_selector('.wb-board'); t('Handy startet bei Bauen',g.get_attribute('.wb-schritte [data-s=bauen]','aria-selected')=='true')
    g.tap('.wb-schritte [data-s=einsatz]'); g.wait_for_timeout(700); t('Wechsel Im Einsatz',g.get_attribute('.wb-schritte [data-s=einsatz]','aria-selected')=='true')
    g.goto(U+'index.html#wb/board'); g.evaluate("location.hash='#wb/projekt/'+document.querySelector('.kl-tile[data-id]').dataset.id"); g.wait_for_timeout(500); g.locator('[data-luecke=heute]:not(.is-auf),[data-luecke=klappt]:not(.is-auf)').first.tap(); g.wait_for_timeout(500); t('Lücke antippen: Auswahl ohne Tastatur',g.locator('.wb-opt').count()>2 and not g.evaluate("document.activeElement.isContentEditable")); g.tap('[data-selbst]'); g.wait_for_timeout(200); t('Selbst schreiben setzt den Cursor',g.evaluate("document.activeElement.isContentEditable")); g.locator('.wb-opt').first.tap(); g.wait_for_timeout(500); t('Handy: nichts ragt heraus',g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    # SharePoint nachgestellt
    g=b.new_page(); g.goto(U+'index.html'); g.wait_for_selector('.wb-board')
    r=g.evaluate("""async()=>{const log=[];const f=window.fetch;window.fetch=async(u,o)=>{o=o||{};log.push([o.method||'GET',u.replace(/^.*_api/,''),o.headers&&o.headers['Content-Type'],o.body instanceof Blob?'blob':o.body]);const J=(x,s)=>new Response(JSON.stringify(x),{status:s||200});if(/contextinfo/.test(u))return J({d:{GetContextWebInformation:{FormDigestValue:'x',FormDigestTimeoutSeconds:1800}}});if(/files\\/add/.test(u))return J({d:{ServerRelativeUrl:'/sites/W/SiteAssets/werkbank/bilder/p.jpg'}});if(/bilder'\\)\\?/.test(u))return J({error:{message:{value:'weg'}}},404);if(/folders$/.test(u))return J({d:{}},201);return J({d:{Exists:true}})};const s=new WB.SpStore('https://x.sharepoint.com/sites/W');const url=await s.saveImage(7,new Blob(['x']));window.fetch=f;const o=WB.map.portfolio;return {url,log,mit:'WbBild' in o.to({titel:'a',bild:'/b.jpg'}),ohne:'WbBild' in o.to({titel:'a'})}}""")
    t('SharePoint: Bild landet im Ordner',r['url'].endswith('p.jpg') and any('folders' in l[1] for l in r['log']) and r['log'][-1][3]=='blob' and r['log'][-1][2]=='application/octet-stream'); t('WbBild nur mit Bild',r['mit'] and not r['ohne']); print(json.dumps([l[:2] for l in r['log']])[:600])
print(ok,'Prüfungen bestanden')
