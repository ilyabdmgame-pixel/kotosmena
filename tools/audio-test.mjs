import fs from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';
import path from 'node:path';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const entry=pathToFileURL(path.resolve('assets/index.html')).href;
fs.mkdirSync('build/frames',{recursive:true});
const page=(await fetch((process.env.CDP_URL||'http://127.0.0.1:29570')+'/json/list').then(r=>r.json()))[0],ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let pending=new Map(),id=0,errs=[];ws.onmessage=e=>{let v=JSON.parse(e.data);if(v.id){pending.get(v.id)(v);pending.delete(v.id)}if(v.method==='Runtime.exceptionThrown')errs.push(v.params.exceptionDetails)};
function call(method,params={}){let k=++id;return new Promise(r=>{pending.set(k,r);ws.send(JSON.stringify({id:k,method,params}))})}
async function js(expression){let r=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.result.exceptionDetails)throw Error(JSON.stringify(r.result.exceptionDetails));return r.result.result.value}
async function snap(name){let r=await call('Page.captureScreenshot',{format:'jpeg',quality:89});fs.writeFileSync('build/'+name+'.jpg',Buffer.from(r.result.data,'base64'))}
import assert from 'node:assert/strict';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await call('Runtime.enable');await call('Page.navigate',{url:entry});await sleep(500);
await call('Emulation.setDeviceMetricsOverride',{width:850,height:390,deviceScaleFactor:1,mobile:true});await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
async function tap(selector){
 const [x,y]=await js("(()=>{const b=document.querySelector("+JSON.stringify(selector)+");if(!b)throw Error('missing button');b.scrollIntoView({block:'nearest',inline:'nearest'});const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()");
 await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(20)
}

const waitFor=async expression=>{
 for(let i=0;i<100;i++){if(await js(expression))return;await sleep(50)}
 throw Error('Timed out waiting for '+expression)
};
const record=name=>waitFor('activeRecord?.name==='+JSON.stringify(name)+'&&synth.state==="running"');
await js('saved.slot=null;persist();show()');
await tap('#menuSettings');await record('lobby');
await waitFor("recordings.has('foley')");
await js("changeVolume('music',65);changeVolume('fx',75)");
assert.ok(await js(`(async()=>{
 const meter=synth.createAnalyser();scoreBus.connect(meter);await new Promise(r=>setTimeout(r,1100));
 const a=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(a);scoreBus.disconnect(meter);
 return a.some(v=>Math.abs(v)>.0002)
})()`),'music bus carries audio');
assert.ok(await js(`(async()=>{
 const meter=synth.createAnalyser();fxBus.connect(meter);tone('collapse');await new Promise(r=>setTimeout(r,55));
 const a=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(a);fxBus.disconnect(meter);
 return a.some(v=>Math.abs(v)>.01)
})()`),'Foley bus carries audio');
await js("el.musicVolume.value=0;el.musicVolume.dispatchEvent(new Event('input'))");
await sleep(280);assert.ok(await js('scoreBus.gain.value<.001'));
await call('Page.reload',{ignoreCache:true});await sleep(350);await tap('#menuSettings');
assert.deepEqual(await js('[mix.music,mix.fx,el.musicVolume.value]'),[0,75,'0']);
await js("el.musicVolume.value=60;el.musicVolume.dispatchEvent(new Event('input'))");await tap('#closeSettings');
await tap('#start');await record('film');await tap('#skip');await record('hold');
await tap('#pause');await waitFor("!activeRecord&&!wanted");
await tap('#pauseSettings');await record('lobby');await tap('#closeSettings');
assert.equal(await js('mode'),'pause');await tap('#next');await record('hold');
await js("audioAway();pauseGame()");await waitFor("synth.state==='suspended'&&!wanted");
await js("audioBack()");await tap('#next');await record('hold');
for(const [n,name] of ['archive','forge','turbine','bridge'].entries()){
 await js('begin('+((n+1)*2)+',false);endFilm()');await record(name);
}
await js("boss.active=true;boss.hp=10;syncScore();mode='film';film={id:'bridge',next:'play',index:0,at:0};show()");
await record('boss');
await js("enterFilm('escape','win')");await record('final');
await js("endFilm()");assert.equal(await js('mode'),'win');
assert.ok(await js('Object.values(cueRanges).every(([t,d])=>t>=0&&t+d<=recordings.get("foley").duration)'));
assert.deepEqual(errs,[]);console.log(await js("({tracks:deckRecords.length+4,cues:Object.keys(cueRanges).length,decoded:recordings.size})"));
console.log('Audio signal, nine themes, volume persistence, pause, settings and background/resume passed');ws.close();
