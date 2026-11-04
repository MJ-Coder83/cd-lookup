import http.server, socketserver, functools, sys

# serve-dir.py <dir> <port> — threaded static server, quiet logs
directory = sys.argv[1]
port = int(sys.argv[2])

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

Handler = functools.partial(Q, directory=directory)

class S(socketserver.ThreadingTCPServer):
    daemon_threads = True
    allow_reuse_address = True

with S(("127.0.0.1", port), Handler) as httpd:
    print(f"serving {directory} on {port}", flush=True)
    httpd.serve_forever()
