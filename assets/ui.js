const $=s=>document.querySelector(s),el={};for(const a of document.querySelectorAll('[id]'))el[a.id]=a;
const buttons=[...document.querySelectorAll('[data-key]')],held=new Map();
function clearHeld(){held.clear();keys.clear();buttons.forEach(b=>b.classList.remove('held'))}
function timeText(s){s=Math.floor(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function set(el,text){if(el.textContent!==text)el.textContent=text}
function show(){
 el.library.hidden=mode!=='library';el.editor.hidden=mode!=='editor';
 if(mode==='film')filmPauseUI();
 el.atlas.hidden=mode!=='atlas';el.cinema.hidden=mode!=='film';el.cover.hidden=mode!=='menu';el.selection.hidden=mode!=='map';el.game.hidden=!['play','pause','win'].includes(mode);el.dialog.hidden=!['pause','win'].includes(mode);
 if(mode==='menu'){el.start.textContent=saved.slot?'Продолжить рейс':'Начать рейс';el.mission.textContent=saved.slot?'Продолжить с палубы · '+chapters[saved.slot.level].name:'Диану увели. Кот остался на борту.'}
 if(mode==='map'){el.cards.replaceChildren();chapters.forEach((s,i)=>{let b=document.createElement('button'),a=document.createElement('span'),c=document.createElement('small');b.className='card';b.style.backgroundImage='linear-gradient(0deg,#101c23 0%, transparent 95%),url(scene'+i+'.jpg)';b.disabled=i>saved.unlocked;a.textContent=chapters[i].name;let best=saved.records[i];c.textContent=b.disabled?'Закрыт':best?'⚙ '+best.cells+'/'+(s.rows.join('').split('*').length-1+(s.bonus?.length||0))+' · '+(best.time?timeText(best.time):'Пройдено в 0.6'):'Доступен';b.append(a,c);b.onclick=()=>begin(i,saved.slot?.level===i);el.cards.append(b)})}
 if(mode==='play'){set(el.name,chapter().name);set(el.number,customChapter?'СВОЯ КАРТА':'ОТСЕК 0'+(level+1)+' / 05');buttons.find(b=>b.dataset.key==='dash').hidden=level<3}
 if(mode==='win'||mode==='pause'){
 let win=mode==='win';el.dialog.classList.toggle('finale',win&&level===4);el.retry.hidden=win;el.retry.textContent='Отсек заново';el.home.textContent=customChapter?'Мои карты':'В меню';el.overline.textContent=customChapter?customChapter.name:'ОТСЕК 0'+(level+1)+' / '+chapters[level].name.toUpperCase();
 el.dialogTitle.textContent=win?(level===4?'Рейс окончен':'Шлюз открыт'):'Пауза';
 el.details.textContent=win?'Время '+timeText(elapsed)+' · Возвраты '+life:objective().name;
 el.editReturn.hidden=!customChapter;el.next.textContent=win&&customChapter?'Ещё раз':win?(level===4?'К маршруту':'Следующий отсек'):'Продолжить'}
}
function begin(i,load){
 clearHeld();particles.length=0;audioReady();const continuing=load&&saved.slot?.level===i&&saved.slot?.time>0;
 sector(i,load);lastLevel=-1;show();if(!continuing)enterFilm(chapters[i].intro)
}
function pauseGame(){if(mode==='film'){filmPaused=true;filmPauseUI();return}if(mode==='play'){savePoint();mode='pause';clearHeld();show()}}
function filmPauseUI(){el.skip.textContent=filmPaused?'Продолжить':'Пропустить'}
function backGame(){if(mode==='editor'){openLibrary();return false}if(customChapter&&['pause','win'].includes(mode)){openLibrary();return false}if(mode==='film'){endFilm();return false}if(mode==='play'){pauseGame();return false}if(mode==='atlas'){mode='play';show();return false}if(mode==='menu')return true;mode='menu';clearHeld();show();return false}
el.skip.onclick=()=>{if(filmPaused){filmPaused=false;filmPauseUI()}else endFilm()};
el.zoomchart.onclick=()=>{closeRange=!closeRange;el.zoomchart.textContent=closeRange?'Весь отсек':'Крупнее';drawMap()};el.chartBtn.onclick=()=>{if(mode==='play'){clearHeld();mode='atlas';show();drawMap()}};el.closechart.onclick=()=>{mode='play';show()};el.start.onclick=()=>begin(saved.slot?.level||0,true);
el.map.onclick=()=>{mode='map';show()};el.closemap.onclick=()=>{mode='menu';show()};el.home.onclick=()=>{if(customChapter)openLibrary();else el.closemap.click()};
el.retry.onclick=()=>customChapter?playDraft():begin(level,false);el.pause.onclick=pauseGame;el.next.onclick=()=>{if(mode==='win'){if(customChapter){playDraft();return}if(level<4)begin(level+1,false);else{mode='map';show()}}else{mode='play';show()}};
function hold(id,k){if(mode!=='play'||held.has(id))return;held.set(id,k);press(k);if(k==='fire'&&flash===.14)tone('fire');if(k==='act'&&climb)tone('lift');buttons.find(b=>b.dataset.key===k)?.classList.add('held');if(mode==='win'){clearHeld();show()}}
function release(id){let k=held.get(id);held.delete(id);if(![...held.values()].includes(k)){keys.delete(k);buttons.find(b=>b.dataset.key===k)?.classList.remove('held')}}
for(const b of buttons){b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);hold(e.pointerId,b.dataset.key)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>release(e.pointerId)}
const bindings={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'jump',ArrowUp:'jump',KeyE:'act',KeyF:'fire',ShiftLeft:'dash',KeyX:'dash'};
onkeydown=e=>{if(e.code==='Escape'&&!e.repeat){if(mode==='pause'){mode='play';show()}else backGame()}else if(bindings[e.code]&&mode==='play'){e.preventDefault();if(!e.repeat)hold(e.code,bindings[e.code])}};onkeyup=e=>release(e.code);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseGame()});onblur=pauseGame;
function hud(){
 const m=marks[beat],l=atLift(),at=near(ride)?ride.type:'';
 set(el.power,Math.floor(energy)+'%');el.battery.style.width=energy+'%';
 set(el.shell,String(hp));el.shell.setAttribute('aria-label','Обшивка '+hp+' из 3');set(el.relayCount,concealed?'Тень':alertTime>0?'Тревога':boss?.active?'Дупликат '+boss.hp:'');el.gears.hidden=true;
 el.track.style.width=100*beat/Math.max(1,marks.length-1)+'%';
 const action=m&&beside(m.x,m.y)?m.verb:l?(p.y===(Math.max(l.a.y,l.b.y))?'Вверх':'Вниз'):at==='C'?'Заряд':at==='K'?'Отразить':'Лапа';
 set(buttons.find(b=>b.dataset.key==='act'),action);el.notice.textContent=tipTime>0?tip:'';
}
function events(){
 if(!missionEvent)return;const id=missionEvent;missionEvent=null;
 if(!enterFilm(id,mode==='win'?'win':'play')&&mode==='win')show()
}
let previous=0,acc=0;function frame(now){
 const dt=Math.min(.067,(now-(previous||now))/1000);previous=now;
 if(mode==='film'){advanceFilm(dt);acc=0}
 else if(mode==='play'){acc+=dt;while(acc>=1/120&&mode==='play'&&!missionEvent){const oldRide=ride,oldLife=life;tick(1/120);if(life!==oldLife||!oldRide&&ride)burst(p.x,p.y-1,'#ccc8ab',life!==oldLife?12:6);acc-=1/120}paint(dt);hud();events()}
 else {acc=0;events()}
 requestAnimationFrame(frame)
}show();requestAnimationFrame(frame);
