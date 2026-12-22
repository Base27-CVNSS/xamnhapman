"""Rebuild the static atlas from the supplied WFS export, using Python 3.10+."""
import gzip, json, re, sys
from pathlib import Path
from collections import Counter

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
SRC = Path(sys.argv[1])
DATA.mkdir(exist_ok=True)
manifest = {}
index = []
def dump(obj):
    return json.dumps(obj,ensure_ascii=False,separators=(',',':'),allow_nan=False).encode()
def pack(name,obj):
    raw=gzip.compress(dump(obj),compresslevel=6,mtime=0)
    files=[]
    for i in range(0,len(raw),600000):
        file=f"{name}.{i//600000}.bin"
        (DATA/file).write_bytes(raw[i:i+600000])
        files.append(file)
    return files
def points(coords):
    if not coords:return
    if isinstance(coords[0],(int,float)):
        yield coords
    else:
        for child in coords:yield from points(child)
def extent(coords):
    if isinstance(coords[0],(int,float)):return coords[:2]*2
    p=list(points(coords))
    if not p:return []
    x,y,*_=zip(*p)
    return [min(x),min(y),max(x),max(y)]
def layer(file):
    obj=json.loads(file.read_bytes())
    name=file.stem
    assert obj['crs']['properties']['name'].endswith('4326')
    features=obj.pop('features')
    assert len(features)==obj['totalFeatures']
    fields=list(features[0]['properties'])
    types=Counter()
    rows=[]
    for feature in features:
        geom=feature['geometry']
        p=feature['properties']
        assert fields==list(p)
        types[geom['type'] if geom else 'null']+=1
        coords=geom['coordinates'] if geom else None
        fid=feature['id'].split('.')[-1]
        if name=='DiemDoCao':
            assert str(p['id'])==fid
            rows.append([*coords,p['id'],p['docao_m']])
            continue
        bbox=extent(coords) if coords else []
        rows.append([fid,bbox,coords,list(p.values())])
        title=next((str(p[k]).strip() for k in ('tenXa','tenHuyen','TenCongDap','TenTramBom','TenKenhMuong','Ten','MoTa','Ma_MC','tenDuong','TenDuong') if p.get(k) and str(p[k]).strip()),'')
        if bbox and title and name not in ('DiaGioiHCM','DiaGioiHuyen','ThuyHe_polygon','GiaoThong_polygon'):
            index.append([title,name,len(rows)-1,bbox,p.get('tenHuyen') if 'tenXa' in p else p.get('Id') or p.get('Tuyen_Song')])
    assert len(types.keys()-{'null'})==1
    if name=='DiemDoCao':
        rows.sort(key=lambda r:(int(r[0]*60),int(r[1]*60),r[0],r[1]))
    manifest[name]=dict(type=types.most_common(1)[0][0], fields=fields,count=len(rows),missing=types['null'],
                        files=pack(name,rows),date=obj['timeStamp'],bounds=obj['bbox'])
    print(name,len(rows),len(manifest[name]['files']),flush=True)
for path in sorted(SRC.glob('*.geojson')):layer(path)
assert len(manifest)==21
manifest['search']=pack('search',index)
(DATA/'layers.json').write_bytes(dump(manifest))
def read(n):
    return json.loads((SRC/'api_capture'/f'response_{n:03}.json').read_bytes())
def decimal(s):
    d,m,s=map(float,re.findall(r'\d+(?:\.\d+)?',s))
    assert 0<=m<60 and 0<=s<60
    return round(d+m/60+s/3600,7)
stations=[]
for n in (7,2,3):
    for p in read(n):
        group={7:'salt',3:'lake',2:'rain' if 'mưa' in p.get('PhanLoai','') else 'hydro' if 'Thủy' in p.get('PhanLoai','') else 'meteo'}[n]
        stations.append(dict(code=p['KiHieu'],name=(p.get('TenDiem') or p.get('TenTram') or p.get('TenHo')).strip(),
                             group=group,xy=[decimal(p['KinhDo']),decimal(p['ViDo'])],info=p))
forecasts=[read(4),read(5)]
for f in forecasts:
    assert all(len(s['values'])==len(f['timeGrid']) for s in f['stations'])
(DATA/'stations.json').write_bytes(dump(dict(stations=stations,forecasts=forecasts)))
print('WFS',sum(v['count'] for k,v in manifest.items() if k!='search'),len(index),len(stations))
