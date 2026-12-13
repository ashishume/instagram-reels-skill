import json
from pathlib import Path
p=Path(__file__).resolve().parents[1]/'parts'
data=json.loads((p/'index.json').read_text())
for name,item in data.items():
 a=sorted(item['parts'],key=lambda v:v['y']+v['h']/2)
 ids=[v['id'] for i in range(0,len(a),4) for v in sorted(a[i:i+4],key=lambda v:v['x'])]
 print(name,ids)
 item['order']=ids
(p/'index.json').write_text(json.dumps(data,indent=1))
