"""Open Duet on this computer. Python 3.9+ only, no pip packages."""
import http.server
import pathlib
import webbrowser
from functools import partial
root=pathlib.Path(__file__).resolve().parent/'dist'
class Static(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.mjs':'text/javascript','.wasm':'application/wasm','.js':'text/javascript'}
if __name__=='__main__':
    with http.server.ThreadingHTTPServer(('127.0.0.1',0),partial(Static,directory=str(root))) as server:
        url='http://127.0.0.1:%d/'%server.server_port
        print('Duet is running at',url,'\nPress Ctrl+C to stop.',flush=True)
        webbrowser.open(url)
        try: server.serve_forever()
        except KeyboardInterrupt: pass
