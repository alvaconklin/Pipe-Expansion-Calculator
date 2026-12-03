"""Compare the delivered JavaScript engine and embedded data to the supplied XLSX."""
import json, math, re, subprocess, sys
from pathlib import Path
import openpyxl

root=Path(__file__).parent
workbook=Path(sys.argv[1]) if len(sys.argv)>1 else root.parent/'upload/Pipe Expansion Calculator.xlsx'
w=openpyxl.load_workbook(workbook,data_only=True)
t=w['Tables']; c=w['Calculation']
rows=[[t.cell(r,col).value for col in range(5,14)] for r in range(3,301) if t.cell(r,5).value]
source={r[0]:r for r in rows}
materials={t.cell(r,2).value:t.cell(r,3).value for r in range(3,9)}
sizes=[t.cell(r,16).value for r in range(3,18)]
types=[t.cell(r,14).value for r in range(3,7)]
data=json.loads((root/'workbook-data.json').read_text())
assert data==dict(materials=materials,types=types,sizes=sizes,rows=rows)
cases=[]
growths=[0,.0001,.9999,1,1.0001,1.4999,1.5,1.5001,2,2.0001,3.9999,4,4.0001,4.9999,5,5.0001,9.9999,10,10.0001]
for material in materials:
 for kind in types:
  for size in sizes:
   for movement in growths:
    accessory=kind=='Metraflex pipe accessory';loop=kind=='Hard pipe loop'
    if movement>(4 if accessory else 10 if loop else 5):
     expected={'error':'CUSTOM MOVEMENT REQUIRED' if accessory else 'OUTSIDE PUBLISHED CHART RANGE'}
    else:
     chart=(1.5 if movement<=1.5 else 4) if accessory else max(1,math.ceil(movement)) if loop else max(1,math.ceil(movement*2)/2)
     key=f'{kind}|{material if accessory else "Any"}|{size}|{chart:.1f}'
     row=source.get(key)
     if row:
      expected={'first':row[7] if accessory else row[5],'second':row[6] if accessory or loop else chart,'chart':chart,'source':row[8]}
     else:expected={'error':'NO PUBLISHED MODEL FOR SIZE / MATERIAL' if accessory else 'NO PUBLISHED CHART DATA'}
    cases.append({'args':[material,kind,size,movement],'expected':expected})
# Every lookup row must reproduce both its outputs and its provenance.
for row in rows:
 cases.append({'args':[row[2] if row[2]!='Any' else 'Copper',row[1],row[3],row[4]],'expected':{'first':row[7] if row[1]=='Metraflex pipe accessory' else row[5],'second':row[6] if row[1] in ['Hard pipe loop','Metraflex pipe accessory'] else row[4],'chart':row[4],'source':row[8]}})
fixture=root/'qa-fixtures.json';fixture.write_text(json.dumps(cases))
script=r'''
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('dist/index.html','utf8');
const data=html.match(/<script type="application\/json" id="workbook-data">([\s\S]*?)<\/script>/)[1];
const context={document:{getElementById:()=>({textContent:data})}};vm.createContext(context);
const engine=html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];vm.runInContext(engine,context);
const E=context.PipeEngine;
assert.deepEqual(JSON.parse(data),JSON.parse(fs.readFileSync('workbook-data.json')));
for(const item of JSON.parse(fs.readFileSync('qa-fixtures.json'))){const got=E.sizing(...item.args);for(const [key,value] of Object.entries(item.expected)){assert.equal(got[key],value,JSON.stringify(item.args)+' '+key);}}
const input={material:'Copper',length:100,water:180,install:50,type:'Hard pipe loop',size:'3"'};
let got=E.calculate(input);assert.equal(got.movement,1.4664);assert.equal(got.delta,130);assert.equal(got.sizing.first,'3\'-0"');assert.equal(got.sizing.second,'6\'-0"');
got=E.calculate({...input,water:-20});assert.equal(got.movement,.7896);assert.equal(got.direction,'Contraction');
for(const field of ['length','water','install'])assert.ok(E.calculate({...input,[field]:''}).error);
assert.ok(E.calculate({...input,length:0}).error);assert.ok(E.calculate({...input,length:-1}).error);
for(const [mat,alpha] of Object.entries(E.data.materials)){for(const length of [.5,25,100,1000]){for(const [water,install] of [[180,50],[50,180],[-20,50],[50,50]]){const calc=E.calculate({...input,material:mat,length,water,install});assert.equal(calc.movement,alpha*Math.abs(water-install)*(length*12));}}}
for(const s of html.matchAll(/<script(?: id="engine")?>([\s\S]*?)<\/script>/g))new vm.Script(s[1]);
console.log('PASS: embedded XLSX data; '+JSON.parse(fs.readFileSync('qa-fixtures.json')).length+' sizing cases; 96 thermal cases; cached workbook example; empty/invalid inputs; inline script syntax.');
'''
subprocess.run(['node','-e',script],cwd=root,check=True)
# Check every required offline asset exists and icons are valid PNGs.
from PIL import Image
for size in [180,192,512]:
 with Image.open(root/f'dist/icon-{size}.png') as im:assert im.size==(size,size)
manifest=json.loads((root/'dist/manifest.webmanifest').read_text());assert manifest['display']=='standalone'
assert (root/'dist/sw.js').is_file()
print('PASS: manifest, offline asset package and all icon sizes.')
