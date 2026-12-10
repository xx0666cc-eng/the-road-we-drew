"""Foley follows the same 135-second clock as the camera and the rigs."""
import json,re
from pathlib import Path
from instruments import *

def typewriter():
    # Desk fan, transformer and two distant walls
    for pan,lo,hi in [(-.61,62,225),(.66,102,470),(-.16,550,2260)]:
        breath(0,16.81,.006 if hi<500 else .00129,pan,lo,hi,.013,.323)
    t=sec(15.8)
    send(fx,0,(sin(tau*98.74*t)+.32*sin(tau*198.17*t))*(1+.12*sin(3.7*t))*window(t,.38,5.55),.005,.17)
    src=Path('time.js').read_text(encoding='utf8')
    times=json.loads(re.search(r'export const keys=(\[.*?\])',src)[1])
    message=re.search(r"export const prompt='(.*?)'",src)[1]
    for k,at in enumerate(times[:len(message)]):
        p=rand(-.27,.24)
        v=rand(.061,.092)
        a=rand(412,665)
        modes(at,a,v,p,'key',.83)
        modes(at+.002,a*.41,v*.57,p,'key',1.08)
        modes(at+rand(.045,.071),a*1.75,v*.29,p,'key',.72)
        breath(at,.02,.011,p,1500,6100,.12,.79)
    enter=float(re.search(r'export const enter=([\d.]+)',src)[1])
    modes(enter,319,.131,.23,'key',1.41)
    modes(enter+.007,141,.115,.21,'oak',.84)
    modes(enter+.021,960,.045,.2,'rim',.43)
    modes(enter+.119,578,.065,.24,'key',1.03)
    for n,at in enumerate([13.84,14.31,14.87,15.48,16.74,17.07,17.34,17.84,18.11,21.52,21.91,22.46,22.72,23.2]):
        d=rand(.24,.55)
        t=sec(d)
        y=bandnoise(t,1150,5700)*(.66+.24*sin(34*t)+.1*sin(233*t))
        send(fx,at,y*window(t,.034,.077),.0094,(n%5)*.12-.26)
    sweep(23.65,.18,322,188,.029,.25,.12)
    modes(23.79,356,.064,.28,'oak',.81)

def axle(at,v,p):
    d=rand(.125,.194)
    t=sec(d)
    f=rand(690,780)
    phi=tau*(f*t+(99/d)*t*t+.19*sin(77*t))
    y=(sin(phi)+.28*sin(phi*2)+.21*bandnoise(t,720,2920))*(.76+.24*sin(134*t))
    send(fx,at,y*window(t,.031,d*.56),v,p)
    modes(at+.048,228,v*.97,p,'rim',.38)
def wheels():
    for j in range(12):
        axle(18.56+1.311*j,.021 if j<7 else .012,-.11-max(0,j-7)*.13)
    for j in range(3):axle(25.48+.724*j,.017,.38)
    for j in range(9):
        axle(118.17+j*1.12,.009+.007*rise(j/7),-.54+j*.053)
    for a,b,g,lo,hi,step in [(18.38,27.8,.0034,310,1250,.205),(28.48,42.02,.0044,226,1490,.157),
          (42.4,57.22,.0048,230,1180,.144),(59.84,67.21,.0063,160,1340,.133),
          (68.94,81.08,.0069,158,1590,.136),(81,88.73,.0096,115,1470,.133),
          (88.52,99.28,.0069,154,1470,.132),(99.17,109.18,.0082,110,1040,.121),
          (108.85,127.72,.0052,160,1300,.146)]:
        t=sec(b-a)
        asp=sin(tau*t/(step*8))*.12+sin(tau*t/(step*1.94))*.087
        send(fx,a,bandnoise(t,lo,hi)*(1+asp)*window(t,.36,.56),g,-.02)
        for i,at in enumerate(np.arange(a+.09,b-.15,step)):
            v=g*rand(.67,1.51)*(1.82 if i%4==0 else .91)
            modes(at+rand(0,.017),rand(1040,1370),v,-.14,'key',.79)
            if i%8==0:modes(at+.031,rand(430,540),v*1.04,.11,'rim',.4)
    for at in [28.19,28.53,28.606]:
        modes(at,rand(510,640),.085 if at==28.53 else .061,.002,'rim',.98)
    modes(28.57,211,.069,.011,'oak',1.02)
    sweep(28.52,.305,314,505,.018,.09,.29)
    modes(29.17,1097,.022,.23,'steel',.79)
    # Petal catches, holds, and comes free on the second shake.
    feather(35.51,.164,.016,.36)
    sweep(35.78,.209,419,852,.046,.33,.031)
    modes(35.86,1218,.031,.33,'glass',.29)
    feather(37.21,.238,.016,.27)
    feather(38.374,.288,.023,.22)
    sweep(38.545,.147,844,1210,.021,.38,.114)
    for t in (39.241,39.47):
        modes(t,238,.062,.01,'body',.63)
        modes(t+.031,786,.028,-.14,'rim',.59)

