"""Prepare the recordings listed in AUDIO.md. Pass their directory as the first argument."""
import base64,json,os,subprocess,sys,wave,io
from pathlib import Path
root=Path(__file__).resolve().parents[1]
lib=Path(sys.argv[1]);ff=os.environ.get('FFMPEG','ffmpeg')
def convert(*args):
 return subprocess.check_output([ff,'-loglevel','error','-y',*map(str,args)])
def record(id,data):
 (root/'assets'/('record-'+id+'.js')).write_text('receiveRecord('+json.dumps(id)+',"'+base64.b64encode(data).decode()+'");\n')
tracks={'lobby':'Mister Exposition','hold':'Plucky Daisy','archive':'Sneaky Snitch','forge':'The Builder','turbine':'Five Card Shuffle','bridge':'Dances and Dames','boss':'Faster Does It','film':'The Curtain Rises','final':'Local Forecast - Elevator'}
for id,title in tracks.items():
 record(id,convert('-i',lib/(title+'.mp3'),'-t','56','-af','loudnorm=I=-18:TP=-2:LRA=9,afade=t=in:d=0.08,afade=t=out:st=54.8:d=1.2','-ar','32000','-ac','2','-c:a','libvorbis','-q:a','3','-f','ogg','pipe:1'))
sets=['impact-sounds','sci-fi-sounds','interface-sounds']
cues={
'jump':(0,'footstep_wood_003'),'spring':(2,'bong_001'),'land':(0,'impactMetal_light_003'),'dash':(1,'thrusterFire_000'),
'punch':(0,'impactPunch_medium_003'),'fire':(1,'laserSmall_002'),'lift':(1,'doorOpen_000'),'dock':(1,'doorClose_000'),
'crack':(0,'impactPlank_medium_002'),'collapse':(0,'impactWood_heavy_003'),'charge':(1,'forceField_001'),'full':(2,'confirmation_001'),
'gear':(2,'glass_001'),'hurt':(0,'impactMetal_medium_003'),'respawn':(1,'computerNoise_002'),'focus':(2,'question_001'),
'fuse':(2,'scratch_001'),'windup':(1,'engineCircular_001'),'pop':(1,'explosionCrunch_002'),'springOut':(0,'impactTin_medium_000'),
'enemyShot':(1,'laserRetro_002'),'alarm':(1,'forceField_003'),'key':(2,'toggle_001'),'bell':(0,'impactBell_heavy_002'),
'press':(0,'impactMetal_heavy_001'),'hiss':(1,'thrusterFire_002'),'false':(2,'glitch_002'),'true':(2,'confirmation_003'),
'switch':(2,'switch_001'),'zap':(1,'laserLarge_000'),'saw':(1,'engineCircular_003'),'wave':(1,'lowFrequency_explosion_000'),'curtain':(2,'confirmation_002')}
bank=bytearray(3200);offsets={}
for id,(idx,stem) in cues.items():
 src=lib/sets[idx]/(stem+'.ogg')
 pcm=convert('-i',src,'-t','1.65','-af','loudnorm=I=-19:TP=-3:LRA=7,afade=t=out:st=1.49:d=0.16','-ar','32000','-ac','1','-f','s16le','pipe:1')
 offsets[id]=[len(bank)/64000,len(pcm)/64000];bank.extend(pcm);bank.extend(bytes(6400))
p=root/'build/foley.wav';p.parent.mkdir(exist_ok=True)
with wave.open(str(p),'wb') as w:w.setparams((1,2,32000,0,'NONE',''));w.writeframes(bank)
record('foley',convert('-i',p,'-c:a','libvorbis','-q:a','4','-f','ogg','pipe:1'))
(root/'assets/cues.js').write_text('const cueRanges='+json.dumps(offsets)+';\n')
