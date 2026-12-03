"""Assemble the dependency-free calculator and phone installation package."""
import json
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).parent
dist = root / 'dist'
dist.mkdir(exist_ok=True)
html = (root/'template.html').read_text()
for token, filename in [('__CSS__','style.css'),('__ENGINE__','engine.js'),('__APP__','app.js')]:
    html = html.replace(token,(root/filename).read_text())
data = json.loads((root/'workbook-data.json').read_text())
html = html.replace('__DATA__',json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
(dist/'index.html').write_text(html)
(root.parent/'Pipe_Expansion_Calculator.html').write_text(html)
(dist/'sw.js').write_text((root/'sw.js').read_text())
manifest = {'id':'./','name':'Pipe Expansion Calculator','short_name':'Pipe Expansion','description':'Offline thermal movement and expansion sizing from your workbook.','start_url':'./index.html','scope':'./','display':'standalone','background_color':'#f2f5f8','theme_color':'#102b41','icons':[{'src':f'icon-{n}.png','sizes':f'{n}x{n}','type':'image/png','purpose':'any maskable'} for n in [192,512]]}
(dist/'manifest.webmanifest').write_text(json.dumps(manifest,indent=2))
for n in [180,192,512]:
    image = Image.new('RGB',(n,n),'#102b41');draw=ImageDraw.Draw(image)
    scale=n/100
    points=[(x*scale,y*scale) for x,y in [(20,65),(34,65),(34,32),(66,32),(66,65),(80,65)]]
    draw.line(points,fill='#71d9cd',width=round(n*.075),joint='curve')
    for x in [20,80]:draw.line([(x*scale,55*scale),(x*scale,75*scale)],fill='white',width=round(n*.027))
    image.save(dist/f'icon-{n}.png')
print('Built standalone HTML and installable PWA assets.')
