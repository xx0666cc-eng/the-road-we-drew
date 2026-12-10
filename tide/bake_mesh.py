import bpy,os,json,re,numpy as np
from pathlib import Path
# Export native Blender rest surfaces, preserving local joint axes.
D=Path(__file__).resolve().parent;os.chdir(D);Path('fast').mkdir(exist_ok=True)
sc=bpy.context.scene;sc.frame_set(6142)
raw=Path('fast/geometry.bin').open('wb');table=[]
def add(a,ty='<f4'):
 a=np.ascontiguousarray(a,dtype=ty);i=raw.tell();raw.write(a.tobytes());return (i,a.size)
deps=bpy.context.evaluated_depsgraph_get()
for o in sc.objects:
 if not o.parent or o.type not in {'MESH','CURVE'}:continue
 n=o.name;p=o.parent.name
 if n.startswith(('Layered headland','Wave-cut bench','Offshore reef','Fracture','Distant mountain ridge','Gorse and wild oat')):p='Coast'
 elif not (p[:2] in ('G4','G5') and (p[3:]=='thorax' or p[3:].startswith(('covert','thigh ','joint ','patella ','shank ','ankle ','f ')) or (p[3:]=='cycle' and n.startswith('Carpal')))):continue
 if o.type=='CURVE':
  ev=o.evaluated_get(deps);m=ev.to_mesh()
 else:m=o.data
 if not m.polygons:continue
 v=np.empty(len(m.vertices)*3,np.float32);m.vertices.foreach_get('co',v)
 m.calc_loop_triangles();idx=np.empty(len(m.loop_triangles)*3,np.int32);m.loop_triangles.foreach_get('vertices',idx)
 if ' | down' in n or 'veil' in n or 'rectrices' in n or 'Carpal coverts' in n:
  # Reduce subpixel fibre density in this high-speed pass, retaining whole wisps.
  idx=idx.reshape(-1,30)[::3].ravel();used,inverse=np.unique(idx,return_inverse=True);v=v.reshape(-1,3)[used].ravel();idx=inverse.astype(np.int32)
 mtl=m.materials[0] if m.materials else None
 rec={'p':p,'n':n,'m':mtl.name if mtl else '', 'v':add(v),'i':add(idx,'<u4')}
 if m.uv_layers:
  u=m.uv_layers[0];uv=np.zeros((len(m.vertices),2),np.float32);uvl=np.empty(len(m.loops)*2,np.float32);u.data.foreach_get('uv',uvl);ii=np.empty(len(m.loops),np.int32);m.loops.foreach_get('vertex_index',ii);uv[ii]=uvl.reshape(-1,2);rec['uv']=add(uv)
 if p=='Coast' and 'Gorse' in n and len(m.color_attributes):
  c=np.empty(len(m.vertices)*4,np.float32);m.color_attributes['pigment'].data.foreach_get('color',c);rec['col']=add(c.reshape(-1,4)[:,:3])
 table.append(rec)
 if o.type=='CURVE':ev.to_mesh_clear()
raw.close();Path('fast/geometry.json').write_text(json.dumps(table,separators=(',',':')))
print('TRANSFER',len(table),set(r['p'] for r in table),Path('fast/geometry.bin').stat().st_size,flush=True)