def woods():
    feather(41.9,.35,.014,.23)
    modes(41.975,391,.058,.29,'oak',1.41)
    for i in range(11):
        modes(42.04+i*.103+rand(0,.02),328+i*18,.016,.26,'oak',.61)
    breath(42.03,1.36,.009,.3,413,2500)
    feather(44.22,.346,.013,-.04)
    modes(44.5,605,.026,.01,'oak',.58)
    sweep(46.062,.44,330,162,.04,-.16,.19)
    modes(46.61,208,.084,-.21,'oak',1.33)
    modes(46.73,552,.03,-.28,'oak',.82)
    for i in range(18):
        feather(46.21+rand(.01,2.8),rand(.125,.45),rand(.0031,.0088),rand(-.93,.52))
    feather(52.84,.39,.024,.22)
    modes(52.96,582,.039,.29,'oak',.54)
    breath(53.07,.83,.013,-.43,360,2490,.54,.31)
    breath(54.46,1.35,.014,-.51,90,675,.47,.51)
    # Shoulder treadle and bridge. Each link is a second, smaller, impact.
    modes(56.91,137,.087,-.34,'body',.81)
    modes(57.21,368,.073,-.36,'rim',.76)
    modes(57.39,185,.077,-.41,'oak',1.09)
    for k in range(13):
        at=57.4+1.681*(k/13)**.82
        modes(at,261+k*3,rand(.027,.05),-.34+k*.034,'rim',.72)
        modes(at+.045,573,rand(.012,.024),-.29+k*.034,'key',1.09)
    sweep(57.48,1.61,207,107,.024,-.081,.18)
    breath(57.48,1.73,.011,.04,98,460,.21,.23)
    modes(59.162,87,.17,.3,'body',1.52)
    modes(59.169,193,.127,.31,'oak',1.71)
    modes(59.213,479,.047,.32,'oak',.93)
    modes(59.388,498,.065,.33,'rim',.39)
    modes(59.473,742,.092,.34,'steel',.69)
    modes(59.488,300,.068,.32,'key',1.12)
    modes(61.258,262,.044,-.62,'oak',1.12)
    modes(61.495,611,.021,-.66,'rim',.51)
    for i in range(22):
        at=60.474+.141*i
        modes(at,rand(146,194),.031 if i%2 else .048,-.24+i*.023,'oak',1.12)
        modes(at+.059,rand(233,372),.023,-.32+i*.023,'oak',.86)
    sweep(61.132,.26,226,293,.041,-.025,.22)
    sweep(61.377,.154,259,190,.023,-.053,.22)
    # Wind wheel and rising boom.
    modes(67.493,402,.089,.34,'oak',1.31)
    modes(67.531,723,.044,.29,'rim',.89)
    for i in range(10):
        modes(67.552+.078*i+.0056*i*i,rand(290,379),.04-i*.002,.36,'oak',.67)
    sweep(67.861,.945,191,368,.023,.28,.38)
    modes(68.877,164,.077,.23,'body',.84)
    for at in [69.753,69.98,70.22,70.34,70.54,70.78]:
        modes(at,rand(142,216),.046,-.11,'oak',1.16)
    sweep(70.15,1.335,293,107,.019,-.35,.26)
    modes(71.54,138,.082,-.6,'oak',1.32)

def splash(at,v,p):
    breath(at,.6,.028*v,p,672,6500,.06,.89)
    breath(at+.02,.471,.032*v,p,120,890,.14,.79)
    for i in range(55):
        off=rand(0,.76)**1.69
        f=rand(380,2640)
        sweep(at+off,rand(.02,.079),f,f*rand(1.14,1.82),rand(.004,.013)*v,p+rand(-.23,.23),.087)
def water():
    for i in range(7):
        modes(75.39+.033*i+.004*i*i,rand(270,454),.063-i*.006,.15-i*.016,'oak',.71)
    breath(75.36,.44,.017,.14,340,1760,.116,.78)
    modes(75.531,172,.08,.23,'body',.94)
    feather(75.513,.391,.02,-.09)
    modes(75.687,473,.076,.009,'rim',1.12)
    sweep(75.724,.431,338,230,.019,.04,.14)
    feather(76.931,.495,.012,-.1)
    modes(77.117,691,.024,.033,'rim',.76)
    splash(83.464,1,.2)
    splash(84.031,.6,-.13)
    for i in range(9):
        feather(83.804+.191*i,.15,.017*(1-i*.082),.46+i*.039)
    for at,f in [(84.276,2370),(84.39,2010),(85.41,2520),(85.56,2250),(86.129,2320)]:
        sweep(at,.107,f,f*1.22,.012,.62,.018)
    for i in range(12):
        sweep(85.46+rand(0,1.13),.054,rand(670,1210),rand(1330,2510),.0041,.26,.13)
