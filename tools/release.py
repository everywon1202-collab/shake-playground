#!/usr/bin/env python3
"""game/ 를 고친 뒤 실행: 버전을 하나 올리고 manifest.txt를 새로 쓴다. 그다음 main에 올리면 태블릿이 받아 간다."""
import hashlib,pathlib,re
g=pathlib.Path(__file__).resolve().parent.parent/'game';m=g/'manifest.txt';old=m.read_text() if m.exists() else 'version 3\nminApp 4\n'
v=int(re.search(r'version (\d+)',old)[1])+1;a=re.search(r'minApp (\d+)',old)[1]
i=g/'index.html';i.write_text(re.sub(r'(id="ver">)\d+',rf'\g<1>{v}',i.read_text()))
out=[f'version {v}',f'minApp {a}']
for f in sorted(g.iterdir()):
    if f.name=='manifest.txt':continue
    assert re.fullmatch(r'[a-z0-9_-]+\.(html|js|css)',f.name),f.name
    b=f.read_bytes();out.append(f'file {hashlib.sha256(b).hexdigest()} {len(b)} {f.name}')
m.write_text('\n'.join(out)+'\n');print('version',v)
