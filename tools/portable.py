"""Generate a self-contained offline HTML file for private distribution."""
from pathlib import Path
from base64 import b64encode
import json,sys
root=Path(__file__).resolve().parents[1]
def text(name):
    return (root/name).read_text(encoding='utf-8')
def b64(p):
    return b64encode(p.read_bytes()).decode('ascii')
def url(name,mime):
    return 'data:'+mime+';base64,'+b64(root/name)
html=text('index.html')
for name in ('vendor/leaflet.css','assets/app.css'):
    css=text(name)
    for n in ['atlas','street','sat']:
        css=css.replace('url('+n+'.svg)','url('+url('assets/'+n+'.svg','image/svg+xml')+')')
    for w in ['400','700']:
        f='vendor/Inter-'+w+'.woff'
        css=css.replace('url(../'+f+')','url('+url(f,'font/woff')+')')
    html=html.replace('<link rel="stylesheet" href="'+name+'">','<style>'+css+'</style>')
html=html.replace('assets/mark.svg',url('assets/mark.svg','image/svg+xml'))
html=html.replace('<script src="vendor/leaflet.min.js"></script>','<script>'+text('vendor/leaflet.min.js')+'\n</script>')
parts={p.name:b64(p) for p in sorted((root/'data').glob('*')) if p.suffix in ('.bin','.json')}
assert all(k in parts for k in ('layers.json','stations.json','context.bin','iot.json'))
files=['catalog.js','atlas.js','stations.js','reports.js','compare.js','flood.js','app.js']
modules={name:text('assets/'+name) for name in files}
entry="""<script type="application/json" id="atlasData">"""+json.dumps(parts,separators=(',',':'))+"""</script>
<script type="module">
const scripts="""+json.dumps(modules,ensure_ascii=False).replace('</script>','<\\/script>')+"""
const urls={}
for (const [k,v] of Object.entries(scripts)) {
 let source=v
 for(const [name,url] of Object.entries(urls))source=source.replaceAll("'./"+name+"'","'"+url+"'")
 urls[k]=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
}
await import(urls['app.js'])
</script>"""
html=html.replace('<script type="module" src="assets/app.js"></script>',entry)
html=html.replace('</body>','<!--'+(text('vendor/INTER-LICENSE.txt')+'\n'+text('vendor/LEAFLET-LICENSE.txt')).replace('--','- -')+'--></body>')
target=Path(sys.argv[1])
target.write_text(html,encoding='utf-8')
print(target.name,target.stat().st_size)
