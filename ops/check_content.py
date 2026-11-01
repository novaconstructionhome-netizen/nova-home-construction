"""Check site references, translation coverage, basic safety and deployment isolation."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import json
root=Path(__file__).resolve().parents[1];s=(root/'translations.js').read_text();translations=json.loads(s[s.index('{'):s.rindex('}')+1]);errors=[];count=0
class Check(HTMLParser):
 def __init__(self,p):super().__init__(convert_charrefs=True);self.p=p;self.h1=0
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='h1':self.h1+=1
  for k,v in attrs:
   if k.startswith('on'):errors.append((str(self.p),'inline handler'))
   if k in {'src','href'} and v and not urlsplit(v).scheme and not v.startswith('#'):
    path=unquote(urlsplit(v).path);target=(root/path.lstrip('/')) if path.startswith('/') else self.p.parent/path
    if not target.exists():errors.append((str(self.p),v))
   if k in {'data-i18n','data-i18n-content','data-i18n-alt','data-i18n-aria-label'} and v:
    for lang in ['en','fr']:
     if v not in translations[lang]:errors.append((str(self.p),lang,v))
  if tag=='a' and a.get('target')=='_blank' and 'noopener' not in a.get('rel',''):errors.append((str(self.p),'unsafe new-tab link'))
for p in root.rglob('*.html'):
 if any(x in p.parts for x in ['.git','public-build']):continue
 check=Check(p);check.feed(p.read_text());count+=1
 if '<main' in p.read_text() and p.name!='404.html' and check.h1!=1:errors.append((str(p),'h1 count',check.h1))
out=root/'public-build'
if out.exists():
 for p in out.rglob('*'):
  if not p.is_file():continue
  rel=p.relative_to(out)
  if any(x.startswith('.') or x in {'backend','ops','node_modules'} for x in rel.parts) or p.suffix in {'.json','.map','.pem','.key','.sql'}:errors.append(('public bundle',str(rel)))
print(json.dumps({'htmlChecked':count,'errors':errors},ensure_ascii=False));assert not errors
