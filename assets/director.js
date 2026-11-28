// Each painted shot has an optical move anchored on the subject's eyeline.
const take=(plate,time,x=.5,y=.5,start=1,end=1.06,line='',sound='')=>({plate,time,x,y,start,end,line,sound});
const reels={
 abduct:[take('capture',1.95,.39,.62,1,1.07,'','alarm'),take('abduction',1.7,.57,.56,1.03,1),take('sleep',1.3,.55,.59,1,1.08,'','key'),take('wake',1.85,.42,.51,1.08,1,'Диана?','bell')],
 bag:[take('bag',1.8,.63,.51,1,1.09,'','key')],archive:[take('archive',2.3,.63,.46,1,1.08,'«Я отказываюсь от мира».','false')],
 gram:[take('gram',1.65,.68,.58,1,1.08,'','false')],voice:[take('voice',2.4,.4,.4,1.04,1.1,'«Ищи их печать».','true')],
 forge:[take('forge',2.1,.83,.42,1.73,1.59,'','press')],cool:[take('cool',1.6,.64,.45,1.02,1.09,'','hiss')],
 stamp:[take('stamp',1.6,.58,.62,1,1.09,'','press')],cell:[take('cell',2.1,.57,.45,1,1.07,'Поймай.','key')],
 brake:[take('brake',1.6,.98,.75,1.96,2.06,'','press')],rescue:[take('rescue',2.6,.57,.51,1.06,1,'Теперь — к микрофону.','true')],
 bridge:[take('bridge',2.3,.54,.48,1,1.07,'«Я… Я…»','false')],live:[take('live',2.25,.55,.42,1.01,1.08,'Обоим флотам. Отбой.','true')],
 silence:[take('silence',1.8,.51,.55,1.06,1,'','press')],
 escape:[take('board',1.75,.57,.55,1,1.07,'','bell'),take('escape',2.05,.49,.52,1.09,1),take('reply',2.4,.57,.54,1,1.07,'Оба флота подтвердили.','true')]
};
// An establishing shot poses a question. Handling the evidence supplies the answer.
for(const [i,c] of chapters.entries()){
 const cut=c.opening.indexOf('. ')+1;
 const lines=cut>0&&cut<c.opening.length-2?[c.opening.slice(0,cut),c.opening.slice(cut+1)]:[c.opening];
 const intro=lines.map((line,k)=>take(k?c.plate:'deck:'+i,Math.max(2.6,line.length*.065),.5,.5,1,1.06,line,k?'':'switch'));
 if(i===0){intro[1]=take('abduction',3.5,.55,.55,1.02,1.06,'Пираты увели Диану. Из сумки выпал её кот.','alarm')}
 if(i===0)intro.push(take('wake',2.4,.43,.52,1.06,1,'Жопич: «Диана? А чемодан почему здесь?»','key'));
 reels['open-'+i]=intro;
 const inserts=[['proof0','bag'],['bag','proof1','archive'],['gram','proof2'],['brake','proof3'],['cool','stamp','proof4'],['brake','proof5'],['proof6','rescue','brake'],['proof3','proof7'],['proof8'],['board','bag']];
 c.beats.forEach(([id,verb,goal,plate,line],j)=>{reels['clue-'+i+'-'+j]=[take(inserts[i][j]||plate,Math.max(3.1,line.length*.069),.5,.5,1,1.055,line,id==='listen'?'true':'key')]})
}
chapters[9].out='escape';reels.escape=[take('board',2.4,.5,.52,1,1.05,'Диана: «Оба флота остановились».','bell'),take('proof9',3.4,.49,.54,1,1.055,'Жопич: «А багаж в этот раз летит в салоне».','key'),take('escape',2.8,.45,.51,1.08,1,'','true')];
reels.silence=[take('silence',3.3,.5,.5,1.02,1.07,'Дупликат сорвал микрофон. Оба флота уже слышали Диану.','press')];
const filmPlates=new Map();function plateFor(id){if(!filmPlates.has(id))filmPlates.set(id,img(id.startsWith('deck:')?'deck-'+id.slice(5)+'.jpg':'shot-'+id+'.jpg'));return filmPlates.get(id)}
let film=null,filmPaused=false,lastTone='';
function enterFilm(id,next='play'){
 if(!reels[id])return false;clearHeld();
 // Keep only the current scene's decoded paintings on a small phone.
 for(const key of filmPlates.keys())if(!reels[id].some(s=>s.plate===key))filmPlates.delete(key);
 for(const s of reels[id])plateFor(s.plate);
 film={id,next,index:0,at:0};filmPaused=false;lastTone='';mode='film';show();return true
}
function endFilm(){if(!film)return;mode=film.next;film=null;filmPaused=false;show()}
function advanceFilm(dt){
 const shots=reels[film.id],current=shots[film.index];
 if(!filmPaused&&plateFor(current.plate).naturalWidth)film.at+=dt;
 if(film.at>=current.time){
  if(film.index===shots.length-1){endFilm();return}
  if(plateFor(shots[film.index+1].plate).naturalWidth){film.index++;film.at=Math.max(0,film.at-current.time)}else film.at=current.time;
 }
 drawFilm()
}
function drawFilm(){
 const {w,h,d}=surface;
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 const s=reels[film.id][film.index],img=plateFor(s.plate),t=film.at,f=Math.min(1,t/s.time),ease=f*f*(3-2*f);
 g.setTransform(d,0,0,d,0,0);rect(0,0,w,h,'#211d20');if(!img.naturalWidth)return;
 const z=Math.min(w/1000,h/590);g.translate((w-1000*z)/2,(h-590*z)/2);g.scale(z,z);
 g.save();g.beginPath();g.rect(0,0,1000,562);g.clip();
 const zoom=s.start+(s.end-s.start)*ease;g.translate(-1000*(zoom-1)*s.x,-562*(zoom-1)*s.y);g.scale(zoom,zoom);
 g.drawImage(img,0,0,1000,562);
 if(s.plate==='abduction'){
  const u=Math.max(0,Math.min(1,(t-.13)/.9)),bounce=Math.sin((u-.75)*Math.PI*4);
  const by=u<.75?285+221*(u/.75)**2:506-18*bounce;
  g.save();g.translate(528-269*u,by);g.rotate(-.42*u+.19*Math.sin(u*Math.PI*2));cel(g,'bag',0,0,85,64,.5,.18);g.restore()
 }
 if(s.plate==='wake'){g.save();g.globalAlpha=.57*Math.max(0,1-Math.abs(f-.39)*6);cel(g,'glint',459,151,35,null,.5,.5);g.restore()}
 const space=['capture','escape'].includes(s.plate);
 g.save();for(let i=0;i<(space?9:6);i++){g.globalAlpha=.08+.16*(.5+.5*Math.sin(i+t*2));oval((i*197+23+t*(space?4:7))%1000,(i*83+58-t*3+562)%562,1.2+i%2,1.2,space?'#fff3bf':'#f2d09a')}g.restore();
 g.restore();
 if(film.index===0&&t<.15)rect(0,0,1000,562,'rgba(32,25,25,'+(1-t/.15)+')');
 if(s.line&&t>.16){g.textAlign='center';g.font='bold 22px Afisha, Georgia, serif';g.fillStyle=paper;g.fillStyle='#2e2825';g.fillRect(0,546,1000,44);g.fillStyle='#fff0ce';g.fillText(s.line,500,576,965);g.textAlign='left'}
 const key=film.id+film.index;if(lastTone!==key){lastTone=key;tone(s.sound)}
}
plateFor('capture');
