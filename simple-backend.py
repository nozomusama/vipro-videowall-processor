#!/usr/bin/env python3
"""
Simple ViPro Backend Server
A minimal Python backend for the ViPro application using only built-in libraries.
"""

import http.server
import socketserver
import json
import urllib.parse
from pathlib import Path
import time
import threading
import os

PORT = 8000
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

class ViProHandler(http.server.SimpleHTTPRequestHandler):
    def do_OPTIONS(self):
        """Handle CORS preflight requests"""
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def do_GET(self):
        """Handle GET requests"""
        self.send_header('Access-Control-Allow-Origin', '*')
        
        if self.path == '/health':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            response = {
                'status': 'healthy',
                'timestamp': time.time(),
                'message': 'ViPro Simple Backend Running'
            }
            self.wfile.write(json.dumps(response).encode())
            
        elif self.path == '/timeline/status':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            response = {
                'is_playing': False,
                'position': 0.0,
                'timeline_loaded': True,
                'timeline_id': 'demo-timeline'
            }
            self.wfile.write(json.dumps(response).encode())
            
        elif self.path == '/media/list':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            files = []
            for file_path in UPLOAD_DIR.iterdir():
                if file_path.is_file():
                    files.append({
                        'filename': file_path.name,
                        'path': str(file_path),
                        'size': file_path.stat().st_size,
                        'modified': file_path.stat().st_mtime
                    })
            response = {'files': files}
            self.wfile.write(json.dumps(response).encode())
            
        else:
            super().do_GET()

    def do_POST(self):
        """Handle POST requests"""
        self.send_header('Access-Control-Allow-Origin', '*')
        
        if self.path in ['/timeline/play', '/timeline/pause', '/timeline/stop']:
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.end_headers()
            action = self.path.split('/')[-1]
            response = {
                'status': f'{action} command received',
                'timestamp': time.time()
            }
            self.wfile.write(json.dumps(response).encode())
            print(f"Timeline {action} command received")
            
        elif self.path == '/media/upload':
            try:
                # Simple file upload handler
                content_length = int(self.headers['Content-Length'])
                post_data = self.rfile.read(content_length)
                
                # For simplicity, just acknowledge the upload
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                
                response = {
                    'filename': f'uploaded_file_{int(time.time())}.bin',
                    'size': content_length,
                    'status': 'uploaded',
                    'timestamp': time.time()
                }
                self.wfile.write(json.dumps(response).encode())
                print(f"File upload received: {content_length} bytes")
                
            except Exception as e:
                self.send_response(500)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                response = {'error': str(e)}
                self.wfile.write(json.dumps(response).encode())
        else:
            self.send_response(404)
            self.end_headers()

def run_server():
    """Run the simple backend server"""
    with socketserver.TCPServer(("", PORT), ViProHandler) as httpd:
        print(f"🐍 ViPro Simple Backend Server starting on port {PORT}")
        print(f"📍 API URL: http://localhost:{PORT}")
        print(f"🏥 Health check: http://localhost:{PORT}/health")
        print("Press Ctrl+C to stop")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n✅ Server stopped")

if __name__ == "__main__":
    run_server()