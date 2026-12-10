# Physical pad clearance, expressed in the pedal pin's moving coordinate frame.
import numpy as np
def clamp(a,b,x):
 u=np.clip((x-a)/(b-a),0,1);return u*u*(3-2*u)
def toe_point(j,u,s,correct=True):
 ends=np.array([[.116,.03,-.132],[.213,.024,-.034],[.191,.023,.081],[.097,.028,.143]])*[1,1,s]
 u=np.asarray(u);root=np.array([-.073,.077,(j-1.5)*s*.013]);v=root+(ends[j]-root)*u[...,None]
 v[...,1]-=.014*np.sin(u*np.pi)+.007*np.sin(u*2*np.pi);v[...,2]+=(j-1.5)*.007*np.sin(u*np.pi)*s
 return adjust(v,s,.0037) if correct else v
def adjust(v,s,support=.0):
 x=v[...,0];z=s*v[...,2]
 # The roll and toe-out angles are coupled by the original pedal constraint.
 projected=x*.975-z*.23
 edge=clamp(.125,.086,projected)*clamp(-.114,-.069,projected)
 target=.0452+support+.091*(z+.23*x)+.042*np.abs(z+.23*x)+.006*clamp(.031,.074,np.abs(projected))
 v[...,1]+=edge*np.maximum(0,target-v[...,1])*clamp(.127,.061,np.abs(z+.23*x))
 return v
def foot_web(j,U,V,s,correct=True):
 q=U*(1-(.158+.045*(j!=1))*np.sin(V*np.pi)*U**3)
 v=toe_point(j,q,s,correct)*(1-V[...,None])+toe_point(j+1,q,s,correct)*V[...,None]
 v[...,1]+=np.sin(V*np.pi)*(-.007*q+.0026*np.sin(5*V*np.pi+U*3.1)*np.sin(np.pi*q))+.0013*np.cos(V*22+5*U)
 return adjust(v,s,.0018) if correct else v

