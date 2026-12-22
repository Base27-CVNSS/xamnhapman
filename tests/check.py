"""Check the published data in place. No third-party packages required."""
import json,gzip,math
from pathlib import Path
from datetime import datetime, timedelta
root=Path(__file__).resolve().parents[1]
data=root/'data'
def read(name):return json.loads((data/name).read_bytes())
def unpack(files):
    return json.loads(gzip.decompress(b''.join((data/f).read_bytes() for f in files)))
meta=read('layers.json')
search=unpack(meta.pop('search'))
assert len(search)==28621
assert len(meta)==21 and sum(v['count'] for v in meta.values())==733867
assert sum(v['missing'] for v in meta.values())==1
for name,k,i,box,note in search:
    assert name.strip() and len(box)==4 and 0<=i<meta[k]['count']
for k,v in meta.items():
    rows=unpack(v['files'])
    assert len(rows)==v['count']
    missing=0
    if k=='DiemDoCao':
        assert all(len(r)==5 and isinstance(r[-2],int) and 106<r[0]<108 and 10<r[1]<12 for r in rows)
    else:
        for fid,bbox,coords,attrs in rows:
            assert len(attrs)==len(v['fields'])
            if coords is None:
                missing+=1
            else:
                x,y,X,Y=bbox
                assert 106<=x<=X<108 and 10<=y<=Y<12
    assert missing==v['missing']
    del rows
ctx=unpack(['context.bin'])
assert all(ctx.get(key) for key in ('states','water','rivers','road','main','blocks','parks','canals'))
source=read('stations.json')
stations=read('iot.json')+source['stations']
assert len(stations)==len(set(s['code'] for s in stations))==30
assert len([s for s in stations if s['group'] in ['salt','iot']])==12
for s in stations:
    x,y=s['xy']
    assert 106<x<108 and 10<y<12
for run,n,day in zip(source['forecasts'],[3,7],['2026-12-22','2026-09-12'],strict=True):
    ts=[datetime.fromisoformat(v) for v in run['timeGrid']]
    assert (ts[0]+timedelta(hours=7)).date().isoformat()==day
    assert len(ts)==120 and all(b-a==timedelta(hours=2) for a,b in zip(ts,ts[1:]))
    assert len(run['stations'])==n
    for s in run['stations']:
        assert s['manualCode'] in {r['code'] for r in stations}
        for col in ('values','dailyValues'):
            assert len(s[col])==120 and all(math.isfinite(float(x)) for x in s[col])
        assert all(len(set(s['dailyValues'][i:i+12]))==1 for i in range(0,120,12))
print('OK · 21 layers, 733867 records, 28621 index rows, 30 stations, 1200 forecast values')
