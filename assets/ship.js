const cast=Array.from({length:4},(_,i)=>img('cast'+i+'.png')),shuttle=img('shuttle.png');
function machinery(){
 const t=clock;
 g.save();g.translate(-cam*.44,-cy*.16);
 for(let u=Math.floor(cam*.44/740)*740-740;u<cam*.44+view+100;u+=740){
  g.save();g.translate(u+225,108);
  // Far ribs stay muted behind the higher-contrast gameplay layer.
  rect(-10,-650,22,1400,'#534b4870');rect(-7,-650,3,1400,'#c9ac8765');
  g.save();g.globalAlpha=.31;for(let yy=Math.floor((cy*.16-108)/130)*130;yy<cy*.16+height;yy+=130)cel(g,'rail',0,yy,19,132,.5,0);g.restore();
  egg(0,0,43,42,'#947d68',2);egg(0,0,37,36,'#444251',2);
  g.save();g.beginPath();g.ellipse(0,0,35,34,0,0,pi*2);g.clip();
  if(scenery===0||scenery===4){rect(-38,-38,76,76,'#322f4c');for(let i=0;i<12;i++)oval((i*31+t*(scenery===4?4:1.5))%88-44,Math.sin(i*4)*28,1.1,1,'#f4dfac');
   const dx=(t*7+u*.07)%125;g.translate(dx-58,Math.sin(t*.4)*6);stamp(shuttle,0,5,11)}
  else if(scenery===2){rect(-35,-35,70,70,'#704d40');cel(g,'stampHead',0,11+Math.sin(t*2.3)*13,39,84)}
  g.restore();
  if(scenery===1||scenery===3){g.save();g.rotate(t*(scenery===1?1.15:beat>=2?.37:2.4));cel(g,scenery===1?'reel':'fan',0,0,70,69,.5,.5);g.restore()}
  cel(g,'port',0,0,89,88,.5,.5);g.restore()
 }g.restore()
}
function drawLift(l){
 const x=l.x,top=Math.min(l.a.y,l.b.y),bottom=Math.max(l.a.y,l.b.y),on=beat>=l.unlock;
 if(!l.trackArt&&book.naturalWidth){
  const buffer=document.createElement('canvas');buffer.width=50;buffer.height=Math.ceil((bottom-top)*1.4);const ctx=buffer.getContext('2d');
  const n=Math.ceil((bottom-top)/75),h=buffer.height/n;
  for(let i=0;i<n;i++)cel(ctx,'rail',25,i*h,48,h+1,.5,0);l.trackArt=buffer
 }
 if(l.trackArt)g.drawImage(l.trackArt,x-18,top,36,bottom-top);
 for(const y of [top,bottom]){cel(g,'track',x,y+6,76,11);egg(x+32,y-12,4,4,on?'#b2cb93':'#cc775e',1)}
 cel(g,'lift',x,l.carY+3,69,66)
}
function dressing(s){
 if(s.type==='K'){stamp(props[1],s.x+s.w*.47,s.y,48);return}
 if(s.drop){
  const from=world[s.i-1],xx=s.x+s.w/2,top=from.y-16;
  for(let yy=top;yy<s.y-35;yy+=94){cel(g,'rail',xx+44,yy+92,17,96);g.save();g.globalAlpha=.8;g.textAlign='center';words('↓',xx,yy+20,21,paper);g.restore()}
 }
 if(s.trick){g.save();g.textAlign='center';const sx=s.x+s.w*(s.dir>0?.78:.22);
  cel(g,'lamp',sx,s.y,30,54);round(sx-26,s.y-65,52,18,4,'#f4d69e');words(s.trick==='dash'?'Рывок':'×2',sx,s.y-51,13,ink);g.restore()}
 if(s.col==null)return;let x=s.x+20,y=s.y;
 if(s.col%3===0)cel(g,'girder',x+22,y+9,68,40,.5,0);
 if((s.col+s.tier)%4===1)cel(g,'crate',x+9,y,28,25);
 if((s.col+s.tier)%5===2)cel(g,'lamp',x,y,27,55)
}
function objectArt(id,x,y,size=1,t=clock,done=false){
 const widths={rack:52,bag:50,key:35,tiara:43,seal:37,wax:32,quartz:25,gram:63,listen:63,mic:33,live:33,valve:48,brake:48};
 if(widths[id]){const sprite={listen:'gram',live:'mic',brake:'valve'}[id]||id;cel(g,sprite,x,y,widths[id]*size,null);return}
 if(id==='latch'){cel(g,'gantry',x,y,53*size,72*size);cel(g,'stampHead',x,y-(done?8:15+3*Math.sin(t*4))*size,24*size,38*size);egg(x,y-60*size,5*size,5*size,done?'#a5bb8f':'#db8eab',1)}
 if(id==='rescue'){cel(g,'jail',x,y,72*size,84*size);if(!done){stamp(cast[0],x+5*size,y,66*size);cel(g,'bars',x+5*size,y,43*size,76*size)}}
 if(id==='exit')stamp(finale()?shuttle:props[2],x,y,(finale()?85:80)*size)
}
const portable=new Set(['bag','key','wax','seal','tiara','quartz']);
function landmark(m,i){
 if(['live','mic','listen','gram'].includes(m.id)&&i<beat){
  cel(g,'reel',m.x-19,m.y-16,19,19,.5,.5);const pulse=clock*1.3%1;
  g.save();g.globalAlpha=(1-pulse)*.65;g.strokeStyle='#e8c06d';g.lineWidth=2;g.beginPath();g.arc(m.x,m.y-48,7+pulse*29,-2.75,-.4);g.stroke();g.restore()
 }
 if(!customChapter&&i>beat&&beside(m.x,m.y,79)&&(m.id==='wax'||m.id==='rescue')){
  g.save();g.textAlign='center';const label=m.id==='wax'?'Нужен почтовый ключ':'Нужна диадема';
  round(m.x-74,m.y-96,148,20,6,'#f6deb2');words(label,m.x,m.y-81,13,ink);g.restore()
 }
 if(m.id==='wax'){objectArt('rack',m.x-18,m.y);if(i!==beat)return}
 if((i<beat&&portable.has(m.id))||(i>beat&&['key','seal'].includes(m.id)))return;
 if(m.id==='exit'&&!finale()&&beat<marks.length-1){stamp(props[2],m.x,m.y,80);line(m.x-23,m.y-45,m.x+24,m.y-28,4,'#a76c57');return}
 if(m.id==='listen'&&beat>i)objectArt('wax',m.x-18,m.y-15,.65);
 objectArt(m.id,m.x,m.y-(m.id==='wax'?12:0),1,clock,i<beat);
 if(i===beat&&objective()===m){let y=m.y-(m.id==='rescue'||m.id==='exit'?98:75)+Math.sin(clock*3)*2;
  poly([[m.x-4,y],[m.x,y-6],[m.x+4,y],[m.x,y+6]],'#ffe8a7')}
}
function drawCast(){
 const trail=companion[0];if(trail)stamp(cast[0],trail.x-18*trail.face,trail.y,75,trail.face<0);
 for(const e of guards){
  if(Math.abs(e.x-cam-view/2)>view*.65+180)continue;
  let x=e.crate,y=e.s.y;cel(g,'crate',x,y,52,47);
  if(!e.disabled)poly([[e.x,e.y-28],[e.x+e.face*204,e.y-77],[e.x+e.face*204,e.y-4]],e.sense>.55?'#ee75654d':'#ffdf8e33');
  if(e.s.guard==='sentry'){
   g.save();g.translate(e.x,e.y);g.scale(e.face,1);cel(g,'tur',0,0,54,e.disabled?28:44);g.restore();
  }else stamp(cast[1],e.x,e.y,e.disabled?34:60+Math.sin(clock*7)*1.6,e.face<0)
 }
 if(boss&&boss.hp>0){bossTargets().forEach((x,i)=>{if(!i&&boss.hp<=2)return;
  const h=i?97:68;stamp(cast[i+2],x,boss.s.y+Math.sin(clock*4)*(i?2:6),h,i===1);
  if(i===boss.weak)objectArt('tiara',x,boss.s.y-h-3,.66);
  if(boss.active&&boss.cool<.55&&i===(boss.hp<=2?1:(boss.beat+1)%2))glow(x,boss.s.y-34,37,'#ffc97c66')})}
}
function drawBolts(){
 for(const b of bolts){g.save();g.translate(b.x,b.y);if(b.vy)g.rotate(Math.atan2(b.vy,b.v));else g.scale(Math.sign(b.v),1);if(b.enemy){oval(0,0,7,3.5,'#ffd582')}else{rect(-9,-2,8,4,'#e8ba85');shape('M -2 -3 L 6 -3 9 -1 5 3 -2 3 Z','#f483a6',ink,1)}g.restore()}
 if(flash>.025){const a=forehead();g.save();g.translate(a.x,a.y);g.scale(-face,1);cel(g,'muzzle',0,0,22,10,.67,.5);g.restore()}
 for(const w of waves){g.save();g.translate(w.x,w.y);shape('M -15 0 l 8 -12 2 5 6 -18 2 17 8 -2 -6 10 Z','#ffc77a');g.restore()}
}
let closeRange=false;
function drawMap(){
 const c=el.mapCanvas,ctx=c.getContext('2d');c.width=1040;c.height=280;let span=closeRange?Math.min(1500,length):length,origin=Math.max(0,Math.min(length-span,p.x-span*.5));
 const ceiling=Math.min(...world.map(s=>s.y),...rails.map(r=>r.roof))-48,floor=Math.max(...world.map(s=>s.y))+60;
 const x=u=>16+(u-origin)/span*1008,y=v=>15+(v-ceiling)/(floor-ceiling)*250;ctx.fillStyle='#303338';ctx.fillRect(0,0,c.width,c.height);
 for(const s of world){ctx.fillStyle='#adc1ad';ctx.fillRect(x(s.x),y(s.y),s.w/span*1008,4)}
 for(const l of lifts){ctx.strokeStyle=beat>=l.unlock?'#e5bd72':'#7f7462';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x(l.x),y(l.a.y));ctx.lineTo(x(l.x),y(l.b.y));ctx.stroke()}
 for(const r of rails){ctx.strokeStyle='#80e7d7';ctx.lineWidth=3;ctx.beginPath();r.points.forEach(([u,v],i)=>i?ctx.lineTo(x(u),y(v)):ctx.moveTo(x(u),y(v)));ctx.stroke()}
 const goal=objective(),stops=waypoints(goal);
 ctx.strokeStyle='#f1bd67';ctx.lineWidth=2;ctx.setLineDash([5,6]);ctx.beginPath();ctx.moveTo(x(p.x),y(p.y)-8);
 for(const stop of stops)ctx.lineTo(x(stop.x),y(stop.y)-8);
 ctx.stroke();ctx.setLineDash([]);
 const gx=x(goal.x),gy=y(goal.y)-8;ctx.fillStyle='#ffce6d';ctx.beginPath();ctx.moveTo(gx,gy-8);ctx.lineTo(gx+7,gy);ctx.lineTo(gx,gy+8);ctx.lineTo(gx-7,gy);ctx.closePath();ctx.fill();
 ctx.fillStyle='#f288a3';ctx.beginPath();ctx.arc(x(p.x),y(p.y)-8,6,0,pi*2);ctx.fill();
 el.chartTitle.textContent=chapter().name;el.legend.textContent='● Кот     ◆ '+objective().name
}

