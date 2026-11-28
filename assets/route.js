const chapters=[
 {
  name:"Мусорный трюм",
  title:"Ручная кладь",
  bg:0,
  start:[2,0],
  exit:[1,10],
  rows:["","  .==*==V=..","C==VB=.**.C=GVC===.=","  .===C.*F=V..BB.=.."],
  links:[[16,2,3,1],[2,3,2,2],[4,2,1,2]],
  beats:[["bag",2,16,"Открыть сумку","Сумка","bag"],["key",3,4,"Поднять ключ","Ключ Дианы","key"]],
  intro:"abduct",
  out:"unlock",
  hullEnd:5752,
  contacts:[[2,6,"bomb"],[3,13,"roller"],[1,6,"bomb"]]
 },
 {
  name:"Архив голосов",
  title:"Чужой голос",
  bg:1,
  start:[1,18],
  exit:[0,2],
  rows:["  .===L..=","  .==*.L.=C.==BL..C===","  ..C==L..GC.=F.*E==.."],
  links:[[10,1,2,1],[6,2,0,3]],
  beats:[["gram",1,4,"Завести","Проигрыватель","gram"],["wax",2,18,"Взять цилиндр","Восковой цилиндр","wax"],["listen",2,2,"Проиграть","Рупор","voice"]],
  intro:"archive",
  out:"tape",
  hullEnd:6490,bonus:[[1,10]],
  contacts:[[1,12,"wasp"],[2,5,"sentry"],[2,15,"wasp"]]
 },
 {
  name:"Литейная печатей",
  title:"Поддельная корона",
  bg:2,
  start:[2,0],
  exit:[3,18],
  rows:["","  .=..C==P*..H.C==.=","C==PB=.VG..CH=..C===","  .=.=P.C==V..HP.C..=="],
  links:[[16,2,1,0],[4,1,2,1],[2,2,3,2]],
  beats:[["valve",1,6,"Перекрыть","Вентиль","cool"],["latch",2,14,"Выстрелить","Защёлка пресса","stamp"],["seal",3,4,"Забрать","Оттиск","seal"]],
  intro:"forge",
  out:"proof",
  hullEnd:6490,bonus:[[3,6]],
  contacts:[[1,11,"bomb"],[2,5,"roller"],[3,9,"bomb"]]
 },
 {
  name:"Карман турбин",
  title:"За решёткой",
  bg:3,
  start:[3,18],
  exit:[2,0],
  rows:["","    ..=E.*..*V==CL.=.=",".=C==C.=BE.=GF==.=.=","  .=*E..S=.C=V.=G=C==="],
  links:[[14,3,2,1],[6,2,1,2]],
  beats:[["tiara",3,2,"Вытащить","Диадема","tiara"],["brake",2,4,"Затормозить","Тормоз","brake"],["rescue",1,18,"Открыть","Камера","rescue"]],
  intro:"cell",
  out:"together",
  hullEnd:6490,
  contacts:[[1,10,"wasp"],[2,7,"roller"],[3,7,"wasp"],[3,15,"bomb"]]
 },
 {
  name:"Мостик Дупликата",
  title:"Прямой эфир",
  bg:4,
  start:[1,0],
  exit:[1,2],
  rows:["  .=========C=.L.=..","C==L..*P==.C.=GE..C===","  ...V*=CEB=.C=P.=.==="],
  links:[[16,1,2,1],[6,2,1,2],[14,1,0,3]],
  beats:[["mic",1,12,"Настроить","Микрофон","mic"],["quartz",2,4,"Вынуть","Кварц","quartz"],["live",1,18,"Подать эфир","Антенна","live"]],
  intro:"bridge",
  out:"escape",
  hullEnd:6490,
  contacts:[[1,5,"bomb"],[1,9,"sentry"],[2,7,"wasp"],[2,11,"roller"]],
  arenaCol:4
 }
];
const pitch=295,deckY=[-230,32,294,556];
let world=[],lifts=[],marks=[],beat=0,climb=null,track=[],flash=0,landedAt=-1,missionEvent=null,companion=[];
let customChapter=null,scenery=0;
function chapter(){return customChapter||chapters[level]}
function steamStopped(){return customChapter?marks.slice(0,beat).some(m=>m.id==="valve"):level===2&&beat>=1}
function buildShip(n){
 const c=chapter();world=[];marks=[];lifts=[];climb=null;
 c.rows.forEach((row,tier)=>Array.from(row).forEach((tile,col)=>{
  if(tile===' ')return;
  const gap=tile==='='||row[col+1]==='='?0:34+((n*13+col*9+tier*3)%47);
  world.push({i:world.length,col,tier,x:col*pitch,base:col*pitch,y:deckY[tier],w:pitch-gap,solid:gap===0,type:'CBFHSVLEP'.includes(tile)?tile:'N',guard:tile==='G',cell:tile==='*',taken:false,crack:0})
 }));
 if(customChapter)for(const s of world){const item=c.entities[s.tier+":"+s.col];s.guard=item?.enemy;s.cell=!!item?.gear}
 if(!customChapter){
  const lastCol=Math.max(...world.map(s=>s.col));
  for(const s of world)if(s.col===lastCol)s.w=c.hullEnd-s.x;
  for(const [tier,col] of c.bonus||[])tileAt(tier,col).cell=true;
  for(const [tier,col,kind] of c.contacts)tileAt(tier,col).guard=kind
 }
 c.links.forEach(([col,a,b,unlock])=>{let s=tileAt(a,col),d=tileAt(b,col);
 if(!s||!d)throw Error('Unmoored lift '+[n,a,b,col]);
 lifts.push({x:s.x+93,a:s,b:d,unlock,carY:s.y})});
 marks=c.beats.map(([id,tier,col,verb,name,scene])=>{let s=tileAt(tier,col);return {id,s,x:s.x+s.w*.72,y:s.y,verb,name,scene}});
 const s=tileAt(...c.exit);marks.push({id:'exit',s,x:s.x+s.w*.75,y:s.y,verb:n===4?'Улететь':'Войти',name:n===4?'Шлюпка':'Шлюз',scene:c.out});
 if(n===4)for(const [offset,dy] of [[0,64],[112,127],[220,181],[343,127],[452,64]]){
 const xx=c.arenaCol*pitch+offset;world.push({i:world.length,x:xx,base:xx,y:deckY[0]-dy,w:118,type:dy===181?'K':'N',tier:-1,crack:0})}
}
function tileAt(tier,col){return world.find(s=>s.tier===tier&&s.col===col)}
function objective(){if(level===4&&beat===3&&boss.hp>0)return {x:boss.s.x+boss.s.w*.5,y:boss.s.y,name:'Дупликат'};return marks[Math.min(beat,marks.length-1)]}
function beside(x,y,r=48){return !!ride&&Math.abs(p.x-x)<r&&Math.abs(p.y-y)<14}
function atLift(){return lifts.find(l=>beside(l.x,l.a.y,35)||beside(l.x,l.b.y,35))}
function rideLift(l){
 if(ride===l.a&&beat<l.unlock){tell('Нет питания');return}
 const dest=ride===l.a?l.b:l.a;
 climb={l,dest,from:p.y,startX:p.x,age:0,carFrom:l.carY,call:Math.abs(l.carY-p.y)/315,duration:.45+Math.abs(p.y-dest.y)/177};keys.clear();p.vx=p.vy=0;ride=null
}
function transit(dt){
 const t=climb;t.age+=dt;if(t.age<t.call){t.l.carY=t.carFrom+(t.from-t.carFrom)*t.age/t.call;return}const u=Math.min(1,(t.age-t.call)/t.duration),f=(1-Math.cos(Math.PI*u))/2;
 p.x=t.startX+(t.l.x-t.startX)*Math.min(1,u*7);p.y=t.from+(t.dest.y-t.from)*f;t.l.carY=p.y;
 if(u===1){ride=t.dest;p.vy=0;climb=null;coyote=.1;air=1}
}
function storyBeat(){
 const m=marks[beat++];missionEvent=m.scene;checkpoint=m.s.i;savePoint();tip='';tipTime=0
}
function interact(){
 const m=marks[beat];if(m&&beside(m.x,m.y)){
  if(m.id==='exit'){if(level===4&&boss.hp>0){tell('Дупликат в эфире');return true}finishChapter();return true}
  if(m.id==='latch'){tell('Попади «Помадой» в защёлку');return true}
  storyBeat();return true
 }
 const l=atLift();if(l){rideLift(l);return true}
 return false
}
function rescueParty(){if(customChapter)return marks.slice(0,beat).some(m=>m.id==="rescue");return level===4||level===3&&beat>=3}
