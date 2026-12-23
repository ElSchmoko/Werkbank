"""Startet einen kleinen Server für SiteAssets/ und einen Browser. Braucht: pip install playwright, Chrome oder Chromium."""
import os, shutil, threading, functools
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BILDER = os.path.join(WURZEL, 'test', 'bilder')
os.makedirs(BILDER, exist_ok=True)

class Still(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()

def server(ordner='SiteAssets'):
    s = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Still, directory=os.path.join(WURZEL, ordner)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return 'http://localhost:%d/' % s.server_port

def browser(p):
    chrome = os.environ.get('CHROME') or shutil.which('google-chrome') or shutil.which('chromium')
    return p.chromium.launch(executable_path=chrome, args=['--no-sandbox']) if chrome else p.chromium.launch()