def lantern():
    def clink(t,p,v):
        modes(t,1389,.061*v,p,'steel',.84)
        modes(t+.006,725,.043*v,p,'rim',.66)
        modes(t+.021,2057,.019*v,p,'glass',.84)
    clink(91.423,.169,.81)
    modes(91.545,560,.057,.161,'rim',.85)
    clink(91.602,.151,.54)
    feather(92.168,.585,.007,.11)
    clink(94.642,-.042,1.18)
    modes(94.658,293,.052,-.03,'key',1.49)
    modes(95.01,2111,.021,-.062,'glass',.54)
    for at,v in [(95.197,.55),(95.57,.38),(95.955,.21),(96.341,.14),
                  (100.61,.29),(101.257,.36),(102.096,.28),(104.331,.57),(104.961,.47),(105.347,.31),(106.568,.19)]:
        clink(at,.135,v)
    for at,v in [(104.179,1),(104.309,.71),(104.789,.75),(105.233,.81)]:
        modes(at,124,.098*v,.087,'oak',1.45)
        modes(at+.017,265,.041*v,.054,'body',.79)
    sweep(104.219,.385,234,125,.031,.09,.28)
    sweep(104.887,.394,137,279,.024,-.15,.18)
    for j in range(2):
        for k in range(12):
            modes(103.236+j*.177+k*.219,rand(157,216),.018,-.11,'oak',.61)
    for i,at in enumerate([109.82,111.038,112.32,112.87,113.643]):
        modes(at,hz([78,76,74,71,69][i]),.012+i*.001,-.13-i*.102,'glass',1.01)
        modes(at+.12,344+34*i,.017,-.16-.075*i,'rim',.61)
    feather(116.61,.56,.008,.47)
    modes(118.95,647,.021,-.31,'rim',.51)
def shore():
    for start,dur in [(49.26,5.72),(99.65,7.79)]:
        for k,p in enumerate([.71,.29,-.21,-.74]):
            t=sec(dur-.18*k)
            y=.78*bandnoise(t,83,378)+.4*bandnoise(t,415,2240)+.067*bandnoise(t,2200,6450)
            y*=window(t,1.45,dur*.39)*(.79+.13*sin(3.9*t+k)+.072*sin(1.9*t))
            send(fx,start+.165*k,y,.0126,p)
        for i in range(24):
            feather(start+rand(.36,dur-.66),rand(.23,.58),rand(.0035,.009),rand(-.94,.83))
    for pan in [-.71,.71]:
        for at,d in [(46.72,17),(61.72,18.46),(77.04,17),(91.723,18.009),(107.54,24.43)]:
            t=sec(d)
            y=bandnoise(t,82,419)*.77+bandnoise(t,499,2565)*.21
            y*=window(t,2.41,3.249)*(.79+.094*sin(1.6*t)+.1*sin(.7*t+pan))
            send(fx,at,y,.0069 if at<70 else .0093,pan)
    for i in range(120):
        at=rand(72,129)
        breath(at,rand(.25,1.34),rand(.001,.0039),rand(-.91,.91),540,2420)
    for at in [38.62,47.92,63.65,79.817,87.85,98.764,106.6,115.56]:
        p=rand(-.88,.74)
        for j in range(3):
            f=rand(1790,2260)
            sweep(at+j*.164,.091,f,f*rand(.69,1.31),.0052,p,.02)
def breakers():
    # Two interleaved sets of Atlantic rollers. Each impact is followed by a slower foamy retreat.
    for j in range(16):
        at=(43+j)/.454
        p=rand(-.84,.67)
        a=(.26+.74*rise((at-94)/7))*(1-.82*rise((at-119)/9))
        a*=rand(.7,1.16)*(.86+.32*sin(j*1.39))
        for delay,dur,lo,hi,vol,attack,release,pos in [
            (0,2.54,48,205,.0121,.246,1.85,p),
            (.23,2.02,203,792,.0082,.146,1.38,p*.8),
            (.39,2.78,821,4390,.0048,.124,2.06,p*.36),
            (.92,2.81,1188,6360,.0024,.29,1.53,-p)]:
            t=sec(dur)
            y=bandnoise(t,lo,hi)*window(t,attack,release)
            send(fx,at+delay,y*(.92+.05*sin(6*t+j)+.09*sin(3*t)),vol*a,pos)
def perform():
    for action in [typewriter,wheels,woods,water,lantern,shore,breakers]:action()

accents=[(23.63,23.92),(28.13,28.65),(35.47,36.06),(38.36,38.66),(41.9,42.66),
 (44.19,44.49),(46.04,46.8),(52.86,53.14),(56.84,57.61),(58.95,59.64),(61.1,61.52),
 (67.51,68.52),(71.41,71.7),(75.31,76.21),(83.415,84.6),(91.35,91.74),(94.53,95.78),(104.13,105.4)]

