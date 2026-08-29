"""Local static server — picks a free port if the preferred one is busy."""
import http.server
import socket
import socketserver
import threading
import webbrowser
import os
from typing import Optional

PREFERRED_PORT = 8080
FALLBACK_PORTS = (3000, 5000, 8765, 8888, 9090, 5500, 7000)


def port_is_free(port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            sock.bind(("", port))
            return True
        except OSError:
            return False


def find_free_port() -> int:
    if port_is_free(PREFERRED_PORT):
        return PREFERRED_PORT
    for port in FALLBACK_PORTS:
        if port != PREFERRED_PORT and port_is_free(port):
            return port
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind(("", 0))
        return sock.getsockname()[1]


def lan_ip() -> Optional[str]:
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        sock.connect(("8.8.8.8", 80))
        ip = sock.getsockname()[0]
        sock.close()
        return ip
    except OSError:
        return None


def main() -> None:
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    port = find_free_port()
    url = f"http://localhost:{port}/"
    network_ip = lan_ip()

    class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
        def end_headers(self) -> None:
            path = self.path.split("?", 1)[0].lower()
            if path.endswith((".html", ".htm")) or path in ("", "/"):
                self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
                self.send_header("Pragma", "no-cache")
                self.send_header("Expires", "0")
            else:
                self.send_header("Cache-Control", "public, max-age=86400")
            super().end_headers()

    class ThreadingHTTPServer(socketserver.ThreadingMixIn, socketserver.TCPServer):
        daemon_threads = True
        allow_reuse_address = True

    httpd = ThreadingHTTPServer(("", port), NoCacheHandler)

    print("============================================")
    print("  AgriSolarCom Website")
    print("============================================")
    print(f"  This computer: {url}")
    if network_ip:
        print(f"  On the network: http://{network_ip}:{port}/")
    if port != PREFERRED_PORT:
        print(f"  Note: port {PREFERRED_PORT} was busy — using {port}")
    print("  Press Ctrl+C to stop")
    print("============================================")

    threading.Timer(1.0, lambda: webbrowser.open(url)).start()

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServer stopped.")
    finally:
        httpd.server_close()


if __name__ == "__main__":
    main()
