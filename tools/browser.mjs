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
await call('Runtime.enable');await call('Page.navigate',{url:entry});await new Promise(r=>setTimeout(r,500));await call('Emulation.setDeviceMetricsOverride',{width:920,height:430,deviceScaleFactor:1,mobile:true});await js("localStorage.clear();mode='menu';show()");await snap('title');
await js("document.querySelector('#start').click();document.querySelector('#skip').click()");await new Promise(r=>setTimeout(r,300));await snap('play');console.log(await js("[mode,hero.naturalWidth,plates.map(s=>s.naturalWidth),canvas.width,canvas.height]"));
for(let key of ['right','jump']){let {x,y}=await js("(()=>{let b=document.querySelector('[data-key="+key+"]').getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()");if(key==='right'){globalThis.finger={x,y,id:1};await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger]});await new Promise(r=>setTimeout(r,300))}else{await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger,{x,y,id:2}]});await new Promise(r=>setTimeout(r,120));console.log('touch',await js('[p.x,p.y,p.vy,keys.size]'));await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}}
for(let n=0;n<10;n++){await js("begin("+n+",false);el.skip.click();tipTime=0");await new Promise(r=>setTimeout(r,170));await snap("sector"+n)}
await js("begin(0,false);el.skip.click();pauseGame();document.querySelector('#next').click();pauseGame();document.querySelector('#home').click();document.querySelector('#map').click()");console.log('map',await js("[mode,document.querySelectorAll('.card').length]"));
console.log('errors',errs);if(errs.length)throw Error('Runtime errors');ws.close();
