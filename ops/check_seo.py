"""Check crawl policy, canonical URLs, truthful schema and cache-safe translations."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import json,re,hashlib,base64,xml.etree.ElementTree as ET
from urllib.robotparser import RobotFileParser
root=Path(__file__).resolve().parents[1];origin='https://novahomeconstruction.ca';errors=[];pages={};titles=[]
class Page(HTMLParser):
 def __init__(self):super().__init__(convert_charrefs=True);self.canonical=[];self.csp='';self.schema=[];self.read=False;self.raw='';self.social={};self.robots=''
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='meta' and a.get('property','').startswith('og:'):self.social[a['property']]=a.get('content','')
  if tag=='meta' and a.get('name')=='robots':self.robots=a.get('content','')
  if tag=='link' and a.get('rel')=='canonical':self.canonical.append(a.get('href'))
  if tag=='meta' and a.get('http-equiv','').lower()=='content-security-policy':self.csp=a.get('content','')
  if tag=='script' and a.get('type')=='application/ld+json':self.read=True;self.raw=''
 def handle_data(self,data):
  if self.read:self.raw+=data
 def handle_endtag(self,tag):
  if tag=='script' and self.read:self.schema.append(self.raw);self.read=False
for f in root.rglob('*.html'):
 if any(x in f.parts for x in ['public-build','.git']):continue
 s=f.read_text()
 if '<main' not in s or f.name=='404.html' or 'content="noindex,follow"' in s:continue
 p=Page();p.feed(s);assert 'noindex' not in p.robots,(f,'production page unintentionally noindexed');assert len(p.canonical)==1,(f,'canonical');url=p.canonical[0];assert url.startswith(origin+'/');assert url not in pages,(f,'duplicate canonical');pages[url]=f
 assert p.social.get('og:url')==url,(f,'social canonical mismatch')
 assert p.social.get('og:title') and p.social.get('og:description'),(f,'missing social copy')
 assert p.social.get('og:image','').startswith(origin+'/'),(f,'untrusted social image origin')
 assert len(p.schema)==1,(f,'schema');raw=p.schema[0];data=json.loads(raw);digest=base64.b64encode(hashlib.sha256(raw.encode()).digest()).decode();assert "'sha256-"+digest+"'" in p.csp,(f,'CSP schema hash')
 assert 'aggregateRating' not in data and 'aggregateRating' not in raw and '"@type":"Review"' not in raw
 assert 'translations.js?v=' in s,(f,'translation version');title=re.search(r'<title[^>]*>(.*?)</title>',s,re.S).group(1);assert title not in titles,(f,'duplicate title');titles.append(title)
 if f.parent.parent.name=='services':assert 'Calgary' in title,(f,'local title')
locations={x.text for x in ET.parse(root/'sitemap.xml').iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')};assert locations==set(pages),(locations-set(pages),set(pages)-locations)
bot=RobotFileParser();bot.parse((root/'robots.txt').read_text().splitlines())
for agent in ['Googlebot','Bingbot','OAI-SearchBot']:
 for url in locations:assert bot.can_fetch(agent,url),(agent,url)
assert 'data-nosnippet' in (root/'index.html').read_text()
print(json.dumps({'indexablePages':len(pages),'sitemapUrls':len(locations),'crawlPolicies':['Googlebot','Bingbot','OAI-SearchBot'],'schemaHashesValid':True,'fabricatedReviewSchema':False,'errors':errors}))
