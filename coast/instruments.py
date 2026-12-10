"""Little harbour ensemble. Oscillators, resonant objects and stereo rooms, no samples."""
import math
import numpy as np
from scipy import signal
from scipy.io import wavfile

R, SECONDS = 48000, 135
size = R * SECONDS
music, fx = np.zeros((2, size, 2), dtype=np.float32)
rng = np.random.default_rng(968101)
rand = rng.uniform
pi = np.pi
tau = 2*pi
sin = np.sin
exp = np.exp
def sec(d):
    return np.arange(round(d*R), dtype=np.float64)/R
def hz(n):
    return 440*2**((n-69)/12)
def rise(x):
    a = np.clip(x,0,1)
    return a*a*(3-2*a)
def window(t,attack,release):
    return rise(t/attack)*rise((t[-1]-t)/release)
def bandnoise(t,lo,hi):
    sos = signal.butter(2,(lo,hi),btype='band',fs=R,output='sos')
    y = signal.sosfilt(sos,rng.standard_normal(t.shape))
    return y / max(.0001,np.std(y))
def send(bus, at, y, level, pan=0):
    i = round(R*at)
    n = min(len(y),size-i)
    if n<=0: return
    pan = max(-.98,min(.98,pan))
    angle = (1+pan)*pi/4
    bus[i:i+n,0] += y[:n]*(level*math.cos(angle))
    bus[i:i+n,1] += y[:n]*(level*math.sin(angle))
def instrument(at, note, level, pan, voice='felt', hold=1.2):
    # The two piano strings are tuned independently and their upper partials die first.
    f = hz(note+rand(-.015,.015))
    if voice in ('harp','felt','celesta','guitar','bass'):
        partial,dec,attack,tail,stiff = {
          'harp':((1,.38,.13,.1,.066,.04,.025,.022),.58,.003,.4,.00015),
          'felt':((1,.51,.18,.08,.051,.025,.015,.012),1.36,.009,.69,.00026),
          'celesta':((1,.16,.045,.16,.036,.018,.05),1.44,.004,.73,.00049),
          'guitar':((1,.34,.28,.068,.027,.075,.028,.016,.012),.69,.004,.44,.000079),
          'bass':((1,.45,.22,.062,.084,.043),1.05,.012,.37,.000028)
        }[voice]
        d=hold+tail
        t=sec(d)
        phase=t*tau*f+.051*(1-exp(-35*t))
        y=np.zeros(t.shape)
        for k,vol in enumerate(partial,1):
            p=phase*k*(1+stiff*k*k)**.5
            q=sin(p+.11*k)
            if voice=='felt' and k<=4:
                q=.51*q+.49*sin(p*(1.0008+rand(-.00035,.00035))+.09*k)
            y+=vol*q*exp(-t*(1+.48*(k-1))/dec)
        if voice=='bass':
            y+=.26*sin(phase*.5)*exp(-t*1.1)
        contact = bandnoise(t,540,3600)*exp(-t*65)
        y=(y+.086*contact)*window(t,attack,tail)
    else:
        # Driven strings with staggered bow changes, vibrato and a breath component.
        d=hold+.65
        t=sec(d)
        depth=.00052 if voice=='reed' else .00082
        phi=tau*f*t + depth*f*sin(tau*rand(4.55,5.32)*t)*rise(t/.58)
        y=np.zeros_like(t)
        if voice=='reed':
            y=sin(phi)+.24*sin(2*phi+.18)+.127*sin(3*phi+.09)+.044*sin(4*phi)
            y+=.035*bandnoise(t,max(200,f*1.6),f*4.1)
            y*=window(t,.21,.73)*(.96+.04*sin(t*7))
        else:
            for detune in [-.0025,-.00078,.0012,.0028]:
                p=phi*(1+detune)+rand(-.35,.35)
                y+=(sin(p)+.35*sin(2*p+.1)+.177*sin(3*p)+.106*sin(4*p+.23)+.058*sin(5*p)+.043*sin(6*p+.42)+.026*sin(7*p))/4
            y=(y+.015*bandnoise(t,380,4100))*window(t,min(.52,hold*.42),min(.88,hold*.51))*(.91+.09*sin(t*6+rand(0,tau)))
    send(music,at,y,level,pan)
