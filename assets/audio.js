// Decode local recordings through script resources so file:///android_asset works offline.
const deckRecords=['hold','archive','forge','turbine','bridge'];
const mix=(()=>{try{return JSON.parse(localStorage.getItem('catshiftMixer'))||{}}catch{return {}}})();
for(const [id,fallback] of [['music',60],['fx',80]])if(!Number.isFinite(mix[id])||mix[id]<0||mix[id]>100)mix[id]=fallback;
let synth,scoreBus,fxBus,activeRecord=null,wanted='',generation=0,backgrounded=false;
const loadingRecords=new Map(),recordings=new Map(),positions=new Map(),lastCue=new Map();
let audibleCues=new Set(),pendingCue=null;
function receiveRecord(name,encoded){
 const job=loadingRecords.get(name);if(!job)return;
 try{
  const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
  synth.decodeAudioData(bytes.buffer).then(job.resolve,job.reject);
 }catch(error){job.reject(error)}
}
function getRecord(name){
 if(recordings.has(name))return Promise.resolve(recordings.get(name));
 if(loadingRecords.has(name))return loadingRecords.get(name).promise;
 const script=document.createElement('script');
 const job={};job.promise=new Promise((resolve,reject)=>Object.assign(job,{resolve,reject}));
 loadingRecords.set(name,job);script.src='record-'+name+'.js';
 script.onerror=()=>job.reject(Error('Recording unavailable: '+name));
 job.promise=job.promise.then(buffer=>{
  recordings.set(name,buffer);
  for(const key of recordings.keys())if(recordings.size>3&&key!=='foley'&&key!==name&&key!==wanted&&key!==activeRecord?.name)recordings.delete(key);
  return buffer;
 }).finally(()=>{script.remove();loadingRecords.delete(name)});
 document.head.append(script);return job.promise;
}
function audioReady(){
 if(document.hidden||backgrounded)return;
 try{
  if(!synth){
   synth=new (window.AudioContext||window.webkitAudioContext)({sampleRate:32000});
   scoreBus=synth.createGain();fxBus=synth.createGain();
   const master=synth.createDynamicsCompressor();
   master.threshold.value=-7;master.knee.value=6;master.ratio.value=6;master.attack.value=.004;master.release.value=.12;
   scoreBus.connect(master);fxBus.connect(master);master.connect(synth.destination);setMix();
   getRecord('foley').then(()=>{const cue=pendingCue;pendingCue=null;if(cue&&performance.now()-cue.time<350)tone(cue.id)}).catch(()=>{});
  }
  if(synth.state!=='running')synth.resume().then(syncScore).catch(()=>{});
  syncScore();
 }catch{}
}
function changeVolume(group,value){
 mix[group]=Math.max(0,Math.min(100,Number(value)));
 try{localStorage.setItem('catshiftMixer',JSON.stringify(mix))}catch{}
 setMix();
}
function setMix(){
 if(!synth)return;const t=synth.currentTime;
 const musicGain=.82*(mix.music/100)**1.6*(mode==='film'?.62:1);
 scoreBus.gain.setTargetAtTime(musicGain,t,.035);
 fxBus.gain.setTargetAtTime(.96*(mix.fx/100)**1.6,t,.02);
}
function desiredRecord(){
 if(document.hidden||backgrounded||mode==='pause'||mode==='journal'||mode==='atlas'||(mode==='film'&&filmPaused))return '';
 if(mode==='film'&&film.id==='escape'||mode==='win'&&!customChapter&&finale())return 'final';
 if(mode==='film'&&film.id==='open-0')return 'film';
 if(mode==='play'||mode==='film'||mode==='win')return boss?.active&&boss.hp>0?'boss':deckRecords[scenery]||'hold';
 return 'lobby';
}
function fadeRecord(){
 if(!activeRecord)return;
 const {node,gain,started,offset,name,buffer}=activeRecord,t=synth.currentTime;
 positions.set(name,(offset+t-started)%buffer.duration);activeRecord=null;
 gain.gain.cancelScheduledValues(t);gain.gain.setValueAtTime(Math.min(1,Math.max(0,(t-started)/.18)),t);
 gain.gain.linearRampToValueAtTime(0,t+.13);node.stop(t+.14);
}
function syncScore(){
 if(!synth)return;setMix();
 const next=desiredRecord();if(next===wanted)return;
 wanted=next;const ticket=++generation;fadeRecord();
 if(!next)return;
 getRecord(next).then(buffer=>{
  if(ticket!==generation||desiredRecord()!==next)return;
  const t=synth.currentTime,node=synth.createBufferSource(),gain=synth.createGain();
  const offset=positions.get(next)||0;node.buffer=buffer;node.loop=true;
  node.connect(gain);gain.connect(scoreBus);gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(1,t+.18);
  node.onended=()=>{node.disconnect();gain.disconnect()};
  activeRecord={name:next,node,gain,started:t,offset,buffer};node.start(t,offset);
 }).catch(()=>{if(ticket===generation)wanted=''});
}
function tone(id){
 if(!synth||document.hidden||backgrounded||!mix.fx||!cueRanges[id])return;
 const buffer=recordings.get('foley');if(!buffer){pendingCue={id,time:performance.now()};return}
 const t=synth.currentTime;
 if(synth.state!=='running'||t-(lastCue.get(id)??-5)<.055||audibleCues.size>=14)return;
 lastCue.set(id,t);const node=synth.createBufferSource();node.buffer=buffer;node.connect(fxBus);
 const [offset,duration]=cueRanges[id];audibleCues.add(node);
 node.onended=()=>{audibleCues.delete(node);node.disconnect()};node.start(t,offset,duration);
}
function silenceCues(){pendingCue=null;for(const node of audibleCues){try{node.stop()}catch{}}audibleCues.clear()}
function audioAway(){backgrounded=true;silenceCues();syncScore();if(synth)synth.suspend().catch(()=>{})}
function audioBack(){backgrounded=false;if(synth&&!document.hidden)audioReady()}
document.addEventListener('pointerdown',audioReady,{capture:true});
document.addEventListener('keydown',audioReady,{capture:true});
window.addEventListener('focus',audioBack);
document.addEventListener('visibilitychange',()=>document.hidden?audioAway():audioBack());
