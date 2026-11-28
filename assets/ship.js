const cast=Array.from({length:4},(_,i)=>img('cast'+i+'.png')),shuttle=img('shuttle.png'),exterior=img('exterior.jpg'),cellArt=img('cell.jpg');
function machinery(){
 const t=clock;
 g.save();g.translate(-cam*.44,-cy*.16);
 for(let u=Math.floor(cam*.44/740)*740-740;u<cam*.44+view+100;u+=740){
  g.save();g.translate(u+225,108);
  // The entire mechanism sits in a riveted housing on a floor-to-ceiling rib.
  rect(-10,-650,22,1400,'#534b4870');rect(-7,-650,3,1400,'#c9ac8765');
  egg(0,0,43,42,'#947d68',2);egg(0,0,37,36,'#444251',2);
  g.save();g.beginPath();g.ellipse(0,0,35,34,0,0,pi*2);g.clip();
  if(scenery===0||scenery===4){rect(-38,-38,76,76,'#322f4c');for(let i=0;i<12;i++)oval((i*31+t*(scenery===4?4:1.5))%88-44,Math.sin(i*4)*28,1.1,1,'#f4dfac');
   const dx=(t*7+u*.07)%125;g.translate(dx-58,Math.sin(t*.4)*6);poly([[-8,-3],[6,-4],[12,0],[7,3],[-8,3],[-4,0]],'#d6bc9d')}
  else if(scenery===3){g.rotate(t*(beat>=2?.37:2.4));for(let i=0;i<5;i++){g.rotate(pi*.4);shape('M 0 0 Q 3 -27 24 -24 Q 24 -9 4 3 Z','#bbb396',ink,1.3)}egg(0,0,6,6,'#837465')}
  else if(scenery===1){g.rotate(t*(beat>=1?2.5:.3));egg(0,0,29,29,'#c8b8a2');for(let i=0;i<4;i++){g.rotate(pi/2);oval(12,0,7,5,'#655b64')}}
  else{rect(-35,-35,70,70,'#e39c69');const dy=Math.sin(t*2.3)*12;rect(-6,-50,12,45+dy,'#614c48');round(-20,-8+dy,40,17,4,'#6c6661');for(let j=0;j<5;j++)oval(-25+j*10,24+Math.sin(t*4+j)*2,9,6,'#ffd385')}
  g.restore();for(const x of [-31,31])for(const y of [-28,28])egg(x,y,2.3,2.3,paper,.7);g.restore()
 }g.restore()
}
function drawLift(l){
 const x=l.x,top=Math.min(l.a.y,l.b.y),bottom=Math.max(l.a.y,l.b.y),on=beat>=l.unlock;
 for(let dx of [-28,28]){rect(x+dx-3,top-12,6,bottom-top+16,'#534944');rect(x+dx,top-10,2,bottom-top+12,'#b7a993');
 for(let y=top+12;y<bottom;y+=23)rect(x+dx-4,y,8,3,'#776b5e')}
 for(let y of [top,bottom]){round(x-36,y-9,72,12,3,'#63554f');for(let dx of [-29,29])egg(x+dx,y-3,3.5,3.5,'#c2ac83',1)}
 const y=l.carY;round(x-28,y-5,56,9,3,'#d8a15b');line(x-25,y-5,x-25,y-29,2.4,ink);line(x+25,y-5,x+25,y-29,2.4,ink);line(x-25,y-29,x+25,y-29,2.2,'#92765b');
 for(const s of [l.a,l.b]){egg(x+33,s.y-15,4.5,4.5,on?'#a6cc95':'#bc6756',1.2)}
}
function dressing(s){
 if(s.type==='K'){stamp(props[1],s.x+s.w*.47,s.y,48);return}
 if(s.col==null)return;let x=s.x+20,y=s.y;
 if(s.col%3===0){line(x,y+18,x,y+65,6,'#625449');line(x,y+64,x+47,y+16,4,'#6d6053')}
 if((s.col+s.tier)%4===1){g.save();g.translate(x+9,y);shape('M -10 0 L -11 -15 Q -4 -20 9 -15 L 11 0 Z','#93765a');line(-8,-12,7,-12,2,ink);g.restore()}
 if((s.col+s.tier)%5===2){line(x,y,x,y-48,3,ink);round(x-8,y-54,16,10,3,'#58535a');oval(x,y-48,5,2,'#fee7aa');glow(x,y-46,24,'#ffdc9233')}
}
function objectArt(id,x,y,size=1,t=clock,done=false){
 g.save();g.translate(x,y);g.scale(size,size);
 if(id==='rack'){
  round(-26,-45,52,45,4,ink);round(-23,-42,46,39,3,'#967f68');
  for(let j=0;j<3;j++){round(-20,-39+12*j,40,10,2,j===2?'#554749':'#bca183');line(-5,-35+12*j,5,-35+12*j,2,paper)}
  for(let dx of [-20,20])oval(dx,-4,2,2,ink);
 }
 else if(id==='bag'){round(-25,-24,50,24,5,'#543637');round(-22,-24,44,21,4,'#b36b50');shape('M -9 -24 q 0 -15 19 0',null,ink,3);shape('M -9 -15 l 5 4 4 -6 4 6 5 -4 -3 10 -12 0 Z',paper);if(done)line(-22,-24,20,-31,4,ink)}
 else if(id==='key'||id==='tiara'||id==='seal'){if(id==='key'){egg(-6,-13,8,8,'#e3bb75');egg(-6,-13,3,3,ink,1);shape('M 0 -15 l 22 0 0 7 -4 0 -2 -3 -7 0 -2 4 -4 0 Z','#e3bb75')}
 else{shape('M -18 -17 l 6 6 3 -11 9 7 8 -10 2 12 9 -5 -5 16 -28 0 Z','#e4bb71');if(id==='seal')round(-18,-4,37,7,2,ink)}}
 else if(id==='wax'||id==='quartz'){if(id==='wax'){round(-14,-18,28,18,3,'#a47c55');egg(-13,-9,4,10,paper,1.4);for(let j=0;j<5;j++)line(-6+j*4,-16,-6+j*4,-2,1,'#695743')}
 else{shape('M -11 -13 l 6 -13 12 2 5 14 -12 12 Z','#d9a9da');line(-5,-22,0,-1,1.2,paper)}}
 else if(id==='gram'||id==='listen'||id==='mic'||id==='live'){round(-20,-13,42,13,4,'#866147');egg(0,-13,16,4,'#51474b');oval(5*Math.sin(t*4),-13,2,1,paper);shape('M 4 -14 Q 20 -18 13 -30 L 29 -47 L 36 -31 Q 23 -30 21 -24 Q 27 -12 4 -10 Z','#d5a25f');egg(32,-39,6,12,'#56483e')}
 else if(id==='valve'||id==='brake'){stamp(props[1],0,0,47,done);gear(-9,-29,13,done?1.6:.2,'#b9654c')}
 else if(id==='latch'){round(-23,-64,46,64,4,'#665d54');round(-16,-41,32,40,3,'#302d32');const dy=done?14:Math.sin(t*4)*4;round(-13,-39+dy,26,13,3,'#b9aaa0');egg(0,-60,9,9,done?'#8da67c':'#cf7798',2);egg(0,-60,3,3,paper,1)}
 else if(id==='rescue'){round(-31,-80,62,80,15,'#463f4c');if(!done)stamp(cast[0],0,0,72);if(!done)for(let j=-22;j<=22;j+=11)line(j,-75,j,0,3.2,'#a7a59b')}
 else if(id==='exit')stamp(level===4?shuttle:props[2],0,0,level===4?85:80);
 g.restore()
}
const portable=new Set(['bag','key','wax','seal','tiara','quartz']);
function landmark(m,i){
 if(m.id==='wax'){objectArt('rack',m.x-18,m.y);if(i!==beat)return}
 if((i<beat&&portable.has(m.id))||(i>beat&&['key','seal'].includes(m.id)))return;
 if(m.id==='exit'&&(customChapter||level<4)&&beat<marks.length-1){stamp(props[2],m.x,m.y,80);line(m.x-23,m.y-45,m.x+24,m.y-28,4,'#a76c57');return}
 if(m.id==='listen'&&beat>i)objectArt('wax',m.x-18,m.y-15,.65);
 objectArt(m.id,m.x,m.y-(m.id==='wax'?12:0),1,clock,i<beat);
 if(i===beat&&objective()===m){let y=m.y-(m.id==='rescue'||m.id==='exit'?98:75)+Math.sin(clock*3)*2;
  poly([[m.x-4,y],[m.x,y-6],[m.x+4,y],[m.x,y+6]],'#ffe8a7')}
}
function drawCast(){
 const trail=companion[0];if(trail)stamp(cast[0],trail.x-18*trail.face,trail.y,75,trail.face<0);
 for(const e of guards){
  if(Math.abs(e.x-cam-view/2)>view*.65+180)continue;
  let x=e.crate,y=e.s.y;round(x-25,y-45,50,45,3,'#826247');line(x-20,y-40,x+19,y-5,4,'#513d36');
  if(!e.disabled)poly([[e.x,e.y-28],[e.x+e.face*204,e.y-77],[e.x+e.face*204,e.y-4]],e.sense>.55?'#ee75654d':'#ffdf8e33');
  if(e.s.guard==='sentry'){
   round(e.x-18,e.y-9,36,9,3,'#705a4e');round(e.x-12,e.y-30,24,23,5,'#7e8c86');egg(e.x,e.y-30,14,12,e.disabled?'#5c5756':'#afa48c');
   line(e.x,e.y-29,e.x+e.face*24,e.y-29+(e.disabled?10:0),6,ink);oval(e.x+e.face*5,e.y-34,3,3,e.disabled?'#65605e':'#f4b473')
  }else stamp(cast[1],e.x,e.y,e.disabled?34:60+Math.sin(clock*7)*1.6,e.face<0)
 }
 if(boss&&boss.hp>0){bossTargets().forEach((x,i)=>{if(!i&&boss.hp<=2)return;
  const h=i?97:68;stamp(cast[i+2],x,boss.s.y+Math.sin(clock*4)*(i?2:6),h,i===1);
  if(i===boss.weak)objectArt('tiara',x,boss.s.y-h-3,.66);
  if(boss.active&&boss.cool<.55&&i===(boss.hp<=2?1:(boss.beat+1)%2))glow(x,boss.s.y-34,37,'#ffc97c66')})}
}
function drawBolts(){
 for(const b of bolts){g.save();g.translate(b.x,b.y);if(b.vy)g.rotate(Math.atan2(b.vy,b.v));else g.scale(Math.sign(b.v),1);if(b.enemy){oval(0,0,7,3.5,'#ffd582')}else{rect(-9,-2,8,4,'#e8ba85');shape('M -2 -3 L 6 -3 9 -1 5 3 -2 3 Z','#f483a6',ink,1)}g.restore()}
 if(flash>.055){const a=forehead();g.save();g.translate(a.x,a.y);g.scale(face,1);shape('M -2 -2 l 4 -5 2 4 11 -1 -6 4 4 3 -10 -2 -4 4 Z','#ffdeb6','#b36286',.9);g.restore()}
 for(const w of waves){g.save();g.translate(w.x,w.y);shape('M -15 0 l 8 -12 2 5 6 -18 2 17 8 -2 -6 10 Z','#ffc77a');g.restore()}
}
let closeRange=false;
function drawMap(){
 const c=el.mapCanvas,ctx=c.getContext('2d');c.width=1040;c.height=280;let span=closeRange?Math.min(1500,length):length,origin=Math.max(0,Math.min(length-span,p.x-span*.5));
 const x=u=>16+(u-origin)/span*1008,y=v=>25+(v+450)/1050*230;ctx.fillStyle='#303338';ctx.fillRect(0,0,c.width,c.height);
 for(const s of world){ctx.fillStyle='#adc1ad';ctx.fillRect(x(s.x),y(s.y),s.w/span*1008,4)}
 for(const l of lifts){ctx.strokeStyle=beat>=l.unlock?'#e5bd72':'#7f7462';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x(l.x),y(l.a.y));ctx.lineTo(x(l.x),y(l.b.y));ctx.stroke()}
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
 const next=[{x:p.x,y:deck.tier<0?deckY[0]:deck.y,path:[],cost:0,used:new Set()}];
 let winner=null;
 while(next.length){
  const pos=next.pop();if(winner&&pos.cost>=winner.cost)continue;
  if(pos.y===goal.y){const cost=pos.cost+Math.abs(goal.x-pos.x);if(!winner||cost<winner.cost)winner={cost,path:[...pos.path,goal]};continue}
  for(const l of lifts){
   if(pos.used.has(l))continue;
   const end=l.b.y===pos.y?l.a:beat>=l.unlock&&l.a.y===pos.y?l.b:null;if(!end)continue;
   const from={x:l.x,y:pos.y},to={x:l.x,y:end.y};
   next.push({x:to.x,y:to.y,path:[...pos.path,from,to],cost:pos.cost+Math.abs(l.x-pos.x)+Math.abs(to.y-pos.y),used:new Set([...pos.used,l])});
  }
 }
 return winner?.path||[];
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
  for(const l of lifts){const d=l.a===s?l.b:l.b===s?l.a:null;if(d)add(d,[{x:l.x,y:s.y},{x:l.x,y:d.y}])}
 }
 if(!previous.has(goal.s))return [];
 const parts=[[goal]];for(let v=goal.s;previous.get(v);v=previous.get(v).from)parts.push(previous.get(v).steps);
 return parts.reverse().flat()
}