// Resolve travel between decks through the currently powered lift stops.
// A lift can always bring a player who dropped onto its far landing back.
function waypoints(goal){
 const deck=climb?.dest||ride||world.reduce((a,b)=>Math.abs(b.x+b.w/2-p.x)+2*Math.abs(b.y-p.y)<Math.abs(a.x+a.w/2-p.x)+2*Math.abs(a.y-p.y)?b:a);
 if(customChapter)return draftWaypoints(deck,goal);
 const end=goal.s.i,start=deck.optional?world.reduce((a,b)=>!b.optional&&Math.abs(b.x-deck.x)<Math.abs(a.x-deck.x)?b:a,world[0]).i:deck.i;
 const shortcut=lifts.find(l=>l.shortcut&&beat>=l.unlock);
 if(shortcut&&(start===0&&end>=shortcut.b.i||end===0&&start>0&&Math.abs(shortcut.b.i-start)<start)){
  const there=start===0?shortcut.a:shortcut.b,other=there===shortcut.a?shortcut.b:shortcut.a;
  const steps=[];for(let i=start;i!==there.i;i+=Math.sign(there.i-start))steps.push({x:world[i].x+world[i].w/2,y:world[i].y});
  steps.push({x:shortcut.x,y:there.y},{x:shortcut.x,y:other.y});
  for(let i=other.i;i!==end;i+=Math.sign(end-i))steps.push({x:world[i].x+world[i].w/2,y:world[i].y});
  return [...steps,goal]
 }
 const sign=Math.sign(end-start),stops=[];
 for(let i=start;sign&&i!==end;i+=sign){
  const s=world[i],d=world[i+sign],r=rails.find(q=>(q.a===s&&q.b===d)||(q.b===s&&q.a===d));
  if(r){for(const [x,y] of (s===r.a?r.points:r.points.slice().reverse()))stops.push({x,y})}
  else stops.push({x:s.x+s.w/2,y:s.y})
 }
 return [...stops,goal]
}

