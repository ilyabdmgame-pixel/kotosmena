const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=['route','pose','threats','campaign','world'].map(n=>fs.readFileSync('assets/'+n+'.js','utf8')).join('\n');
const legacy={unlocked:3,slot:{level:1,cp:4,beat:1,cells:[3],time:24}},store=new Map([['catshift5',JSON.stringify(legacy)]]);
vm.runInNewContext(code+`
assert.equal(saved.slot.cp,8);assert.equal(saved.unlocked,3);assert.equal(saved.slot.cells[0],6);
const expected=[2876,3245,3245,3245,3245],counts={};
for(let i=0;i<5;i++){sector(i);assert.equal(length,2*expected[i]);
 for(const s of world){if(['H','F',...machineTypes].includes(s.type))counts[s.type]=(counts[s.type]||0)+1}
 console.log(chapter().name,length,world.filter(s=>['H','F',...machineTypes].includes(s.type)).length,guards.length,creatures.length)
}
console.log('devices',JSON.stringify(counts));
sector(5,false,{name:'Test',bg:2,start:[2,0],exit:[2,6],rows:['','','=VLPE=='],entities:{'2:4':{enemy:'wasp'},'2:5':{enemy:'bomb'},'2:6':{enemy:'roller'}},links:[],beats:[]});
for(const s of world.filter(s=>machineTypes.includes(s.type))){
 let hit=0,warn=0,safe=0;
 for(let i=0;i<600;i++){clock=i/100;const m=machineState(s);const x=m.x;
  if(machineHit(s,x,s.y))hit++;else safe++;if(m.warm)warn++;
  assert.equal(machineHit(s,s.x-40,s.y),false);
  if(s.type!=='P')assert.equal(machineHit(s,x,s.y-65),false)
 }
 assert(hit>0);if(s.type!=='V'){assert(warn>65);assert(safe>100)}
}
let e=creatures.find(e=>e.kind==='bomb');p.x=e.x+44;p.y=e.s.y;energy=90;immune=0;hp=3;updateThreats(.01);assert.equal(e.mode,'fuse');
for(let i=0;i<60;i++)updateThreats(1/120);assert.equal(hp,3);for(let i=0;i<75;i++)updateThreats(1/120);
assert.equal(hp,2);assert.equal(e.mode,'gone');assert(puffs.some(f=>f.boom));updateThreats(.6);assert.equal(puffs.length,0);
resetActors();e=creatures.find(e=>e.kind==='bomb');ride=e.s;Object.assign(p,{x:e.x-72,y:e.s.y,vx:0,vy:0});face=1;shoot();
for(let i=0;i<34;i++)campaignTick(1/120);assert.equal(e.mode,'gone');assert(!puffs.some(f=>f.boom));
resetActors();e=creatures.find(e=>e.kind==='wasp');clock=2;p.x=e.x-90;p.y=e.s.y;e.timer=0;updateThreats(.01);assert.equal(e.mode,'aim');
let aim=e.lockX;p.x+=100;for(let i=0;i<110;i++)updateThreats(1/120);const bolt=bolts.find(b=>b.vy);assert(bolt&&Math.sign(bolt.v)===Math.sign(aim-e.x));
resetActors();e=creatures.find(e=>e.kind==='roller');p.x=e.x-80;p.y=e.s.y;e.timer=0;updateThreats(.01);assert.equal(e.mode,'wind');
for(let i=0;i<94;i++)updateThreats(1/120);assert.equal(e.mode,'run');const xx=e.x;updateThreats(.12);assert(e.x<xx-15);
console.log('collision, telegraphs, projectile disarm, fuse, aim lock, rolling charge, migration passed')
`,{console,assert,localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}});
