const fragileBreak=.76,fragileRestore=2.45,beltSpeed=84;
function cue(id){if(typeof tone==='function')tone(id)}
function plankAt(s,x){return Math.max(0,Math.min(2,Math.floor(3*(x-s.x)/s.w)))}
const pitch=295,deckY=[-230,32,294,556];
let world=[],lifts=[],marks=[],beat=0,climb=null,track=[],flash=0,landedAt=-1,missionEvent=null,companion=[];
let customChapter=null,scenery=0;
function chapter(){return customChapter||chapters[level]}
function steamStopped(){return customChapter?marks.slice(0,beat).some(m=>m.id==="valve"):level===4&&beat>=1}
function buildShip(n){
 const c=chapter();if(!customChapter){buildVoyage(c);return}rails=[];railRide=null;world=[];marks=[];lifts=[];climb=null;
 c.rows.forEach((row,tier)=>Array.from(row).forEach((tile,col)=>{
  if(tile===' ')return;
  const gap=tile==='='||row[col+1]==='='?0:34+((n*13+col*9+tier*3)%47);
  world.push({i:world.length,col,tier,x:col*pitch,base:col*pitch,y:deckY[tier],w:pitch-gap,solid:gap===0,type:'MCBFHSVLEP'.includes(tile)?tile:'N',guard:tile==='G',cell:tile==='*',taken:false,crack:0})
 }));
 for(const s of world)if(s.type==='F')s.cracks=[0,0,0];
 if(customChapter)for(const s of world){const item=c.entities[s.tier+":"+s.col];s.guard=item?.enemy;s.cell=!!item?.gear}
 c.links.forEach(([col,a,b,unlock])=>{let s=tileAt(a,col),d=tileAt(b,col);
 if(!s||!d)throw Error('Unmoored lift '+[n,a,b,col]);
 lifts.push({x:s.x+93,a:s,b:d,unlock,carY:s.y})});
 for(const [one,two] of c.magnets||[]){
  const a=tileAt(...one),b=tileAt(...two);if(!a||!b||a.col===b.col)continue;
  const r={a,b,dir:Math.sign(b.x-a.x),start:a.x+a.w/2,stop:b.x+b.w/2,roof:Math.min(a.y,b.y)-115,unlock:0};
  setRailPath(r);rails.push(r)
 }
 marks=c.beats.map(([id,tier,col,verb,name,scene])=>{let s=tileAt(tier,col);return {id,s,x:s.x+s.w*.72,y:s.y,verb,name,scene}});
 const s=tileAt(...c.exit);marks.push({id:'exit',s,x:s.x+s.w*.75,y:s.y,verb:n===4?'Улететь':'Войти',name:n===4?'Шлюпка':'Шлюз',scene:c.out});
}
function tileAt(tier,col){return world.find(s=>s.tier===tier&&s.col===col)}
function objective(){if(boss&&beat>=1&&boss.hp>0)return {x:boss.s.x+boss.s.w*.5,y:boss.s.y,s:boss.s,name:'Сбей голос с короной'};return marks[Math.min(beat,marks.length-1)]}
function beside(x,y,r=48){return !!ride&&Math.abs(p.x-x)<r&&Math.abs(p.y-y)<14}
function atLift(){return lifts.find(l=>beside(l.x,l.a.y,46)||beside(l.x,l.b.y,46))}
function rideLift(l){
 if(ride===l.a&&beat<l.unlock){tell('Нет питания');return}
 const dest=ride===l.a?l.b:l.a;cue('lift');
 climb={l,dest,from:p.y,startX:p.x,age:0,carFrom:l.carY,call:Math.abs(l.carY-p.y)/490,duration:.24+Math.abs(p.y-dest.y)/295};keys.clear();p.vx=p.vy=0;ride=null
}
function transit(dt){
 const t=climb;t.age+=dt;if(t.age<t.call){t.l.carY=t.carFrom+(t.from-t.carFrom)*t.age/t.call;return}const u=Math.min(1,(t.age-t.call)/t.duration),f=(1-Math.cos(Math.PI*u))/2;
 p.x=t.startX+(t.l.x-t.startX)*Math.min(1,u*7);p.y=t.from+(t.dest.y-t.from)*f;t.l.carY=p.y;
 if(u===1){cue('dock');ride=t.dest;p.vy=0;climb=null;coyote=.1;air=1}
}
function storyBeat(){
 const m=marks[beat++];cue('switch');missionEvent=m.scene;checkpoint=m.s.i;savePoint();tip='';tipTime=0
}
function interact(){
 const m=marks[beat];if(m&&beside(m.x,m.y)){
  if(m.id==='exit'){if(boss?.hp>0){tell('Дупликат в эфире');return true}finishChapter();return true}
  if(m.id==='latch'){tell('Попади «Помадой» в защёлку');return true}
  storyBeat();return true
 }
 const r=nearRail();if(r){attachRail(r);return true}
 const l=atLift();if(l){rideLift(l);return true}
 return false
}
function rescueParty(){if(customChapter)return marks.slice(0,beat).some(m=>m.id==="rescue");return level>6||level===6&&beat>=2}
