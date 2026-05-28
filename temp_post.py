import mimetypes
import uuid
import os
import urllib.request

boundary = '----WebKitFormBoundary' + uuid.uuid4().hex
files = {
    'users': 'sample-data/users.csv',
    'buys': 'sample-data/buy_logs.csv',
    'sells': 'sample-data/sell_logs.csv',
}

body = b''
for name, path in files.items():
    data = open(path, 'rb').read()
    ct = mimetypes.guess_type(path)[0] or 'text/csv'
    body += ('--' + boundary + '\r\n').encode()
    body += f'Content-Disposition: form-data; name="{name}"; filename="{os.path.basename(path)}"\r\n'.encode()
    body += f'Content-Type: {ct}\r\n\r\n'.encode() + data + b'\r\n'
body += (f'--{boundary}--\r\n').encode()

req = urllib.request.Request(
    'http://127.0.0.1:8000/analyze/csv',
    data=body,
    headers={'Content-Type': 'multipart/form-data; boundary=' + boundary},
)

with urllib.request.urlopen(req, timeout=120) as res:
    print(res.status)
    print(res.read(1000).decode('utf-8', errors='replace'))
