// Machine phases are also used by the drawing code, so a pilot light and its collider stay in sync.
const machineTypes='VLPE', creatureKinds=['wasp','bomb','roller'];
const machineNames={V:'Рельсовая пила',L:'Лучевой затвор',P:'Штамп-пресс',E:'Дуговая катушка'};
const creatureNames={wasp:'Оса-съёмщик',bomb:'Жук-фугас',roller:'Бронекат'};
const toolHints={
 V:'Пила ходит по рельсу. Перепрыгни диск.',L:'Пунктир показывает, где появится луч.',
 P:'Перед ударом мигает лампа. Пройди после подъёма штампа.',E:'Искры между изоляторами предупреждают о разряде.',
 wasp:'Оса зависает и целится. После вспышки направление выстрела уже задано.',
 bomb:'Жук бежит следом. Уйди из круга или сбей фитиль «Помадой».',roller:'Перед разгоном Бронекат скребёт палубу. Перепрыгни его.'
};
function machineState(s){
 const t=clock+s.col*.43+s.tier*.27,x=s.x+s.w*.5;
 if(s.type==='V')return {x:x+Math.sin(t*1.7)*40,y:s.y-16,live:true};
 const period={L:3.8,P:4.15,E:3.45}[s.type],duration={L:1.02,P:.97,E:.84}[s.type];
 const q=t%period;
 const off=(s.type==='P'&&steamStopped())||(!customChapter&&(
  (s.type==='E'&&level===3&&beat>=2)||(s.type==='L'&&level===1&&beat>=3)||
  ((s.type==='L'||s.type==='E')&&level===4&&boss?.hp===0)
 ));
 const warm=!off&&q>=period-duration-.82&&q<period-duration;
 const fire=q-(period-duration);
 const head=off||fire<0?0:Math.min(1,fire/.14,(duration-fire)/.38);
 return {x,y:s.y,live:!off&&fire>=0,warm,off,head}
}
function machineHit(s,x,y){
 if(!machineTypes.includes(s.type)||Math.abs(x-s.x-s.w*.5)>92||y<s.y-154||y>s.y+68)return false;
 const m=machineState(s),dx=Math.abs(m.x-x);
 if(!m.live)return false;
 if(s.type==='V'){const cx=Math.max(0,dx-10),cy=Math.max(m.y-y,y-54-m.y,0);return cx*cx+cy*cy<17*17}
 if(s.type==='P')return dx<36&&y>s.y-127&&y-51<s.y-105+m.head*103;
 if(s.type==='E')return dx<46&&y>s.y-43&&y-52<s.y-4;
 return dx<56&&y>s.y-30&&y-52<s.y-26
}
let creatures=[],puffs=[];
function resetThreats(){
 puffs=[];creatures=world.filter(s=>creatureKinds.includes(s.guard)).map(s=>({
  s,kind:s.guard,x:s.x+s.w*.51,y:s.y-(s.guard==='wasp'?83:20),face:-1,mode:'roam',timer:.55,phase:s.col*.61,lockX:0,lockY:0
 }))
}
function changeMode(e,mode,duration){
 e.mode=mode;e.timer=duration;
 const sound={aim:'focus',fuse:'fuse',wind:'windup'}[mode];
 if(sound&&typeof tone==='function')tone(sound)
}
function defeatCreature(e,boom=false){
 if(e.mode==='gone')return;
 if(typeof tone==='function')tone(boom?'pop':'springOut');puffs.push({x:e.x,y:e.y,boom,age:0});changeMode(e,'gone',0)
}
function sees(e,range,vertical){return Math.abs(p.x-e.x)<range&&Math.abs(p.y-e.s.y)<vertical}
function hover(e,dt){
 if(e.mode==='aim'){
  if(e.timer>0)return;
  const vx=e.lockX-e.x,vy=e.lockY-e.y,len=Math.max(1,Math.hypot(vx,vy));
  bolts.push({x:e.x,y:e.y,v:210*vx/len,vy:210*vy/len,enemy:true,ttl:1.65});
  changeMode(e,'roam',2.5);return
 }
 e.x=e.s.x+e.s.w*.5+Math.sin(clock*1.1+e.phase)*60;e.y=e.s.y-80+Math.sin(clock*2.1+e.phase)*20;
 e.face=p.x<e.x?-1:1;
 if(e.timer<=0&&sees(e,230,122)){e.lockX=p.x;e.lockY=p.y-28;changeMode(e,'aim',.85)}
}
function beetle(e,dt){
 if(e.mode==='fuse'){
  if(e.timer<=0){const hit=Math.hypot(p.x-e.x,p.y-29-e.y)<74;defeatCreature(e,true);if(hit)hurt()}
  return
 }
 if(!sees(e,195,72))return;
 const dx=p.x-e.x;e.face=dx<0?-1:1;
 e.x=Math.max(e.s.x+20,Math.min(e.s.x+e.s.w-20,e.x+e.face*64*dt));
 if(Math.abs(dx)<90)changeMode(e,'fuse',1.05)
}
function chargeRoller(e,dt){
 if(e.mode==='run'){
  e.x+=e.face*248*dt;
  if(Math.abs(p.x-e.x)<29&&Math.abs(p.y-28-e.y)<30)hurt();
  if(e.x<e.s.x+22||e.x>e.s.x+e.s.w-22||e.timer<=0){e.x=Math.max(e.s.x+22,Math.min(e.s.x+e.s.w-22,e.x));changeMode(e,'rest',1.35)}
 }else if(e.mode==='wind'){if(e.timer<=0)changeMode(e,'run',1.05)}
 else if(e.timer<=0&&sees(e,228,72)){e.face=p.x<e.x?-1:1;changeMode(e,'wind',.76)}
}
function updateThreats(dt){
 for(const f of puffs)f.age+=dt;puffs=puffs.filter(f=>f.age<.57);
 for(const e of creatures){
  if(e.mode==='gone')continue;e.timer-=dt;
  if(e.kind==='wasp')hover(e,dt);else if(e.kind==='bomb')beetle(e,dt);else chargeRoller(e,dt)
 }
}
function hitsCreature(e,b){
 if(e.mode==='gone'||Math.abs(e.x-b.x)>22)return false;
 return b.y>=e.y-(e.kind==='wasp'?17:45)&&b.y<=e.y+17
}
