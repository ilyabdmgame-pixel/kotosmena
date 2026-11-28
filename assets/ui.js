const $=s=>document.querySelector(s),el={};for(const a of document.querySelectorAll('[id]'))el[a.id]=a;
const buttons=[...document.querySelectorAll('[data-key]')],held=new Map();
function clearHeld(){held.clear();keys.clear();buttons.forEach(b=>b.classList.remove('held'))}
function timeText(s){s=Math.floor(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function set(el,text){if(el.textContent!==text)el.textContent=text}
function show(){
 syncScore();
 el.library.hidden=mode!=='library';el.editor.hidden=mode!=='editor';
 el.soundroom.hidden=mode!=='settings';el.journal.hidden=mode!=='journal';
 if(mode==='film')filmPauseUI();
 el.atlas.hidden=mode!=='atlas';el.cinema.hidden=mode!=='film';el.cover.hidden=mode!=='menu';el.selection.hidden=mode!=='map';el.game.hidden=!['play','pause','win'].includes(mode);el.dialog.hidden=!['pause','win'].includes(mode);
 if(mode==='menu'){el.start.textContent=saved.slot?'Продолжить рейс':'Начать рейс';el.mission.textContent=saved.slot?'Продолжить с палубы · '+chapters[saved.slot.level].name:'Диану увели. Кот остался на борту.'}
 if(mode==='map'){el.cards.replaceChildren();chapters.forEach((s,i)=>{let b=document.createElement('button'),a=document.createElement('span'),c=document.createElement('small');b.className='card';b.style.backgroundImage='linear-gradient(0deg,#101c23 0%, transparent 95%),url(deck-'+i+'.jpg)';b.disabled=i>saved.unlocked;a.textContent=chapters[i].name;let best=saved.records[i];c.textContent=b.disabled?'Закрыт':best?'⚙ '+best.cells+'/'+(s.gears??best.total??best.cells)+' · '+(best.time?timeText(best.time):'Пройдено'):'Доступен';b.append(a,c);b.onclick=()=>begin(i,saved.slot?.level===i);el.cards.append(b)})}
 if(mode==='play'){set(el.name,chapter().name);set(el.number,customChapter?'СВОЯ КАРТА':'ОТСЕК '+String(level+1).padStart(2,'0')+' / 10');buttons.find(b=>b.dataset.key==='dash').hidden=level<3}
 if(mode==='win'||mode==='pause'){
 let win=mode==='win';el.dialog.classList.toggle('finale',win&&finale());el.retry.hidden=win;el.retry.textContent='Отсек заново';el.home.textContent=customChapter?'Мои карты':'В меню';el.overline.textContent=customChapter?customChapter.name:'ОТСЕК '+String(level+1).padStart(2,'0')+' / '+chapters[level].name.toUpperCase();
 el.dialogTitle.textContent=win?(finale()?'Рейс окончен':'Шлюз открыт'):'Пауза';
 el.details.textContent=win?'Время '+timeText(elapsed)+' · Возвраты '+life:objective().name;
 el.pauseSettings.hidden=win;el.clueBook.hidden=!!customChapter;
 if(!customChapter&&!win&&beat>0)el.details.textContent=marks[Math.min(beat,marks.length)-1].line+'\n'+objective().name;
 if(win){
  const gears=world.filter(s=>s.cell);
  if(gears.length)el.details.textContent+=' · Шестерни '+gears.filter(s=>s.taken).length+'/'+gears.length;
  if(!customChapter&&finale())el.details.textContent='Диана в безопасности. Эфир свободен.\n'+el.details.textContent
 }
 el.editReturn.hidden=!customChapter;el.next.textContent=win&&customChapter?'Ещё раз':win?(finale()?'К маршруту':'Следующий отсек'):'Продолжить'}
}
let beforeBook='pause';
el.clueBook.onclick=()=>{beforeBook=mode;mode='journal';el.logEntries.replaceChildren();
 for(let i=0;i<=level;i++){const count=i===level?beat:saved.records[i]?chapters[i].beats.length:0;
  if(!count)continue;const title=document.createElement('h3');title.textContent=chapters[i].name;el.logEntries.append(title);
  for(const clue of chapters[i].beats.slice(0,count)){const p=document.createElement('p');p.textContent=clue[4];el.logEntries.append(p)}
 }
 if(!el.logEntries.childElementCount)el.logEntries.textContent='Диану увели. Найди её сумку в трюме.';
 show();el.logEntries.scrollTop=el.logEntries.scrollHeight};
el.closeBook.onclick=()=>{mode=beforeBook;show()};
let settingsFrom='menu';
function openSettings(){settingsFrom=mode;mode='settings';audioReady();
 for(const group of ['music','fx']){
  el[group+'Volume'].value=mix[group];el[group+'Value'].value=mix[group]+'%'
 }
 show();el.closeSettings.focus()}
function closeSettings(){mode=settingsFrom;show();(mode==='pause'?el.pauseSettings:el.menuSettings).focus()}
el.menuSettings.onclick=el.pauseSettings.onclick=openSettings;el.closeSettings.onclick=closeSettings;
for(const group of ['music','fx']){
 const slider=el[group+'Volume'];slider.oninput=()=>{changeVolume(group,slider.value);el[group+'Value'].value=mix[group]+'%'};
 if(group==='fx')slider.onchange=()=>tone('gear')
}
function begin(i,load){
 clearHeld();particles.length=0;audioReady();const continuing=load&&saved.slot?.level===i&&saved.slot?.time>0;
 sector(i,load);lastLevel=-1;show();if(!continuing)enterFilm('open-'+i)
}
function pauseGame(){silenceCues();if(mode==='film'){filmPaused=true;filmPauseUI();return}if(mode==='play'){savePoint();mode='pause';clearHeld();show()}}
function filmPauseUI(){syncScore();el.skip.textContent=filmPaused?'Продолжить':'Пропустить'}
function backGame(){if(mode==='journal'){el.closeBook.click();return false}if(mode==='settings'){closeSettings();return false}if(mode==='editor'){openLibrary();return false}if(customChapter&&['pause','win'].includes(mode)){openLibrary();return false}if(mode==='film'){endFilm();return false}if(mode==='play'){pauseGame();return false}if(mode==='atlas'){mode='play';show();return false}if(mode==='menu')return true;mode='menu';clearHeld();show();return false}
el.skip.onclick=()=>{if(filmPaused){filmPaused=false;filmPauseUI()}else endFilm()};
el.zoomchart.onclick=()=>{closeRange=!closeRange;el.zoomchart.textContent=closeRange?'Весь отсек':'Крупнее';drawMap()};el.chartBtn.onclick=()=>{if(mode==='play'){clearHeld();mode='atlas';show();drawMap()}};el.closechart.onclick=()=>{mode='play';show()};el.start.onclick=()=>begin(saved.slot?.level||0,true);
el.map.onclick=()=>{mode='map';show()};el.closemap.onclick=()=>{mode='menu';show()};el.home.onclick=()=>{if(customChapter)openLibrary();else el.closemap.click()};
el.retry.onclick=()=>customChapter?playDraft():begin(level,false);el.pause.onclick=pauseGame;el.next.onclick=()=>{if(mode==='win'){if(customChapter){playDraft();return}if(!finale())begin(level+1,false);else{mode='map';show()}}else{mode='play';show()}};
function hold(id,k){if(mode!=='play'||held.has(id))return;held.set(id,k);press(k);buttons.find(b=>b.dataset.key===k)?.classList.add('held');if(mode==='win'){clearHeld();show()}}
function release(id){let k=held.get(id);held.delete(id);if(![...held.values()].includes(k)){keys.delete(k);buttons.find(b=>b.dataset.key===k)?.classList.remove('held')}}
for(const b of buttons){b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);hold(e.pointerId,b.dataset.key)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>release(e.pointerId)}
const bindings={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',ArrowUp:'jump',KeyE:'act',KeyF:'fire',ShiftLeft:'dash',KeyX:'dash'};
onkeydown=e=>{if(e.code==='Escape'&&!e.repeat){if(mode==='pause'){mode='play';show()}else backGame()}else if(bindings[e.code]&&mode==='play'){e.preventDefault();if(!e.repeat)hold(e.code,bindings[e.code])}};onkeyup=e=>release(e.code);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()});onblur=pauseGame;
function hud(){
 set(el.goalLine,(finale()&&beat===chapter().beats.length?Math.ceil(escapeTime)+' с · ':'')+objective().name);
 const m=marks[beat],l=atLift(),at=near(ride)?ride.type:'';
 set(el.power,Math.floor(energy)+'%');el.battery.style.width=energy+'%';
 set(el.shell,String(hp));if(el.shell.dataset.hp!==String(hp)){el.shell.dataset.hp=hp;el.shell.setAttribute('aria-label','Обшивка '+hp+' из 3')}set(el.relayCount,concealed?'Тень':alertTime>0?'Тревога':boss?.active?'Дупликат '+boss.hp:'');el.gears.hidden=true;
 el.track.style.width=100*beat/Math.max(1,marks.length-1)+'%';
 const action=m&&beside(m.x,m.y)?m.verb:nearRail()?'Магнит':l?(p.y===(Math.max(l.a.y,l.b.y))?'Вверх':'Вниз'):at==='C'?'Заряд':at==='K'?'Отразить':'Лапа';
 set(buttons.find(b=>b.dataset.key==='act'),action);const tutorial=railRide?'По шине — стрелками · Прыжок — отпустить':nearRail()?'Лапа — сцепиться с шиной':ride?.type==='S'?'Прыжок — оттолкнуться от пружины':ride?.trick==='double'?'Нажми прыжок ещё раз в воздухе':ride?.trick==='dash'?'Прыжок, затем рывок над провалом':'';
 set(el.notice,tipTime>0?tip:tutorial);
}
function events(){
 if(!missionEvent)return;const id=missionEvent;missionEvent=null;
 if(!enterFilm(id,mode==='win'?'win':'play')&&mode==='win')show()
}
let previous=0,acc=0;function frame(now){
 const dt=Math.min(.067,(now-(previous||now))/1000);previous=now;
 if(mode==='film'){advanceFilm(dt);acc=0}
 else if(mode==='play'){watchCadence(dt);acc+=dt;while(acc>=1/120&&mode==='play'&&!missionEvent){const oldRide=ride,oldLife=life;tick(1/120);if(life!==oldLife||!oldRide&&ride)burst(p.x,p.y-1,'#ccc8ab',life!==oldLife?12:6);acc-=1/120}if(wanted!==desiredRecord())syncScore();paint(dt);hud();events()}
 else {acc=0;events()}
 requestAnimationFrame(frame)
}show();requestAnimationFrame(frame);