// Work with actual platforms on authored maps. Empty columns break a walkway.
function draftWaypoints(start,goal){
 const queue=[start],previous=new Map([[start,null]]);
 for(let i=0;i<queue.length;i++){
  const s=queue[i];if(s===goal.s)break;
  function add(dest,steps){if(dest&&!previous.has(dest)){previous.set(dest,{from:s,steps});queue.push(dest)}}
  for(const dir of [-1,1]){const col=s.col+dir,across=tileAt(s.tier,col);
   if(across){add(across,[{x:across.x+across.w/2,y:across.y}]);continue}
   for(let r=s.tier+1;r<deckY.length;r++){const below=tileAt(r,col);if(below){add(below,[{x:below.x+below.w/2,y:below.y}]);break}}
  }
  for(const r of rails){const other=r.a===s?r.b:r.b===s?r.a:null;if(other){const points=s===r.a?r.points:r.points.slice().reverse();add(other,points.map(([x,y])=>({x,y}))) }}
  for(const l of lifts){const d=l.a===s?l.b:l.b===s?l.a:null;if(d)add(d,[{x:l.x,y:s.y},{x:l.x,y:d.y}])}
 }
 if(!previous.has(goal.s))return [];
 const parts=[[goal]];for(let v=goal.s;previous.get(v);v=previous.get(v).from)parts.push(previous.get(v).steps);
 return parts.reverse().flat()
}

