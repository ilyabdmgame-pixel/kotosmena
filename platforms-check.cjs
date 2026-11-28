const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=['voyage','route','pose','threats','campaign','world'].map(k=>fs.readFileSync('assets/'+k+'.js','utf8')).join('\n');
vm.runInNewContext(src+`
const fixture={name:'Проверка',bg:0,start:[2,0],exit:[2,3],rows:['','  =','=FB='],links:[[2,2,1,0]],entities:{},beats:[]};
sector(chapters.length,false,fixture);
const f=tileAt(2,1),belt=tileAt(2,2),l=lifts[0],dt=1/120;
function place(s,x){ride=s;p.x=x;p.y=s.y;p.vx=p.vy=0;keys.clear()}
function steps(n){for(let k=0;k<n;k++)tick(dt)}
place(f,f.x+f.w/6);steps(90);
assert.equal(ride,f);assert(f.cracks[0]<fragileBreak);steps(4);assert.equal(ride,null);
assert.equal(f.cracks[1]+f.cracks[2],0);
place(f,f.x+f.w/2);steps(2);assert.equal(ride,f);assert(f.cracks[1]>0);
place(belt,belt.x+20);const x=p.x;steps(120);assert(Math.abs(p.x-x-beltSpeed)<.01);
place(belt,l.x);rideLift(l);assert(Math.abs(climb.duration-1.128)<.002);
let ticks=0;while(climb&&ticks++<200)tick(dt);assert.equal(ride,l.b);assert.equal(f.cracks[0],0);
place(belt,l.x);rideLift(l);assert(Math.abs(climb.call-.535)<.002);steps(205);assert.equal(ride,l.b);
console.log('Independent collapse, restore, belt speed, lift travel and empty return passed');
`,{assert,console});
