// Each token places one landing relative to the previous edge: type, gap, height change, width.
// A colon binds a physical clue; a slash places an actor. A lift reverses the route.
// A magnet spans an otherwise impassable gulf. These are fixed authored layouts.
const chapters=[
 {name:'Чемодан без пассажира',bg:0,plate:'capture',opening:'Диана везла мирный договор. Пираты забрали её, но потеряли сумку.',
  steps:'C0,0,210 N43,-23,130 N55,-36,95 B58,29,155 N70,48,145 N64,-40,110 C50,-19,150:bag N65,-38,112 F56,26,146 N75,40,120 V35,0,205 N58,-24,145 ^260 N53,-30,116 N70,25,130 S61,-25,125 N62,-118,145 N60,40,105 C67,44,180:key N47,22,120 B65,12,175 N70,-45,107 M62,-24,109 N81,38,119 C65,-22,146 F70,-38,107 N86,20,99 N56,45,141 F60,-24,135 N63,-29,118 N73,30,165:exit',
  beats:[['bag','Осмотреть','Открой сумку Дианы','bag','Ключ внутри. На бирке — знак дворцовой почты.'],['key','Сверить','Найди багажную бирку','bag','Отправление 31. Его отправили в сортировочную.']]},
 {name:'Мёртвые письма',bg:0,plate:'bag',opening:'Пакет пришёл от имени Дианы уже после похищения. Кто его отправил?',
  steps:'C0,0,180 B50,20,145 F75,-25,155 N82,-44,102 S57,38,122 N78,-120,165 N85,15,126/wasp F81,32,120 M82,-34,112 N78,-45,112 S81,33,121 N77,-125,133:wax B93,47,160 N202,6,120 C72,-17,150 N55,37,150:key C78,45,165 N83,-47,110 F72,-24,123 B70,44,175 ^265 N70,-20,95 N75,-32,125 L52,20,180 N62,30,114 S87,-12,120 N72,-125,155:listen F83,44,132 N79,-35,100 N90,24,170:exit',
  beats:[['key','Взять','Достань ключ от почтовой ячейки','bag','Штамп ячейки цел. Запись подменили до отправки.'],['wax','Вскрыть','Вернись к красной ячейке с ключом','gram','Печать цела. На воске надпись «Отказ от мира».'],['listen','Сверить','Сверь адрес цилиндра в экспедиции','archive','Цилиндр идёт из архива голосов. Там осталась контрольная дорожка.']]},
 {name:'Комната эха',bg:1,plate:'archive',opening:'Из рупора звучит отказ. Кот узнаёт голос Дианы и слышит странную запинку.',
  steps:'C0,0,172 N74,-39,122 F66,-38,120 S69,38,105 N82,-115,140 N73,40,113 N61,-25,170/sentry C66,30,170:gram ~136 N68,-47,110 L46,23,196 N84,-41,106 F80,35,144 S72,28,114 N89,-120,125 N93,45,132/wasp C68,26,160:listen N197,-16,107 M83,-30,120 N91,-34,109 L48,40,196 N86,-22,115/wasp F82,39,136 S80,-20,110 N90,-127,124 N72,-46,100 E54,28,193 F73,-32,118 N92,45,164:exit',
  beats:[['gram','Завести','Поставь цилиндр на граммофон','gram','«Я отказываюсь… я отказываюсь…» Даже вдох одинаковый.'],['listen','Сверить','Сверь вдох с контрольной записью','voice','Диана шепчет между дублями: «Забери кварц из генератора».']]},
 {name:'Северный полюс',bg:1,plate:'gram',opening:'Шкаф дешифратора над шахтой. Янтарные клеммы питают дорожку для колёс.',
  steps:'C0,0,185 N68,-38,115 F78,28,142 N70,-31,160 @245 N73,24,120 N80,35,156:valve B61,35,171 V50,5,193 N85,-30,138 C60,25,150 ^250 N87,33,112 M76,-37,117 N219,-38,96 S82,18,117 N94,-127,143 F96,42,115 B82,25,162 N80,32,147/roller C75,-24,151 N75,-37,100 F80,-20,132 N92,40,120 @265 C84,27,150:quartz N78,-30,117 E48,25,195 N85,24,100 N87,-37,160:exit',
  beats:[['valve','Включить','Включи питание второй шины','brake','Загорелась дальняя клемма. Теперь можно добраться до кварца.'],['quartz','Извлечь','Сними кварц с дешифратора','gram','Внутри номер заказа: королевская печать, литейная № 5.']]},
 {name:'Восковая корона',bg:2,plate:'forge',opening:'Настоящая печать у Дианы. Зачем капитану целый цех таких же?',
  steps:'C0,0,185 N72,-42,106 P48,22,190 N96,-28,116 S72,38,130 N85,-124,145:valve F83,25,120 N92,38,120/bomb C63,-31,165 !235 V52,0,202 N89,33,135 L48,-18,188 F86,30,127 N224,-18,110 M82,-41,119 P64,24,188 N96,-48,108 S84,42,112 N89,-130,145 C80,29,150 N85,34,193:latch S64,-22,112 N83,-125,133 F78,24,115 C82,28,159:seal N84,-45,112 P55,22,195 N100,36,155:exit',
  beats:[['valve','Перекрыть','Перекрой пар у матрицы','cool','Пар сошёл. Под прессом зажат свежий оттиск.'],['latch','Выстрелить','Прострели защёлку пресса','stamp','Защёлка выбита. Забери образец из лотка.'],['seal','Снять','Забери поддельный оттиск','stamp','Воск ещё тёплый. Кто-то уже подписывает приказы за Диану.']]},
 {name:'Паровой орган',bg:2,plate:'cool',opening:'За гулом труб слышен стук. Чтобы разобрать его, придётся остановить меха.',
  steps:'C0,0,186 S65,-16,114 N94,-125,115 S85,27,110 N80,-132,126 F90,40,123 N100,26,145/roller C65,-37,158:brake ~144 S72,18,110 N94,-132,114 S77,42,112 N93,-126,131 F89,40,110 M76,-43,116 N226,-36,103 S87,34,113 N93,-130,127 F89,36,127 N98,44,113 C82,31,149 N84,50,138/wasp E46,35,199 C85,-30,169:listen N84,45,97 F95,-42,122 V52,24,193 N90,-36,111 N98,40,153:exit',
  beats:[['brake','Затормозить','Останови меха органа','brake','Меха замерли. Из переговорной трубы доносится стук.'],['listen','Слушать','Найди переговорную трубу','cell','Три удара. Один. Диана: «Камера тридцать один».']]},
 {name:'Камера 31',bg:3,plate:'cell',opening:'Диана бросила диадему в слив. Замок камеры узнаёт её металл.',
  steps:'C0,0,181:rescue F75,35,128 N95,48,103 L48,21,195 N86,-40,107 F82,27,118 N90,-32,150 C68,32,150 S83,-15,113 N90,-125,130/wasp ^260 N84,-49,106 E47,42,192 N83,-35,121 @280 F86,29,124 C79,22,165:tiara M78,27,109 F89,-35,124 N236,-27,103 L50,28,191 N93,-48,107 S86,32,114 N94,-126,131 F91,43,120 C80,30,152:brake N86,-41,115 P48,23,196 N95,35,116 F82,-31,121 N100,22,168:exit',
  beats:[['tiara','Поднять','Подними диадему из слива','cell','Диадема цела. Лифт за фильтром спускается прямо к камере.'],['rescue','Открыть','Верни диадему к двери камеры','rescue','Диана: «Пусть оба флота услышат меня вживую».'],['brake','Отпереть','Вместе откройте служебный выход','brake','Диана узнаёт пульт. Через турбинную можно выйти к антенне.']]},
 {name:'Антенна в шторм',bg:3,plate:'bridge',opening:'Сигнал уходит в пустоту. Над разрывом мачты осталась магнитная шина.',
  steps:'C0,0,183 N86,-44,104 F93,35,126 N90,-40,125 @280 N82,35,118 E48,28,195 C87,-30,151:quartz S74,38,115 N92,-129,119 N84,30,132/wasp !695 F83,27,121 N100,-40,107 @310 N90,42,145/wasp C78,22,161:mic N90,-44,111 M86,32,108 F93,-25,115 B88,42,160 N95,-44,105/wasp S83,29,117 N94,-131,120 C78,35,152 F91,-33,113 N99,42,106 L48,0,194 N107,-32,152:exit',
  beats:[['quartz','Вставить','Вставь кварц в реле мачты','voice','Реле ответило. Осталось подключить микрофон в верхней рубке.'],['mic','Подключить','Подключи живой микрофон','live','Диана: «Огонь отменить!» Второй голос перебивает: «Стрелять!»']]},
 {name:'Два капитана',bg:4,plate:'bridge',opening:'Две трибуны, один капитан. Тело с короной держит канал открытым.',
  steps:'C0,0,200 F75,-34,126 N92,-42,109 L48,20,198 S80,28,121 N84,-130,134 N90,45,140/roller C75,30,163:live ^246 F86,38,118 M77,-39,115 N93,-41,106 L51,22,198 N96,40,119/wasp F91,-32,124 S82,46,109 N95,-127,128 C80,25,153 N83,-41,106 V56,20,196 F85,36,121 N93,-31,120 C72,24,188 N36,0,560:arena N65,-19,140 F80,-28,125 N96,42,170:exit',
  beats:[['live','В эфир','Включи обе трибуны в прямом эфире','live','Коронованный голос настоящий. Второе тело перехватит канал после удара.']]},
 {name:'Последняя шлюпка',bg:4,plate:'board',opening:'Флоты опустили оружие. Теперь двоим нужен живой корабль и один ключ.',
  steps:'C0,0,175 F81,-39,123 N100,32,97 S82,-29,110 N97,-126,124 F96,40,123 B88,22,150 C72,-35,165:brake @285 N86,47,105 P50,20,198 F96,-43,116 S83,32,110 N96,-132,123/bomb C78,40,156 ^248 F90,35,121 M85,-37,108 N243,-35,100 P58,40,193 F97,29,119 S90,-32,112 N98,-130,116 M82,45,114 N218,-45,110 C73,41,150 N94,-45,105 F100,31,113 E48,-12,193 N94,48,108 @286 C72,40,165:key F89,-37,118 V51,22,198 N101,-38,108 F95,33,117 N104,-22,176:exit',
  beats:[['brake','Отпустить','Сними тормоз стартового дока','board','Захваты разошлись. Ключ зажигания остался у верхнего поста.'],['key','Взять','Забери ключ зажигания','bag','Диана: «Двигатель мой. Штурвал твой». До закрытия дока 18 секунд.']]}
];
const finale=()=>!customChapter&&level===chapters.length-1;
let railRide=null,rails=[];
function buildVoyage(c){
 let x=70,y=475,dir=1,previous=null;
 const spots=new Map();rails=[];railRide=null;lifts=[];world=[];marks=[];climb=null;
 function landing(w,type,marker,guard){
  const s={i:world.length,col:world.length,tier:0,x,y,base:x,w,type,guard,cell:false,taken:false,crack:0,dir,marker};
  if(type==='F')s.cracks=[0,0,0];world.push(s);
  if(marker)spots.set(marker,s);
  return s
 }
 for(const token of c.steps.split(' ')){
  if(token.startsWith('~')){
   previous.type='S';previous.rebound=true;y-=+token.slice(1);dir*=-1;
   previous=landing(previous.w,'N');previous.fromSpring=true;continue
  }
  if(token.startsWith('!')){
   const w=155;x+=dir>0?previous.w+62:-w-62;y+=+token.slice(1);dir*=-1;
   previous=landing(w,'N');previous.drop=true;continue
  }
  if(token.startsWith('^')){
   y-=Number(token.slice(1));dir*=-1;
   const top=landing(previous.w,'N');lifts.push({a:previous,b:top,x:x+previous.w*(previous.type==='C'?.87:.5),unlock:marks.length,carY:previous.y});previous=top;continue
  }
  if(token.startsWith('@')){
   const gap=Number(token.slice(1)),start=previous.x+previous.w*(previous.type==='C'?(dir>0?.84:.12):.5);
   x=dir>0?previous.x+previous.w+gap:previous.x-gap-144;y-=174;
   const end=landing(144,'N'),stop=x+72;
   rails.push({a:previous,b:end,dir,start,stop,roof:y-86,unlock:c===chapters[3]&&rails.length?1:0});previous=end;continue
  }
  const match=token.match(/^([A-Z])(\d+),(-?\d+),(\d+)(?::([a-z]+))?(?:\/([a-z]+))?$/);
  if(!match)throw Error('Invalid landing '+token);
  const [,kind,gap,dy,width,marker,guard]=match,w=+width;
  if(previous)x=dir>0?previous.x+previous.w+(+gap):previous.x-(+gap)-w;
  if(previous&&+gap>=190)previous.trick=+gap>=216?'dash':'double';
  y+=+dy;previous=landing(w,kind,marker,guard)
 }
 if(c===chapters[6]){
  const a=world[0],b=world[18];b.type='N';b.cracks=null;
  lifts.push({a,b,x:(Math.max(a.x,b.x)+Math.min(a.x+a.w,b.x+b.w))/2,unlock:1,carY:b.y,shortcut:true})
 }
 const shift=64-Math.min(...world.map(s=>s.x));
 for(const s of world){s.x+=shift;s.base=s.x}
 for(const l of lifts)l.x+=shift;
 for(const r of rails){r.start+=shift;r.stop+=shift;
  setRailPath(r)
 }
 for(const [id,verb,name,,line] of c.beats){
  const s=spots.get(id);marks.push({id,verb,name,line,s,x:s.x+s.w*(s.type==='C'?.86:.52),y:s.y,scene:'clue-'+level+'-'+marks.length})
 }
 const s=spots.get('exit');marks.push({id:'exit',verb:finale()?'Улететь':'Войти',name:finale()?'Доберись до шлюпки':'Доберись до шлюза',s,x:s.x+s.w*.6,y:s.y});
 // Brass cogs mark optional high perches, reachable with a spring or a second jump.
 const main=world.slice();for(const a of main)if(a.type==='S'){
  const next=main[a.i+1];if(a.rebound||!next||lifts.some(l=>l.a===a))continue;
  const ledge={...a,i:world.length,type:'N',w:62,cell:true,marker:null,guard:null,optional:true,x:a.x+a.w/2-31-a.dir*33,y:a.y-145};
  if(!main.some(b=>b!==a&&Math.abs(b.y-ledge.y)<56&&b.x<ledge.x+62&&b.x+b.w>ledge.x))world.push(ledge)
 }
 c.mainCount=main.length;c.gears=world.filter(s=>s.cell).length;
}
function setRailPath(r){
  r.points=[[r.start,r.a.y],[r.start,r.roof],[r.stop,r.roof],[r.stop,r.b.y]];
  r.lengths=[r.a.y-r.roof,Math.abs(r.stop-r.start),r.b.y-r.roof];r.total=r.lengths.reduce((a,b)=>a+b,0)
}
function nearRail(){
 return rails.find(r=>(ride===r.a&&Math.abs(p.x-r.start)<48)||(ride===r.b&&Math.abs(p.x-r.stop)<48))
}
function attachRail(r){
 if(beat<r.unlock){tell('Сначала включи питание');return}
 const fromStart=ride===r.a;
 railRide={r,dist:fromStart?0:r.total,angle:0};ride=null;p.vx=p.vy=0;keys.delete('act');cue('lift');
 tell(r.dir*(fromStart?1:-1)>0?'Держи вправо по шине':'Держи влево по шине');railPoint()
}
function arcGate(r){
 const period=3.15,phase=(clock+r.a.i*.23)%period;
 return {live:phase>2.22,warn:phase>1.56&&phase<=2.22,dist:r.lengths[0]+r.lengths[1]*.57}
}
function railPoint(){
 const {r,dist}=railRide;let d=dist,i=0;
 while(i<2&&d>r.lengths[i])d-=r.lengths[i++];
 const [a,b]=r.points.slice(i,i+2),u=d/r.lengths[i];
 p.x=a[0]+(b[0]-a[0])*u;p.y=a[1]+(b[1]-a[1])*u;
 railRide.part=i;railRide.angle=[-r.dir*Math.PI/2,Math.PI,r.dir*Math.PI/2][i]
}
function railTick(dt){
 const {r}=railRide,dir=Number(keys.has('right'))-Number(keys.has('left')),v=dir*r.dir*275;

 const end=railRide.dist+v*dt;railRide.dist=Math.max(0,Math.min(r.total,end));railPoint();
 if(v){stridePhase=(stridePhase+dt*19)%8;face=dir*(railRide.part===1?-1:1)}
 if(!customChapter&&level>=6&&arcGate(r).live&&Math.abs(railRide.dist-arcGate(r).dist)<14){
  railRide=null;p.vy=60;hurt();cue('zap');return
 }
 if(end<0||end>r.total){
  ride=end<0?r.a:r.b;railRide=null;air=1;coyote=.105;landedAt=clock;cue('dock')
 }
}
