const MAP_PREFIX='catshift.map.v1.';
const themes=['Трюм','Архив','Литейная','Турбинная','Мостик'];
const floors={ '=':['Настил','━'],'.':['Платформа','┅'],M:['Челнок','↔'],B:['Конвейер','»'],S:['Пружина','↥'],F:['Хрупкая','╱'],H:['Пар','♨'],C:['Зарядка','ϟ'] };
const entities={start:['Старт','К'],exit:['Шлюз','В'],guard:['Патруль','П'],sentry:['Часовой','Ч'],gear:['Шестерня','✹'],lift:['Лифт','↕'],magnet:['Магнитная шина','∩']};
for(const [id,name] of Object.entries(machineNames))floors[id]=[name,id];
for(const [id,name] of Object.entries(creatureNames))entities[id]=[name,id];
const enemyBrushes=['guard','sentry',...creatureKinds];
const goalTools={key:['Ключ','Взять'],valve:['Вентиль','Перекрыть'],latch:['Мишень','Выстрелить'],rescue:['Диана','Освободить'],wax:['Цилиндр','Забрать']};
const groups=[['Палуба',['=','.','B','S','C','M','erase']],['Объекты',['start','exit','gear','lift','magnet','removeObject']],['Цели',[...Object.keys(goalTools),'removeGoal']],['Ловушки',['F','H',...machineTypes]],['Враги',enemyBrushes]];
const symbols={erase:['Стереть всё','×'],removeObject:['Снять объект','×'],removeGoal:['Снять цель','×']};
const art={start:'hero.png',guard:'cast1.png',exit:'props2.png',C:'props0.png',B:'decks1.png',F:'decks2.png',S:'prop-2.png',M:'decks1.png',magnet:'prop-1.png',H:'props3.png','=':'decks0.png','.':'decks0.png',rescue:'cast0.png',valve:'props1.png'};
const cloneMap=value=>JSON.parse(JSON.stringify(value));
const cellKey=(r,c)=>r+':'+c;
const sameCell=(point,r,c)=>point&&point[0]===r&&point[1]===c;
let draft=null,group=0,brush='=',liftStart=null,undoStack=[],redoStack=[],persisted='',readError='';
function makeDraft(){
 const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),tiles={};
 for(let c=0;c<6;c++)tiles[cellKey(2,c)]={floor:'='};
 return {v:1,id,name:'Мой отсек',width:20,bg:0,tiles,start:[2,0],exit:[2,5],goals:[],links:[]};
}
function storeDraft(){
 try{const json=JSON.stringify(draft);localStorage.setItem(MAP_PREFIX+draft.id,json);persisted=json;return true}
 catch{note('Память недоступна. Изменения пока в редакторе.');return false}
}
function readMaps(){
 const maps=[];readError='';
 try{for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(!key.startsWith(MAP_PREFIX))continue;
  try{const m=JSON.parse(localStorage.getItem(key));if(m?.v===1&&key===MAP_PREFIX+m.id&&Number.isInteger(m.width)&&m.width>0&&m.width<=96&&m.tiles&&Array.isArray(m.links)&&Array.isArray(m.goals))maps.push(m);else throw Error()}
  catch{readError='Одну из карт не удалось прочитать.'}
 }}catch{readError='Хранилище карт недоступно.'}
 return maps.reverse();
}
function titleOf(m){return m.name.trim()||'Мой отсек'}
function button(text,action){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=action;return b}
function openLibrary(){
 if(mode==='editor'&&JSON.stringify(draft)!==persisted&&!storeDraft())return;
 customChapter=null;missionEvent=null;clearHeld();mode='library';show();el.mapList.replaceChildren();
 const maps=readMaps();el.libraryNote.textContent=readError||(!maps.length?'Здесь появятся твои карты.':'');
 for(const m of maps){
  const row=document.createElement('article');row.className='mapRow';
  const info=document.createElement('div'),name=document.createElement('strong'),infoLine=document.createElement('small');
  name.textContent=titleOf(m);infoLine.textContent=themes[m.bg]+' · секций '+m.width+' · целей '+m.goals.length;info.append(name,infoLine);
  const shot=document.createElement('div');shot.className='mapSwatch';shot.style.backgroundImage='url(scene'+m.bg+'.jpg)';
  const edit=button('Изменить',()=>openEditor(m)),play=button('Играть',()=>{useDraft(m);if(!playDraft())openEditor(m,problem(m))});
  const del=button('Удалить',()=>{row.replaceChildren(info,button('Оставить',openLibrary),button('Удалить карту',()=>{try{localStorage.removeItem(MAP_PREFIX+m.id);openLibrary()}catch{el.libraryNote.textContent='Не удалось удалить карту.'}}))});
  play.className='primary';row.append(shot,info,play,edit,del);el.mapList.append(row);
 }
}
function note(s){el.draftNote.textContent=s}
function problem(m){if(!m.start)return 'Поставь старт кота во вкладке «Объекты».';if(!m.exit)return 'Поставь шлюз во вкладке «Объекты».';return ''}
function useDraft(m){draft=cloneMap(m);undoStack=[];redoStack=[];liftStart=null;persisted=JSON.stringify(draft)}
function openEditor(m,message=''){
 if(m)useDraft(m);customChapter=null;mode='editor';clearHeld();show();
 el.mapName.value=draft.name;el.theme.value=draft.bg;renderPalette();renderGrid();
 note(message||hint());
}
function hint(){
 if(toolHints[brush])return toolHints[brush];
 if(brush==='magnet')return liftStart?'Отметь посадку в другом столбце.':'Отметь начало магнитной шины.';
 if(brush==='lift')return liftStart?'Теперь коснись другой палубы в том же столбце.':'Укажи два конца шахты в одном столбце.';
 if(brush==='erase')return 'Убрать палубу и всё, что на ней стоит.';
 if(brush==='removeObject')return 'Снимает объекты клетки, включая концы лифта.';
 if(brush==='removeGoal')return 'Остальные цели сохранят порядок.';
 if(goalTools[brush])return 'Касайся клеток в порядке прохождения. Номер на карте — очередь цели.';
 return 'Коснись клетки для установки. Сдвигай чертёж пальцем.';
}
function toolLabel(id){return (floors[id]||entities[id]||goalTools[id]||symbols[id])[0]}
const drawnIcons={};
function drawTool(id){
 const c=document.createElement('canvas');c.width=52;c.height=44;const ctx=c.getContext('2d');ctx.scale(2,2);ctx.strokeStyle='#443b35';ctx.lineWidth=1.5;ctx.lineJoin='round';
 function path(points,color){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.stroke()}
 function circ(x,y,r,fill){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();ctx.stroke()}
 if(id==='sentry'){path([[5,20],[7,11],[17,11],[21,20]],'#98a69a');circ(12,9,6,'#b7a17c');path([[13,8],[24,8],[24,11],[13,11]],'#726259');circ(12,7,1.4,'#f4b96b')}
 if(id==='gear'){path(Array.from({length:24},(_,j)=>[13+Math.cos(j*Math.PI/12)*(j%3?9:7),11+Math.sin(j*Math.PI/12)*(j%3?9:7)]),'#edb455');circ(13,11,3,'#6b5e50')}
 if(id==='lift'){path([[4,2],[7,2],[7,20],[4,20]],'#997f60');path([[19,2],[22,2],[22,20],[19,20]],'#997f60');path([[5,10],[21,10],[21,16],[5,16]],'#e4a55f')}
 if(id==='key'){path([[10,9],[24,9],[24,15],[21,15],[21,12],[17,12],[17,15],[14,15],[14,12],[10,12]],'#e9bd70');circ(7,10,5,'#f0c677');circ(7,10,1.8,'#7c6a54')}
 if(id==='wax'){path([[5,5],[20,5],[22,8],[22,16],[19,18],[5,18]],'#c78f56');ctx.fillStyle='#93633f';for(let j=8;j<21;j+=3)ctx.fillRect(j,6,1,10);circ(5,11,5,'#bca17a')}
 if(id==='latch'){circ(13,11,9,'#ab7c70');circ(13,11,6,'#e9c4ab');circ(13,11,2,'#a34b4e')}
 return c.toDataURL()
}
function toolIcon(id){
 const key={sentry:'tur',lift:'lift',key:'key',wax:'wax',latch:'gantry',valve:'valve'}[id];
 if(key&&book.naturalWidth){const c=document.createElement('canvas');c.className='artIcon';c.width=80;c.height=64;const f=artRects[key],s=Math.min(78/f[2],62/f[3]);cel(c.getContext('2d'),key,40,32,f[2]*s,f[3]*s,.5,.5);return c}
 if(machineNames[id]||creatureNames[id])return kitIcon(id);
 if(['sentry','gear','lift','key','wax','latch'].includes(id)){const pic=document.createElement('img');pic.src=drawnIcons[id]||=drawTool(id);pic.alt='';return pic}

 if(art[id]){const img=document.createElement('img');img.src=art[id];img.alt='';return img}
 const t=document.createElement('i');t.textContent=(entities[id]||symbols[id])?.[1]||({key:'⚿',wax:'▤',latch:'◎',sentry:'Ч'}[id])||'◆';return t
}
function renderPalette(){
 el.toolTabs.replaceChildren();groups.forEach(([name,items],i)=>{const b=button(name,()=>{group=i;brush=items[0];liftStart=null;renderPalette();renderGrid();note(hint())});b.setAttribute('aria-pressed',String(i===group));el.toolTabs.append(b)});
 el.palette.replaceChildren();for(const id of groups[group][1]){const b=button('',()=>{brush=id;liftStart=null;renderPalette();renderGrid();note(hint())});b.dataset.brush=id;b.append(toolIcon(id),document.createTextNode(toolLabel(id)));b.setAttribute('aria-pressed',String(brush===id));el.palette.append(b)}
}
function renderQueue(){
 el.goalQueue.hidden=group!==2||!draft.goals.length;el.goalQueue.replaceChildren();if(el.goalQueue.hidden)return;
 draft.goals.forEach((q,i)=>{
  const row=document.createElement('div'),label=document.createElement('span');
  label.textContent=(i+1)+'. '+toolLabel(q.kind)+' · '+String.fromCharCode(65+q.at[0])+(q.at[1]+1);
  const earlier=button('Раньше',()=>edit(()=>{[draft.goals[i-1],draft.goals[i]]=[q,draft.goals[i-1]]}));
  earlier.disabled=!i;earlier.setAttribute('aria-label',toolLabel(q.kind)+' раньше');row.append(label,earlier);el.goalQueue.append(row)
 })
}
function renderGrid(){
 renderQueue();
 const grid=el.mapGrid;grid.style.setProperty('--cols',draft.width);grid.replaceChildren();
 for(let r=-1;r<4;r++){
  const rowTitle=document.createElement('span');rowTitle.className='axis rowAxis';rowTitle.textContent=r<0?'':String.fromCharCode(65+r);grid.append(rowTitle);
  for(let c=0;c<draft.width;c++){
   if(r<0){const col=document.createElement('span');col.className='axis';col.textContent=c+1;grid.append(col);continue}
   const tile=draft.tiles[cellKey(r,c)],b=document.createElement('button');b.type='button';b.className='gridCell';b.dataset.r=r;b.dataset.c=c;
   const labels=[];if(tile){
    b.classList.add('ground');const band=document.createElement('span');band.className='floorStrip ft'+(tile.floor==='='?'Deck':tile.floor==='.'?'Gap':tile.floor);band.textContent=floors[tile.floor][1];b.append(band);labels.push(toolLabel(tile.floor));
    const chips=document.createElement('span');chips.className='chips';
    function chip(id,text,cl){labels.push(toolLabel(id));const v=document.createElement('span');v.className=cl||'';if(text)v.textContent=text;else v.append(toolIcon(id));chips.append(v)}
    if(machineTypes.includes(tile.floor))chip(tile.floor);
    if(sameCell(draft.start,r,c))chip('start');if(sameCell(draft.exit,r,c))chip('exit');
    if(tile.enemy)chip(tile.enemy);if(tile.gear)chip('gear');
    if(draft.magnets?.some(pair=>pair.some(q=>sameCell(q,r,c))))chip('magnet');
    if(draft.links.some(l=>l[0]===c&&(l[1]===r||l[2]===r)))labels.push('Лифт');
    const k=draft.goals.findIndex(q=>sameCell(q.at,r,c));if(k>=0)chip(draft.goals[k].kind,String(k+1),'order');
    b.append(chips)
   }
   if(draft.links.some(l=>l[0]===c&&r>=l[1]&&r<=l[2]))b.classList.add('shaft');
   if(sameCell(liftStart,r,c))b.classList.add('pick');
   b.setAttribute('aria-label',String.fromCharCode(65+r)+(c+1)+' '+labels.join(', '));grid.append(b);
  }
 }
 el.addCols.disabled=draft.width>=96;el.undoTile.disabled=!undoStack.length;el.redoTile.disabled=!redoStack.length;
}
function edit(fn){
 const prev=JSON.stringify(draft);fn();const next=JSON.stringify(draft);
 if(next!==prev){undoStack.push(prev);if(undoStack.length>70)undoStack.shift();redoStack=[]}
 renderGrid();return next===persisted||storeDraft()
}
function travelHistory(src,dst){
 if(!src.length)return;dst.push(JSON.stringify(draft));draft=JSON.parse(src.pop());liftStart=null;el.mapName.value=draft.name;el.theme.value=draft.bg;renderGrid();note(hint());storeDraft()
}
function clearObjects(r,c,tile){
 if(sameCell(draft.start,r,c))draft.start=null;if(sameCell(draft.exit,r,c))draft.exit=null;
 draft.links=draft.links.filter(l=>l[0]!==c||(l[1]!==r&&l[2]!==r));
 if(draft.magnets)draft.magnets=draft.magnets.filter(pair=>!pair.some(q=>sameCell(q,r,c)));
 delete tile.enemy;delete tile.gear
}
function place(r,c){
 const at=[r,c],key=cellKey(r,c);
 if((brush==='lift'||brush==='magnet')&&!liftStart){liftStart=at;renderGrid();note(hint());return}
 if(brush==='magnet'&&(c===liftStart[1]||draft.magnets?.some(pair=>pair.some(q=>sameCell(q,r,c)||sameCell(q,...liftStart))))){note('Шине нужны две свободные клеммы в разных столбцах.');return}
 let ends=null;
 if(brush==='lift'){
  if(sameCell(liftStart,r,c)){liftStart=null;renderGrid();note(hint());return}
  if(liftStart[1]!==c){note('Оба конца лифта должны быть в одном столбце.');return}
  ends=[Math.min(liftStart[0],r),Math.max(liftStart[0],r)];
  if(draft.links.some(l=>l[0]===c&&l[1]<=ends[1]&&l[2]>=ends[0])){liftStart=null;renderGrid();note('Здесь уже есть шахта. Выбери соседний столбец.');return}
 }
 note(hint());
 edit(()=>{
  if(['erase','removeObject','removeGoal'].includes(brush)){
   const t=draft.tiles[key];if(!t)return;
   if(brush!=='removeGoal')clearObjects(r,c,t);
   if(brush!=='removeObject')draft.goals=draft.goals.filter(q=>!sameCell(q.at,r,c));
   if(brush==='erase')delete draft.tiles[key];return
  }
  const tile=draft.tiles[key]||={floor:'.'};
  if(floors[brush])tile.floor=brush;
  else if(brush==='start'||brush==='exit')draft[brush]=at;
  else if(enemyBrushes.includes(brush))tile.enemy=brush;
  else if(brush==='gear')tile.gear=true;
  else if(brush==='magnet'){
   draft.tiles[cellKey(...liftStart)]||={floor:'.'};(draft.magnets||=[]).push([liftStart,at]);liftStart=null;note('Клеммы соединены.')
  }else if(brush==='lift'){
   draft.tiles[cellKey(...liftStart)]||={floor:'.'};draft.links.push([c,...ends,0]);liftStart=null;note('Лифт соединяет палубы.')
  }else if(goalTools[brush]){
   const other=draft.goals.find(q=>sameCell(q.at,r,c));if(other)other.kind=brush;else draft.goals.push({kind:brush,at});
   note('Цель '+(draft.goals.findIndex(q=>sameCell(q.at,r,c))+1)+' · '+toolLabel(brush))
  }
 })
}
function compileDraft(m){
 const rows=Array.from({length:4},(_,r)=>Array.from({length:m.width},(_,c)=>m.tiles[cellKey(r,c)]?.floor||' ').join(''));
 return {name:titleOf(m),bg:m.bg,start:m.start,exit:m.exit,rows,links:m.links,magnets:m.magnets||[],entities:m.tiles,
 beats:m.goals.map(q=>[q.kind,...q.at,goalTools[q.kind][1],toolLabel(q.kind),null]),out:null}
}
function playDraft(){
 const issue=problem(draft);if(issue){note(issue);return false}
 clearHeld();particles.length=0;audioReady();sector(chapters.length,false,compileDraft(draft));lastLevel=-1;show();return true
}
el.workshop.onclick=openLibrary;el.leaveLibrary.onclick=()=>{mode='menu';show()};
el.newMap.onclick=()=>{const m=makeDraft();m.name+=' '+(readMaps().length+1);openEditor(m);persisted='';storeDraft()};
el.toLibrary.onclick=openLibrary;el.saveMap.onclick=()=>{if(storeDraft())openLibrary()};el.testMap.onclick=playDraft;el.editReturn.onclick=()=>openEditor();
el.mapGrid.onclick=e=>{const b=e.target.closest('.gridCell');if(b)place(Number(b.dataset.r),Number(b.dataset.c))};
el.mapName.onchange=()=>{const name=el.mapName.value.trim()||'Мой отсек';el.mapName.value=name;edit(()=>draft.name=name)};
themes.forEach((t,i)=>el.theme.add(new Option(t,i)));el.theme.onchange=()=>edit(()=>draft.bg=Number(el.theme.value));
el.addCols.onclick=()=>{if(draft.width<96){edit(()=>draft.width=Math.min(96,draft.width+4));el.gridScroll.scrollLeft=el.gridScroll.scrollWidth}};
el.undoTile.onclick=()=>travelHistory(undoStack,redoStack);el.redoTile.onclick=()=>travelHistory(redoStack,undoStack);
