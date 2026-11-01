"""Allowlisted static deployment: exclude server, private and operational files."""
from pathlib import Path
import shutil
root=Path(__file__).resolve().parents[1];out=root/'public-build'
if out.exists():shutil.rmtree(out)
out.mkdir();skip={'backend','ops','node_modules','public-build'};ext={'.html','.css','.js','.jpg','.jpeg','.png','.webp','.svg','.xml','.txt','.ico','.woff','.woff2'};count=0
for p in root.rglob('*'):
 if not p.is_file():continue
 rel=p.relative_to(root)
 if any(part.startswith('.') or part in skip for part in rel.parts):continue
 if p.stem.lower() in {'secrets','credentials','passwords','private-key','id_rsa','id_ed25519'}:continue
 if p.name!='CNAME' and p.suffix.lower() not in ext:continue
 target=out/rel;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,target);count+=1
print('Prepared',count,'public files')
