const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=['voyage','route','pose','threats','campaign','world'].map(n=>fs.readFileSync('assets/'+n+'.js','utf8')).join('\n');
vm.runInNewContext(code+`
for(let n=0;n<chapters.length;n++){
 if(process.env.ONLY!=null&&+process.env.ONLY!==n)continue;
 sector(n);let ticks=0,target=0,jumps=0,trains=0,railsUsed=0,springs=0,prevLife=0;
 const scenes=[];
 function tap(k){keys.delete(k);press(k);keys.delete(k)}
 function direction(d){keys.delete('left');keys.delete('right');if(d)press(d>0?'right':'left')}
 function step(){
  const enemy=creatures.find(e=>e.mode!=='gone'&&Math.abs(e.x-p.x)<196&&Math.abs(e.y-p.y+34)<50&&(e.x-p.x)*face>0);
  if(enemy&&shotWait<=0&&energy>8)tap('fire');
  tick(1/120);ticks++;if(missionEvent){scenes.push(missionEvent);missionEvent=null}
  if(life!==prevLife)throw Error('death at '+[n+1,target,life,checkpoint,p.x,p.y]);
 }
 function until(fn,limit=650){for(let i=0;!fn();i++){if(i>limit)throw Error('stuck '+[n+1,target,ride?.i,Math.round(p.x),Math.round(p.y),hp]);step()}}
 function go(x){const d=Math.sign(x-p.x);direction(d);until(()=>d*(x-p.x)<1);direction(0)}
 function settle(){direction(0);for(let i=0;i<20;i++)step()}
 function approach(x){
  if(ride?.type==='V'&&Math.abs(x-p.x)>48){
   const s=ride, d=Math.sign(x-p.x);direction(d);
   if((machineState(s).x-p.x)*d>45){until(()=>Math.abs(machineState(s).x-p.x)<77||d*(x-p.x)<3)}
   if(d*(x-p.x)>18){tap('jump');go(x);settle();until(()=>ride===s);return}
  }
  go(x)
 }
 function jumpTo(s,d){
  const a=ride;assert(a,'no takeoff '+target);const edge=d>0?a.x+a.w:a.x;
  approach(edge-d*12);direction(d);tap('jump');jumps++;if(a.type==='S')springs++;
  const aim=s.x+s.w*(d>0?.36:.64),trick=d===a.dir?a.trick:s.trick;let airTicks=0;
  until(()=>{
   if(ride===s)return true;
   if(airTicks>5&&ride&&ride!==a)throw Error('landed on '+[ride.i,'instead of',target,n+1,p.x,p.y]);
   if(trick==='double'&&airTicks===36){tap('jump');jumps++}
   if(trick==='dash'&&airTicks===28){tap('jump');tap('dash');jumps++}
   if((aim-p.x)*d<14)direction(0);else direction(d);
   airTicks++;return false
  });direction(0)
 }
 function defeat(){
  const s=boss.s;go(s.x+s.w*.48);settle();
  until(()=>{
   if(!boss.hp)return true;
   if(!ride&&p.vy>0)direction(0);
   if(ride){
    direction(Math.sign(bossTargets()[boss.weak]-p.x));step();direction(0);
    if(shotWait<=0&&energy>=5)tap('fire');
    if([...waves,...bolts.filter(b=>b.enemy)].some(v=>(p.x-v.x)*v.v>0&&Math.abs(p.x-v.x)<92))tap('jump')
   }
   return false
  },3600);until(()=>!!ride)
 }
 let current=0;
 function visit(i){
  target=i;const s=world[i];if(i!==current){
   const a=world[current],lift=lifts.find(l=>l.a===a&&l.b===s),rail=rails.find(r=>r.a===a&&r.b===s);
   if(lift){approach(lift.x);settle();tap('act');assert(climb,'lift '+[n,i]);until(()=>!climb);trains++}
   else if(rail){approach(rail.start);settle();tap('act');assert(railRide,'magnet '+[n,i]);direction(rail.dir);until(()=>{
    if(!railRide)return true;
    const f=arcGate(rail),remaining=f.dist-railRide.dist;
    direction(n>=6&&remaining>17&&remaining<29&&(f.live||f.warn)?0:rail.dir);return false
   });direction(0);railsUsed++}
   else if(s.fromSpring){go(a.x+a.w*.5);settle();tap('jump');springs++;jumps++;until(()=>ride===s)}
   else jumpTo(s,Math.sign(s.x-a.x))
  }
  if(s.type==='C'&&(!s.marker||Math.abs(marks.find(m=>m.s===s).x-s.x-s.w*.47)>52)&&!rails.some(r=>r.a===s||r.b===s)&&!lifts.some(l=>l.a===s||l.b===s)){go(s.x+s.w*.47);settle();press('act');for(let j=0;j<115;j++)step();keys.delete('act')}
  current=i
 }
 for(const m of marks){
  if(m.id==='exit'&&boss){const i=boss.s.i;while(current!==i)visit(current+Math.sign(i-current));defeat()}
  const i=m.s.i,shortcut=lifts.find(l=>l.shortcut);
  if(shortcut&&beat>=1&&(i===0||current===0&&i>=shortcut.b.i)){
   const from=i===0?shortcut.b:shortcut.a;
   while(current!==from.i)visit(current+Math.sign(from.i-current));
   go(shortcut.x);settle();tap('act');assert(climb);until(()=>!climb);current=ride.i;trains++
  }
  while(current!==i)visit(current+Math.sign(i-current));
  if(m.id==='latch'){go(m.x-57);settle();direction(1);step();direction(0);tap('fire');until(()=>beat>marks.indexOf(m))}
  else{go(m.x);settle();tap('act');assert(mode==='win'||beat>marks.indexOf(m),'clue '+m.id)}
 }
 assert.equal(mode,'win');assert.equal(beat,chapter().beats.length);
 console.log(n+1,chapter().name,'platforms',chapter().mainCount,'seconds',Math.round(elapsed),'jumps',jumps,'springs',springs,'rails',railsUsed,'lifts',trains,'falls',life);
}
`,{assert,console,process});
