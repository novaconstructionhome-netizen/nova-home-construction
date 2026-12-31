"""Fail deployment on unsafe static content or accidental private-file publication."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import base64,hashlib,json,re,subprocess
root=Path(__file__).resolve().parents[1];build=root/'public-build';errors=[];pages=0
class Page(HTMLParser):
 def __init__(self):super().__init__();self.csp='';self.scripts=[];self.inline=None;self.issues=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='meta' and a.get('http-equiv','').lower()=='content-security-policy':self.csp=a.get('content','')
  if any(k.lower().startswith('on') for k in a):self.issues.append('inline_event_handler')
  for key in ['href','src','action']:
   value=a.get(key,'').strip()
   if re.match(r'(?i)^(javascript|vbscript):',value):self.issues.append('script_url')
  if tag=='a' and a.get('target')=='_blank' and 'noopener' not in a.get('rel','').split():self.issues.append('unprotected_new_tab')
  if tag=='script':
   if a.get('src'):
    u=urlsplit(a['src'])
    if u.scheme or u.netloc:
     if u.scheme!='https' or u.hostname!='challenges.cloudflare.com':self.issues.append('unexpected_external_script')
   else:self.inline=''
 def handle_data(self,text):
  if self.inline is not None:self.inline+=text
 def handle_endtag(self,tag):
  if tag=='script' and self.inline is not None:self.scripts.append(self.inline);self.inline=None
assert build.is_dir(),'Build the public website before security checks.'
for p in build.rglob('*'):
 if not p.is_file():continue
 rel=p.relative_to(build)
 if any(x.startswith('.') or x in ['backend','ops','node_modules','skills','public-build'] for x in rel.parts):errors.append([str(rel),'private_path_published'])
 if p.suffix.lower() in ['.pem','.key','.p12','.pfx','.map','.md','.json','.yml','.yaml']:errors.append([str(rel),'nonpublic_file_type'])
 if p.suffix.lower() in ['.html','.js','.txt']:
  text=p.read_text(errors='replace')
  if re.search(r'sk-(?:proj-)?[A-Za-z0-9_-]{30,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----',text):errors.append([str(rel),'secret_pattern_found'])
 if p.suffix=='.html':
  pages+=1;q=Page();q.feed(p.read_text())
  directives={a.split()[0]:a.split()[1:] for a in q.csp.split(';') if a.strip()}
  for key in ['base-uri','object-src','script-src-attr','worker-src','form-action']:
   if directives.get(key)!=["'none'"]:q.issues.append('unsafe_'+key)
  if any(x in directives.get('script-src',[]) for x in ["'unsafe-inline'","'unsafe-eval'",'*','https:']):q.issues.append('permissive_scripts')
  for script in q.scripts:
   digest=base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
   if "'sha256-"+digest+"'" not in directives.get('script-src',[]):q.issues.append('unapproved_inline_script')
  errors.extend([str(rel),issue] for issue in q.issues)
# Visitor/model text must stay text, never HTML, in first-party browser scripts.
for p in root.glob('*.js'):
 if re.search(r'\.innerHTML\s*=|\.outerHTML\s*=|\binsertAdjacentHTML\s*\(|\beval\s*\(|\bnew Function\s*\(',p.read_text()):errors.append([p.name,'unsafe_first_party_dom_or_execution_sink'])
for name in ['.env','.env.local','private.key']:
 result=subprocess.run(['git','check-ignore','--quiet',name],cwd=root)
 if result.returncode:errors.append([name,'not_gitignored'])
print(json.dumps({'publicHtmlChecked':pages,'secretValuesPrinted':False,'errors':errors}))
assert not errors,'Security deployment guard failed.'
