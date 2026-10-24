"""Bounded recognizable-secret scan. Reports locations, never matching values."""
from pathlib import Path
import re,subprocess,json
root=Path(__file__).resolve().parents[1]
patterns={
 'private-key':re.compile(r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----'),
 'github-token':re.compile(r'\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{50,})\b'),
 'aws-access-id':re.compile(r'\b(?:AKIA|ASIA)[A-Z0-9]{16}\b'),
 'openai-secret':re.compile(r'\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{40,}\b'),
 'slack-token':re.compile(r'\bxox[baprs]-[A-Za-z0-9-]{20,}\b'),
 'resend-token':re.compile(r'\bre_[A-Za-z0-9]{30,}\b')}
findings=[];scanned=0
objects=subprocess.check_output(['git','rev-list','--objects','--all'],cwd=root,text=True).splitlines()
for row in objects:
 sha,_,name=row.partition(' ')
 if not name or name.startswith('ops/security_audit.py'):continue
 if Path(name).suffix.lower() not in ['.js','.json','.html','.md','.txt','.yml','.yaml','.toml','.env','.pem','.key','.sql'] and not Path(name).name.startswith(('.env','id_rsa','id_ed25519')):continue
 kind=subprocess.check_output(['git','cat-file','-t',sha],cwd=root,text=True).strip()
 if kind!='blob':continue
 data=subprocess.check_output(['git','cat-file','blob',sha],cwd=root).decode('utf-8',errors='replace');scanned+=1
 for label,pattern in patterns.items():
  if pattern.search(data):findings.append({'kind':label,'path':name,'blob':sha})
for path in root.rglob('*'):
 if not path.is_file() or '.git' in path.parts or path.name=='security_audit.py':continue
 if path.suffix.lower() not in ['.js','.json','.html','.md','.txt','.yml','.yaml','.toml','.env','.pem','.key','.sql'] and not path.name.startswith(('.env','id_rsa','id_ed25519')):continue
 data=path.read_text(errors='replace')
 for label,pattern in patterns.items():
  if pattern.search(data):findings.append({'kind':label,'path':str(path.relative_to(root)),'working_tree':True})
print(json.dumps({'history_text_blobs_scanned':scanned,'recognized_secret_findings':findings},indent=2))
raise SystemExit(bool(findings))
