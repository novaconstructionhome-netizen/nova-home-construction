"""Build a deployable static tree; never include backend, Git metadata or audit files."""
from pathlib import Path
import shutil
root=Path(__file__).resolve().parents[1];out=root/'public-build'
if out.exists():shutil.rmtree(out)
out.mkdir()
skip={'.git','.github','backend','ops','public-build','node_modules','.wrangler'}
extensions={'.html','.css','.js','.jpg','.jpeg','.png','.webp','.svg','.xml','.txt','.ico','.woff','.woff2'}
count=0
for path in root.rglob('*'):
 if not path.is_file():continue
 rel=path.relative_to(root)
 if any(part in skip or part.startswith('.') for part in rel.parts):continue
 if path.stem.lower() in {'secrets','credentials','passwords','private-key','id_rsa','id_ed25519'}:continue
 if path.name!='CNAME' and path.suffix.lower() not in extensions:continue
 target=out/rel;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(path,target);count+=1
assert not (out/'backend').exists()
assert not list(out.rglob('*.json'))
print(f'Prepared {count} public files in {out}')
