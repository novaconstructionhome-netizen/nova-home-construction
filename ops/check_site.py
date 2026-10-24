from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import re,hashlib,base64
root=Path(__file__).resolve().parents[1];errors=[];pages=0
class Check(HTMLParser):
 def __init__(self,path):super().__init__(convert_charrefs=True);self.path=path
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  for k,v in attrs:
   if k.lower().startswith('on'):errors.append((str(self.path),'inline event handler'))
   if k in ['src','href'] and v and not urlsplit(v).scheme and not v.startswith('#'):
    target=(root/unquote(urlsplit(v).path.lstrip('/'))) if v.startswith('/') else self.path.parent/unquote(urlsplit(v).path)
    if not target.exists():errors.append((str(self.path.relative_to(root)),v))
  if tag=='a' and a.get('target')=='_blank' and 'noopener' not in a.get('rel',''):errors.append((str(self.path),'unsafe external target'))
for path in root.rglob('*.html'):
 if '.git' in path.parts or 'public-build' in path.parts:continue
 Check(path).feed(path.read_text());pages+=1
print({'html_files_checked':pages,'errors':errors})
assert not errors
