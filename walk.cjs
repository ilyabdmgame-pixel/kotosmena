const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const src=['route','pose','threats','campaign','world'].map(k=>fs.readFileSync('assets/'+k+'.js','utf8')).join('\n');
const run=`
for(let n=0;n<5;n++){
 sector(n);const dist=[0,0,0,0];let where='',ticks=0;const cuts=[];
 function step(){
  const x=p.x,y=p.y,hh=hp;tick(1/120);if(hh>hp&&process.env.TRACE)console.log('hurt',n,where,Math.round(x),Math.round(y),hp);if(missionEvent){cuts.push(missionEvent);missionEvent=null}
  dist[p.x>x?0:1]+=Math.abs(p.x-x);dist[p.y>y?2:3]+=Math.abs(p.y-y);
  if(++ticks>100000||life)throw Error('fall '+[n,beat,where,p.x,p.y,life]);
 }
 function until(f){for(let i=0;!f();i++){if(i>4000)throw Error('timeout '+[n,beat,where,p.x,p.y,ride?.tier,ride?.col,hp,energy]);step()}}
 function tap(k){keys.delete(k);press(k);keys.delete(k)}
 function walk(x){const sign=x>p.x?1:-1,dir=sign>0?'right':'left';
  keys.delete(sign>0?'left':'right');keys.add(dir);
  until(()=>{
   const s=ride;if(s&&machineTypes.includes(s.type)){
    const m=machineState(s),ahead=(m.x-p.x)*sign;
    if(s.type==='V'&&ahead<75&&ahead>34)tap('jump');
    if((s.type==='L'||s.type==='E')&&ahead<87&&ahead>65&&(m.live||m.warm))tap('jump');
    if(s.type==='P'&&ahead>68&&ahead<92&&(m.live||m.warm)){keys.delete(dir);until(()=>{const v=machineState(s);return !v.warm&&!v.live});keys.add(dir)}
   }
   const enemy=creatures.find(e=>e.mode!=='gone'&&(e.x-p.x)*sign>0&&Math.abs(e.x-p.x)<208&&Math.abs(p.y-e.s.y)<35);
   if(enemy&&energy>20&&shotWait<=0)tap('fire');
   if(ride?.type==='H'&&activeSoon(ride)&&Math.abs(ride.x+ride.w*.5-p.x)<58&&(ride.x+ride.w*.5-p.x)*sign>35)tap('jump');return (p.x-x)*sign>=0});
  keys.delete(dir)
 }
 function activeSoon(s){return level!==2||beat<1}
 function settle(){keys.clear();for(let i=0;i<26;i++)step()}
 function route(to){
  let q=[[ride,[]]],seen=new Set([ride]);
  while(q.length){let [s,path]=q.shift();if(s===to)return path;
   let options=world.filter(b=>b.tier===s.tier&&Math.abs(b.col-s.col)===1).map(b=>[b,null]);
   for(let l of lifts){if(l.a===s&&beat>=l.unlock)options.push([l.b,l]);if(l.b===s)options.push([l.a,l])}
   for(let [b,l] of options)if(!seen.has(b)){seen.add(b);q.push([b,[...path,[b,l]]])}
  }throw Error('no route '+[n,beat,to.tier,to.col])
 }
 function travel(to){
  for(let [b,l] of route(to)){let a=ride;if(a.type==='C'){walk(a.x+a.w*.47);settle();press('act');until(()=>energy>=99);keys.delete('act')}where='travel '+[a.tier,a.col,b.tier,b.col];
   if(l){walk(l.x);settle();tap('act');until(()=>!climb);if(ride!==b)throw Error('lift failed '+where);continue}
   const right=b.col>a.col,edge=right?a.x+a.w:a.x,dest=right?b.x:b.x+b.w,df=right?1:-1;
   if(Math.abs(dest-edge)<4){walk(dest+16*df);until(()=>ride===b);continue}
   walk(edge-22*df);until(()=>!!ride);tap('jump');walk(dest+39*df);until(()=>ride===b);
  }
 }
 for(let k=0;k<chapters[n].beats.length;k++){
  const m=marks[k];where=m.id;travel(m.s);where=m.id;
  if(m.id==='latch'){walk(m.x-55);settle();keys.add('right');step();keys.clear();tap('fire');until(()=>beat===k+1)}
  else{walk(m.x);settle();tap('act');assert.equal(beat,k+1,where)}
 }
 if(boss){const a=tileAt(0,chapter().arenaCol+1);travel(a);walk(a.x+20);settle();where='boss';
  until(()=>{if(!boss.hp)return true;const dir=bossTargets()[boss.weak]>p.x?'right':'left';keys.add(dir);step();keys.clear();
   const incoming=[...waves,...bolts.filter(b=>b.enemy)].some(b=>Math.abs(p.x-b.x)<100&&(p.x-b.x)*b.v>0);if(incoming&&ride)tap('jump');
   if(shotWait<=0&&!bolts.some(b=>!b.enemy)&&Math.abs(p.y-boss.s.y)<8)tap('fire');return false});until(()=>!!ride)
 }
 const ex=marks.at(-1);travel(ex.s);walk(ex.x);settle();tap('act');assert.equal(mode,'win');
 assert(dist.every(v=>v>400));console.log('clear',n+1,'right left down up:',dist.map(Math.round),'sec',Math.round(elapsed),'events',cuts.join('/'));
}
`;
vm.runInNewContext(src+run,{console,assert,process});
