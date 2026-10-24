"""Verify deployment isolation and browser security policy without printing contents."""
from pathlib import Path
from html.parser import HTMLParser
import json
root=Path(__file__).resolve().parents[1]/'public-build'
assert (root/'index.html').is_file(),'Build public output first'
errors=[];pages=0
class Policy(HTMLParser):
 def __init__(self):super().__init__();self.csp=''
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='meta' and a.get('http-equiv','').lower()=='content-security-policy':self.csp=a.get('content','')
for p in root.rglob('*'):
 if not p.is_file():continue
 parts=p.relative_to(root).parts
 if any(x.startswith('.') or x in {'backend','ops','node_modules','public-build'} for x in parts) or p.suffix in {'.json','.map','.pem','.key','.sql','.toml','.yml','.yaml'}:errors.append(str(p.relative_to(root)))
 if p.suffix=='.html':
  pages+=1;parser=Policy();parser.feed(p.read_text());csp=parser.csp
  if not csp or "object-src 'none'" not in csp or "'unsafe-eval'" in csp:errors.append(str(p.relative_to(root))+': policy')
print(json.dumps({'public_html_checked':pages,'public_files_checked':sum(p.is_file() for p in root.rglob('*')),'errors':errors}))
assert not errors
