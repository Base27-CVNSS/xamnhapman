"""Build a reference index, never a feed of actual floods. Run after build.py."""
from pathlib import Path
import json, gzip, collections, sys
root = Path(__file__).resolve().parents[1] / 'data'
read = lambda f: json.loads((root / f).read_bytes())
catalog = read('flood.json')
roads = read('layers.json')['GiaoThong_line']
lines = json.loads(gzip.decompress(b''.join((root / f).read_bytes() for f in roads['files'])))
routes = catalog['core'] + catalog['east']
assert len(catalog['core']) == 14 and len(catalog['east']) == 10 and len(set(routes)) == 24
assert len(catalog['rain']) == 83 and len(catalog['tide']) == 39
# PC08 covers more territory than this WFS. Only offer street overlays from this review list.
allow = routes + ['Trần Xuân Soạn','Huỳnh Tấn Phát','Nguyễn Thị Thập','Đỗ Xuân Hợp',
    'Nguyễn Bình','Liên Phường','Phạm Hữu Lầu','Phạm Thế Hiển','Hà Huy Giáp',
    'Nguyễn Duy Trinh','Lê Văn Lương','Nguyễn Hữu Thọ','Nguyễn Văn Linh']
by_name = collections.defaultdict(list)
for i, (fid, box, geom, fields) in enumerate(lines):
    street = fields[roads['fields'].index('tenDuong')]
    if not street or not geom: continue
    # Two separated clusters of this name. Retain the one on the Thu Duc side only.
    if street.casefold() == 'tô ngọc vân' and box[0] < 106.72: continue
    by_name[street.casefold()].append(i)
refs = {n: by_name[n.casefold()] for n in allow if by_name[n.casefold()]}
def vertices(name):
    return {tuple(pt) for i in by_name[name.casefold()] for part in lines[i][2] for pt in part}
nodes, overlap = {}, set()
for group, prefix in [('rain','M'),('tide','T')]:
    for i,row in enumerate(catalog[group],1):
        assert len(row) in (2,3) and all(s.strip() == s and s for s in row)
        names = [row[0]] + row[2:]
        overlap.update(set(names).intersection(routes))
        if len(row) != 3 or row[0] not in refs: continue
        common = vertices(row[0]) & vertices(row[2])
        if len(common) == 1:
            nodes[f'{prefix}{i:02d}'] = list(common.pop())
assert len(overlap) == 8
assert len(set(routes).intersection(refs)) == 20
assert set(nodes) == {'M33','M39','M51','T05','T06','T09','T37'}, nodes
data = json.dumps({'streets':refs,'junctions':nodes},ensure_ascii=False,separators=(',',':')) + '\n'
target = root / 'flood-index.json'
if '--check' in sys.argv:
    assert target.read_text(encoding='utf-8') == data, 'Stale road references, run tools/flood.py'
else:
    target.write_text(data, encoding='utf-8')
print('83 + 39 entries, 24 routes,',len(overlap),'matching by name,',len(refs),'WFS names,',len(nodes),'shared vertices')
