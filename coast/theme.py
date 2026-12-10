"""The first wheel. 6/8, dotted quarter = 48. Concert pitch, MIDI note numbers."""
from instruments import *

# Root followed by the four pitches of the open voicing. The inner line moves
# independently of the bass, notably in the two descent passages.
chords={
 'D':(38,57,62,66,69),'D9':(38,57,62,64,66),'A':(33,57,61,64,71),
 'AC':(37,57,61,64,69),'B':(35,54,59,62,66),'G':(31,55,59,62,69),
 'G7':(31,55,59,62,66),'E':(40,55,59,62,64),'F':(42,57,61,64,66),
 'DF':(42,57,62,66,69),'AS':(33,55,57,62,64),'A7':(33,55,57,61,64),
 'DD':(38,54,59,62,64),'GB':(35,55,59,62,67),'Bm9':(35,54,61,62,66),
 'Em9':(40,55,59,62,66),'C':(36,55,60,64,67),'D6':(38,57,59,62,66)}
# Each word occupies one bar. Periods hold, dashes leave a rest.
lead=[
 ('D','a..c.b'),('AC','e...b.'),('B','c..ba.'),('G7','y....-'),
 ('DF','ac.ec.'),('E','b..ay.'),('AS','a...x.'),('A','z..b..'),
 ('G','y..ab.'),('D','c..e.c'),('Em9','b..-ya'),('AC','b...-z'),
 ('B','a..c.e'),('G7','f..e.c'),('D','a...bc'),('A7','b..z..'),
 ('D','a.ce.g'),('AC','e..b..'),('B','c..ef.'),('F','e....-'),
 ('G','d..fe.'),('DF','c...ba'),('E','y.ab.d'),('AS','b.....'),
 ('G7','a..c.e'),('A','b...-.'.replace('-.','--')),('F','c..e.c'),('B','a...--'),
 ('Em9','y..a.b'),('AS','a..-x.'),('D','a.ce.h'),('AC','g..eb.'),
 ('B','f..ec.'),('G7','e...c.'),('DF','a..c.b'),('E','y..ab.'),
 ('G','d...f.'),('AS','e..a..'),('D9','a..c.b'),('GB','y.ace.'),
 ('D6','a.....')]
scale=dict(zip('vwx yzabcdefghij'.replace(' ',''),[54,55,57,59,61,62,64,66,67,69,71,73,74,76,78]))
q=2.5/6
def compose():
    # The click of the last key becomes D, F sharp, E.
    for t,n,v in [(12.92,62,.031),(14.11,66,.034),(15.45,64,.031),
                  (18.54,62,.061),(19.71,66,.053),(20.52,64,.043),
                  (22.31,57,.03),(23.92,62,.038)]:
        instrument(t,n,v,.12*sin(t*3),'harp',1.34)
    for bar,(ch,phrase) in enumerate(lead):
        st=25+2.5*bar
        root,*vo=chords[ch]
        energy=np.interp(st,[25,33,47,57,63,73,85,90,96,101,105,112,116,121,125],[.68,.77,.92,.9,1,1.02,1.12,.84,.94,1.18,1.24,.94,.88,1.1,.77])
        # Front melody, with rests at the hand-offs.
        for k,l in enumerate(phrase):
            if l in '.-':continue
            start=st+q*k+rand(-.009,.008)
            n=scale[l]
            beats=1
            while k+beats<len(phrase) and phrase[k+beats]=='.':beats+=1
            length=min(2.42,beats*q*.98)
            vel=energy*(.083 if k==0 else .064 if k==3 else .051)*rand(.92,1.05)
            voice='harp' if bar<9 or 34<=bar<38 else 'felt'
            instrument(start,n,vel,-.085,voice,length)
            if 16<=bar<=24 or 30<=bar<=33 or 38<=bar<40:
                instrument(start+.036,n,.028*energy,.21,'reed',max(.39,length))
            if (bar%4==0 and k==0 or bar in (9,13,14,22,31,36,39) and k==3):
                instrument(start+.029,n+12,.017*energy,.32,'celesta',.97)
        # A finger-picked guitar, gently displaced subdivision and two alternating hands.
        pattern=[[0,None,2,1,None,3],[0,1,None,3,2,None],[1,None,2,0,3,2],[0,2,None,1,None,None]][bar%4]
        for j,z in enumerate(pattern):
            if z is None or (bar<3 and j not in [0,3]) or (bar==40 and j>0):continue
            when=st+j*q+rand(.008,.04)
            note=vo[z]-(12 if j==0 else 0)
            instrument(when,note,energy*(.036 if j in (0,3) else .022),-.34,'guitar',.94 if j==0 else .49)
        # Cello on the downbeat, with a lifted fifth answering it.
        if bar>=12:
            instrument(st+.002,root,.073*energy,-.035,'bass',1.77 if bar<40 else 2.45)
            if bar not in (13,15,23,26,27,28,36,39,40):
                instrument(st+q*3.025,root+(7 if bar%2==0 else 12),.036*energy,.03,'bass',.91)
        if bar>=6:
            for j,note in enumerate(vo[:3]):
                if j==1 and bar<12:continue
                level=(.017 if bar<12 else .027 if bar<24 else .032)*energy
                instrument(st+.012*j,note-12 if j==0 else note,level,[-.43,.48,-.19][j],'bow',2.52 if bar!=40 else 3.52)
        if 23<=bar<40:
            instrument(st+.06,vo[3],.014*energy,.51,'bow',2.35)
        # Soft foot pulse and brushed upbeats. They yield at the ring and board.
        if 1<=bar<39 and bar not in [13,26,27,28,36]:
            for k in (0,3):
                at=st+k*q+rand(.008,.024)
                modes(at,rand(108,125),(.02 if k==0 else .012)*energy,.15,'body',.72,music)
                modes(at+.02,rand(405,485),.009*energy,.21,'oak',.58,music)
            for k in ([2,5] if bar<12 else [1,2,4,5]):
                at=st+q*k+rand(-.013,.018)
                breath(at,.107 if k%3==2 else .061,energy*.0037,.37,2100,8100,.42,.54,music)
        if bar in (4,10,14,17,20,22,24,30,32,35,38,39):
            for j in (0,1,2):
                instrument(st+1.25+.2083*j,vo[[1,2,3][j]]+12,.013*energy,.46,'harp',.42)
    # A last statement at the cadence. The wheel goes on for another two turns.
    for t,n,level in [(126.23,69,.041),(127.54,66,.036),(128.44,64,.028),(129.81,62,.037),(131.13,74,.012)]:
        instrument(t,n,level,.04,'felt' if n<74 else 'celesta',2.4)
    for j,n in enumerate((38,57,62,66,71)):
        instrument(127.56+.037*j,n,.035 if j==0 else .017,(j-2)*.12,'felt',3.2)