def modes(at,base,level,pan=0,material='oak',decay=1,bus=fx):
    # Modal ratios, mode amplitudes, damping in seconds and mallet noise.
    ratios,gains,damp,noise={
      'oak':([1,1.63,2.74,4.28,6.44],[1,.48,.38,.16,.14],.066,.22),
      'steel':([1,1.76,2.413,3.135,5.67],[1,.55,.35,.25,.16],.31,.14),
      'rim':([1,2.31,2.67,4.02,5.45,6.61],[1,.67,.3,.26,.18,.12],.145,.21),
      'key':([1,1.39,2.18,3.04,6.82],[1,.63,.62,.41,.27],.018,.51),
      'glass':([1,2.718,3.77,5.47],[1,.29,.19,.14],.52,.069),
      'body':([1,1.49,2.57,3.87],[1,.56,.33,.08],.125,.12),
    }[material]
    damp*=decay
    t=sec(damp*5.6+.009)
    y=np.zeros(t.shape)
    for r,a in zip(ratios,gains):
        if base*r>15500:continue
        y+=a*sin(tau*base*r*t+rand(0,.8))*exp(-(1+r*.17)*t/damp)
    y+=noise*bandnoise(t,340,6800)*exp(-210*t)
    send(bus,at,y*window(t,.00086,.007),level,pan)
def sweep(at,d,fromHz,toHz,level,pan=0,grit=0):
    t=sec(d)
    p=tau*t*(fromHz+.5*(toHz-fromHz)*t/d)
    y=(sin(p)+.36*sin(2*p)+.13*sin(3*p+.4)+grit*bandnoise(t,400,2400))
    send(fx,at,y*window(t,d*.13,d*.58),level,pan)
def breath(at,d,level,pan,lo,hi,start=.24,stop=.62,bus=fx):
    t=sec(d)
    send(bus,at,bandnoise(t,lo,hi)*window(t,start*d,stop*d),level,pan)
def feather(at,d,level,pan):
    breath(at,d,level,pan,850,5500)
    breath(at+.014,d*.87,level*.81,pan*.8,180,620)
    for offset in [0,.19,.28,.55]:
        breath(at+d*offset,d*.18,level*.49,pan+rand(-.14,.14),1800,7500)
def ir_mix(bus,wet,tail,delay):
    # Opposite-side early reflections. Two independently diffused, rolled-off tails.
    t=sec(tail)
    n=round(delay*R)
    for c in (0,1):
        v=(bus[:,c]*.78+bus[:,1-c]*.22).copy()
        for dt,g in [(.0147,.49),(.0273,.36),(.0551,.23),(.087,.15)]:
            j=int((dt+.0021*c)*R)
            bus[j:,1-c]+=wet*g*v[:-j]
        ir=bandnoise(t,170,4400)*exp(-6.7*t/tail)*rise(t/.034)
        ir=ir/np.linalg.norm(ir)
        bus[n:,c]+=wet*signal.oaconvolve(v,ir.astype('f'))[:size-n]
def printmaster(path, accents):
    # Ease the ensemble away from small physical details, without pumping the waterfront.
    for a,b in accents:
        i=int((a-.135)*R)
        j=int((b+.32)*R)
        t=np.arange(i,j)/R
        music[i:j]*=(1-.31*rise((t-a+.135)/.14)*rise((b+.32-t)/.32))[:,None]
    ir_mix(music,.24,1.83,.024)
    ir_mix(fx,.108,.74,.009)
    mix=music+fx
    for c in range(2):
        mix[:,c]=signal.sosfilt(signal.butter(2,33,fs=R,btype='highpass',output='sos'),mix[:,c])
    mix[-3*R:]*=rise((134-(np.arange(3*R)/R+132))/1.7)[:,None]
    # Soft peak rounding preserves the dynamics of a single continuous performance.
    mix=.83*np.tanh(mix*1.42)
    print('raw peak',float(abs(mix).max()),'rms',float(np.mean(mix**2)**.5))
    wavfile.write(str(path),R,mix.astype('f'))

