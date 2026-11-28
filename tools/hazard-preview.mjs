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
await call('Runtime.enable');await call('Page.navigate',{url:entry});await sleep(450);
await call('Emulation.setDeviceMetricsOverride',{width:900,height:412,deviceScaleFactor:1,mobile:true});
await js("requestAnimationFrame=()=>0");await sleep(120);await js("Promise.all([hero,...plates,...cast,...Object.values(sprites)].map(i=>i.decode()))");
await js(`openEditor(makeDraft());el.toolTabs.children[3].click();for(let [i,id] of [...machineTypes].entries()){el.palette.querySelector('[data-brush="'+id+'"]').click();el.mapGrid.querySelector('[data-r="2"][data-c="'+(i+1)+'"]').click()}
el.toolTabs.children[4].click();for(let [i,id] of creatureKinds.entries()){el.palette.querySelector('[data-brush="'+id+'"]').click();el.mapGrid.querySelector('[data-r="2"][data-c="'+(i+1)+'"]').click()}
storeDraft();const storedMap=JSON.parse(localStorage.getItem(MAP_PREFIX+draft.id));openEditor(storedMap);playDraft();paint(1);hud();`);
assert.deepEqual(await js("[world.map(s=>s.type).join(''),creatures.map(e=>e.kind).join('/')]"),['NVLPEN','wasp/bomb/roller']);
await js("openEditor();el.toolTabs.children[3].click()");await snap('workbench');
await js(`window.stage=(n,r,c,offset,when=0)=>{
 sector(n);clearHeld();particles.length=0;const s=tileAt(r,c);
 p.x=s.x+s.w*.5+offset;p.y=s.y;p.vx=p.vy=0;ride=s;face=1;immune=0;clock=when;lastLevel=-1;show();paint(1);hud();
};window.drawStep=()=>{for(let i=0;i<10;i++)tick(1/120);paint(1/12);hud()}`);
let frame=0;async function frames(n){for(let i=0;i<n;i++){await js('drawStep()');await snap('frames/'+String(frame++).padStart(3,'0'))}}
await js("stage(0,2,3,-107);press('right')");await frames(4);await js("press('jump')");await frames(14);await snap('rail');
await js("stage(0,2,6,-68);");await frames(9);await js("press('left')");await frames(10);await js("keys.clear()");await frames(5);
await js("stage(1,1,12,-115);");await frames(14);await snap('approach');await js("press('jump')");await frames(12);
await js("stage(1,2,7,-85,0);clock=(3.8-((7*.43+2*.27)%3.8)+2.1)%3.8");await frames(10);await js("press('right');press('jump')");await frames(11);
await js("stage(2,2,3,-89);clock=(4.15-((3*.43+2*.27)%4.15)+2.55)%4.15");await frames(12);await snap('press');await frames(8);await js("press('right')");await frames(8);
await js("stage(3,3,5,-82);clock=(3.45-((5*.43+3*.27)%3.45)+2.2)%3.45");await frames(5);await js("press('right');press('jump')");await frames(15);
await js("stage(2,2,5,-110);");await frames(14);await js("press('jump');press('right')");await frames(13);
console.log(frame,'frames',errs);assert.deepEqual(errs,[]);ws.close();
