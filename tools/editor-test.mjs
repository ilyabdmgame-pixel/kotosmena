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
const cell=(r,c)=>tap('.gridCell[data-r="'+r+'"][data-c="'+c+'"]'),tool=id=>tap('[data-brush="'+id+'"]'),tab=i=>tap('#toolTabs button:nth-child('+i+')');
await js("localStorage.clear();saved.slot={level:2,time:3};saved.unlocked=2;persist();show()");
const campaign=await js("localStorage.getItem('catshift10')");
await tap('#workshop');await tap('#newMap');assert.equal(await js('mode'),'editor');
await js("el.mapName.value='Депо на орбите';el.mapName.dispatchEvent(new Event('change'));el.theme.value=1;el.theme.dispatchEvent(new Event('change'))");
await cell(1,1);await cell(1,2);await cell(1,3);await tab(2);await tool('lift');await cell(2,1);await cell(1,1);
await tool('magnet');await cell(1,3);await cell(2,5);await tab(5);await tool('guard');await cell(2,4);await tool('sentry');await cell(2,3);await tab(2);await tool('gear');await cell(2,3);
await tab(3);await tool('key');await cell(2,2);await tool('valve');await cell(1,2);await tap('#goalQueue div:nth-child(2) button');
assert.deepEqual(await js("draft.goals.map(q=>q.kind)"),['valve','key']);
await tap('#undoTile');await tap('#redoTile');await tap('#saveMap');await call('Page.reload',{ignoreCache:true});await sleep(400);await tap('#workshop');
assert.equal(await js("el.mapList.querySelector('strong').textContent"),'Депо на орбите');await tap('.mapRow button:nth-last-child(2)');
await snap('editor');await tap('#testMap');assert.deepEqual(await js("[mode,scenery,guards.length,lifts.length,rails.length,marks.map(m=>m.id)]"),['play',1,2,1,1,['valve','key','exit']]);
await tap('#chartBtn');await tap('#closechart');await tap('#pause');await tap('#editReturn');assert.equal(await js('mode'),'editor');
await tap('#testMap');
console.log(await js(`(()=>{
 const step=()=>tick(1/120),tap=k=>{keys.delete(k);press(k);keys.delete(k)};
 function until(f){for(let i=0;!f();i++){if(i>5000)throw Error('stuck '+[p.x,p.y,beat,life]);step()}}
 function walk(x){const d=Math.sign(x-p.x);keys.add(d>0?'right':'left');until(()=>(p.x-x)*d>=0);keys.clear();for(let i=0;i<25;i++)step()}
 walk(lifts[0].x);tap('act');until(()=>!climb);walk(marks[0].x);tap('act');if(beat!==1)throw Error('valve');
 walk(lifts[0].x);tap('act');until(()=>!climb);walk(marks[1].x);tap('act');if(beat!==2)throw Error('key');
 walk(marks[2].x);tap('act');show();if(mode!=='win')throw Error('exit');return [mode,beat,life,elapsed]
})()`));await tap('#home');await tap('.mapRow button.primary');assert.equal(await js('beat'),0);await js("backGame();backGame()");assert.equal(await js('mode'),'library');
await tap('#newMap');await tab(1);await tool('erase');await cell(2,0);await tap('#testMap');assert.match(await js('el.draftNote.textContent'),/старт/);await tap('#undoTile');await tap('#addCols');assert.equal(await js('draft.width'),24);
await tap('#saveMap');assert.equal(await js("el.mapList.children.length"),2);await tap('#leaveLibrary');
assert.equal(await js("localStorage.getItem('catshift10')"),campaign);assert.deepEqual(errs,[]);console.log('touch, library, reload, campaign isolation, editor round-trip passed');ws.close();