const mechanicArt=[0,1,2,3].map(i=>img('prop-'+i+'.png'));
function drawMagnet(r){
 if(Math.max(r.start,r.stop)<cam-70||Math.min(r.start,r.stop)>cam+view+70)return;
 const active=beat>=r.unlock,rail=mechanicArt[0];
 for(let i=0;i<3;i++){
  const [a,b]=r.points.slice(i,i+2),dx=b[0]-a[0],dy=b[1]-a[1],len=r.lengths[i],n=Math.ceil(len/84);
  g.save();g.translate(a[0],a[1]);g.rotate(Math.atan2(dy,dx));g.globalAlpha=active?1:.48;
  if(rail.naturalWidth)for(let j=0;j<n;j++)g.drawImage(rail,j*len/n,-5,len/n+1,12);
  if(active){const pos=(clock*96+i*13)%len;oval(pos,0,3.5,2.2,'#fff2a7')}
  g.restore()
 }
 if(!customChapter&&level>=6){
  const field=arcGate(r),x=r.start+(r.stop-r.start)*.57,y=r.roof;
  cel(g,'emitter',x,y-4,28,28);cel(g,'coil',x,y+71,25,28);
  if(field.live){g.save();g.translate(x,y+32);g.rotate(Math.PI/2);cel(g,'arc',0,0,69,21,.5,.5);g.restore()}
  if(field.warn)egg(x,y+8,4,4,'#ffad56',1)
 }
 for(const [x,y] of [r.points[0],r.points[3]]){
  stamp(mechanicArt[1],x+27*r.dir,y,42);
  if(Math.abs(p.x-x)<74&&Math.abs(p.y-y)<45){g.save();g.textAlign='center';words(active?'⇄':'×',x,y-53,22,paper);g.restore()}
 }
}
