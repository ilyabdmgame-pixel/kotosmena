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


await js("saved.slot=null;show()");await tap('#start');
await js("Promise.all([...new Set(Object.values(reels).flat().map(s=>s.plate))].map(id=>plateFor(id).decode()))");
await js("endFilm();enterFilm('open-0');film.index=1;film.at=1.3;drawFilm()");await snap('opening');
await js("endFilm();const m=marks[0];p.x=m.x;p.y=m.y;ride=m.s;press('act');events()");
assert.equal(await js("film.id"),'clue-0-0');await js("endFilm();pauseGame()");await tap('#clueBook');
assert.match(await js('el.logEntries.textContent'),/бирке/);await tap('#closeBook');await tap('#next');
for(let i=0;i<10;i++){
 await js("begin("+i+",false);endFilm();el.chartBtn.click();drawMap();el.closechart.click()")
}
await js("begin(3,false);endFilm();const r=rails[0];ride=r.a;p.x=r.start;p.y=r.a.y;lastLevel=-1;paint(.016);press('act');keys.delete('act');press('right')");
await sleep(1250);await js("keys.clear()");assert.equal(await js("Math.abs(railRide.angle)===Math.PI"),true);await snap('ceiling');
await js("press('jump');keys.clear()");assert.equal(await js('railRide'),null);
await js("begin(9,false);endFilm();beat=marks.length-1;escapeTime=.02;tick(.03)");assert.equal(await js('life'),1);
await js("mode='menu';show()");await tap('#map');assert.equal(await js("el.cards.children.length"),10);
assert.deepEqual(errs,[]);console.log('All film assets, ten charts, journal, ceiling ride/detach, dock timeout, ten chapter menu passed');ws.close();
