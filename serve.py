import http.server, socketserver, functools, sys
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
H = functools.partial(Q, directory=r"C:\Users\Windows 11\Documents\cd-lookup")
class S(socketserver.ThreadingTCPServer):
    daemon_threads = True; allow_reuse_address = True
with S(("127.0.0.1", int(sys.argv[1])), H) as s:
    print("serving on", sys.argv[1], flush=True); s.serve_forever()
