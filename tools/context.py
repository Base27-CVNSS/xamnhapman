"""Build the cartographic backdrop. GDAL Python bindings, QGIS and Natural Earth 10m."""
from osgeo import ogr,gdal
import sys,json,gzip
from pathlib import Path
gdal.SetConfigOption('SHAPE_RESTORE_SHX','YES')
src=Path(sys.argv[1])
ne=Path(sys.argv[2])
clip=ogr.CreateGeometryFromWkt('POLYGON ((104 9,109 9,109 13,104 13,104 9))')
def features(path,layer=0):
    ds=ogr.Open(str(path))
    l=ds.GetLayerByName(layer) if layer else ds.GetLayer(0)
    l.SetSpatialFilter(clip)
    for f in l:
        g=f.GetGeometryRef()
        if g is not None:yield f,g
def parts(g):
    if g.GetGeometryName().startswith('MULTI') or g.GetGeometryName()=='GEOMETRYCOLLECTION':
        for q in g:yield from parts(q)
    else:yield g
def shape(g):
    return json.loads(g.ExportToJson(['COORDINATE_PRECISION=5']))['coordinates']
base={k:[] for k in ('states','water','rivers','blocks','main','road','canals','parks')}
for f,g in features(sys.argv[3],'states_provinces'):
    for h in parts(g.Intersection(clip)):
        if h.Area()>.00001:base['states'].append(shape(h))
for fn,key in [('ne_10m_lakes','water'),('ne_10m_rivers_lake_centerlines','rivers')]:
    for f,g in features(ne/(fn+'.shp')):
        for h in parts(g.Intersection(clip)):
            if not h.IsEmpty():base[key].append(shape(h))
for f,g in features(src/'HienTrangSDD_2020.geojson'):
    k=f['kihieu1']
    for h in parts(g):
        if h.Area()<0.000002:continue
        key='water' if k=='SON' else 'parks' if k in ['RPH','RSX','RDD','DTT'] else 'blocks' if k in ['ODT','ONT','SKC','SKK','DHT','CQP','DGT'] else None
        if key:
            s=h.Simplify(.00019)
            if not s.IsEmpty():base[key].append(shape(s))
for f,g in features(src/'ThuyHe_line.geojson'):
    for h in parts(g):
        if h.Length()>.006:base['canals'].append(shape(h.Simplify(.00028)))
for f,g in features(src/'GiaoThong_line.geojson'):
    name=(f['tenDuong'] or '').lower()
    major=any(x in name for x in ['quốc lộ','cao tốc','tỉnh lộ','ql.','đại lộ','quốc lô','phạm văn đồng','mai chí thọ','nguyễn văn linh','rừng sác','xa lộ','võ văn kiệt','trường chinh','nguyễn hữu thọ','điện biên phủ','cách mạng tháng','nguyễn thị minh khai','trần hưng đạo','nam kỳ khởi nghĩa','võ thị sáu','tôn đức thắng','nguyễn văn tạo','đường 3 tháng','lê văn lương'])
    for h in parts(g):
        if major or h.Length()>.0022:base['main' if major else 'road'].append(shape(h.Simplify(.00014)))
print({k:len(v) for k,v in base.items()})
(Path(__file__).resolve().parents[1]/'data'/'context.bin').write_bytes(gzip.compress(json.dumps(base,separators=(',',':')).encode(),mtime=0))
