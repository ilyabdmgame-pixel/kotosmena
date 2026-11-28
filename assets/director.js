// Each shot specifies duration, painted set, camera travel and blocking on a 960×420 stage.
// Camera and performers use the same stage coordinates even when the shot is letterboxed.
const cue=(asset,x,y,h,toX=x,toY=y,extra={})=>({asset,x,y,h,toX,toY,...extra});
const shot=(time,set,cam,end,actors,line='',sound='')=>({time,set,cam,end,actors,line,sound});
const wide=[480,210,1],closer=(x,y,z)=>[x,y,z];
const reels={
 abduct:[
 shot(2.5,'space',wide,[500,203,1.09],[cue('ship',-80,260,66,645,204,{tilt:-.12}),cue('beam',700,181,80,690,205)],'','alarm'),
 shot(2.25,0,[490,230,1.22],[558,246,1.36],[cue('guard',482,334,116,720,334,{walk:true}),cue('diana',413,332,147,652,332,{walk:true}),cue('bag',405,244,95,447,335,{drop:true})]),
 shot(2.1,0,[478,289,1.75],[450,289,2.12],[cue('bag',453,330,90),cue('wake',435,330,87,491,326,{bounce:true})],'Диана?','bell')],
 bag:[shot(1.15,0,[530,263,1.85],[528,268,2.1],[cue('cat',462,320,95),cue('bag',536,315,104),cue('key',535,286,67,606,312,{arc:50})],'','key'),
 shot(1.45,0,[595,254,1.5],[413,309,1.8],[cue('chute',501,309,200),cue('key',615,230,65,402,345,{drop:true})])],
 archive:[shot(2.25,1,[438,243,1.17],[537,247,1.6],[cue('cat',324,338,92,432,338,{walk:true}),cue('gram',553,326,153),cue('sound',560,256,75)],'«Я отказываюсь от мира».','false')],
 gram:[shot(1.75,1,[529,265,2],[546,253,2.15],[cue('gram',520,333,154),cue('wax',560,298,72,603,309,{arc:24}),cue('sound',548,253,64)],'','false'),
 shot(1.45,1,[614,240,1.72],[660,309,1.57],[cue('rack',652,345,110),cue('wax',576,246,61,650,310,{drop:true})])],
 voice:[shot(1.25,1,[507,265,1.76],[501,258,1.92],[cue('wax',453,287,64,506,311,{arc:20}),cue('listen',520,326,154)],'','true'),
 shot(2.1,2,[509,232,1.23],[540,229,1.48],[cue('diana',564,333,159),cue('seal',462,310,76,519,291)],'«Ищи их печать».')],
 forge:[shot(2.25,2,[470,210,1.08],[520,244,1.4],[cue('press',541,327,180),cue('seal',533,326,66),cue('steam',540,290,88)],'','press')],
 cool:[shot(1.45,2,[467,258,1.69],[494,264,1.8],[cue('valve',430,323,125),cue('steam',535,312,125,535,285,{fade:true}),cue('press',562,329,125)],'','hiss')],
 stamp:[shot(1.9,2,[546,235,1.55],[533,316,1.66],[cue('press',545,290,151),cue('seal',553,279,81,491,361,{drop:true})],'','press')],
 cell:[shot(2.7,'cell',[404,225,1.12],[595,235,1.48],[cue('guard',401,331,111,261,331,{walk:true,flip:true}),cue('diana',648,328,154),cue('bars',649,330,162),cue('tiara',644,270,64,470,337,{arc:42})],'Поймай.','key')],
 brake:[shot(1.6,3,[473,241,1.25],[534,249,1.55],[cue('turbine',524,286,136),cue('brake',415,327,99)],'','press')],
 rescue:[shot(1.2,'cell',[630,255,1.6],[624,238,1.7],[cue('diana',634,328,141),cue('bars',634,332,167,634,128)],'','key'),
 shot(2,'cell',[566,245,1.2],[498,254,1.35],[cue('cat',436,331,88),cue('diana',641,330,139,491,331,{walk:true,flip:true})],'Теперь — к микрофону.')],
 bridge:[shot(1.1,4,wide,[490,210,1.13],[cue('small',388,314,84),cue('big',587,333,145),cue('mic',476,315,105)],'','false'),
 shot(1.5,4,[404,250,1.9],[559,241,1.7],[cue('small',385,321,86),cue('big',591,335,149),cue('sound',481,256,64)],'«Я… Я…»')],
 live:[shot(1.4,4,[468,240,1.5],[516,239,1.65],[cue('diana',460,331,141),cue('mic',516,326,133),cue('sound',543,247,99)],'Обоим флотам. Отбой.','true')],
 silence:[shot(1.85,4,[502,234,1.23],[549,267,1.52],[cue('big',575,327,150,581,369,{tilt:.4}),cue('small',445,275,91,409,347,{drop:true}),cue('sound',499,235,92,499,205,{fade:true})],'','press')],
 escape:[shot(1.8,4,[471,238,1.07],[580,245,1.24],[cue('ship',643,325,137),cue('diana',417,326,119,602,318,{walk:true,fade:true}),cue('roll',333,338,74,597,320,{fade:true})],'','true'),
 shot(3.25,'space',[529,205,1.18],wide,[cue('ship',625,255,79,1060,122,{arc:26,tilt:-.20}),cue('signal',661,228,160)],''),
 shot(1.85,4,[480,248,1.49],[480,246,1.68],[cue('radio',480,318,175)],'Оба флота подтвердили.','true')],
};
let film=null,filmPaused=false,lastTone='';
function enterFilm(id,next='play'){if(!reels[id])return false;clearHeld();film={id,next,index:0,at:0};filmPaused=false;lastTone='';mode='film';show();return true}
function endFilm(){if(!film)return;mode=film.next;film=null;filmPaused=false;show()}
function advanceFilm(dt){if(!filmPaused)film.at+=dt;const cuts=reels[film.id];if(film.at>=cuts[film.index].time){film.at=0;film.index++;if(film.index>=cuts.length){endFilm();return}}drawFilm()}
let synth=null;
function audioReady(){try{if(!synth)synth=new AudioContext();if(synth.state==='suspended')synth.resume().catch(()=>{})}catch{}}
function tone(id){
 if(!synth||synth.state!=='running')return;
 const notes={false:[233,220,196],true:[330,392,523],alarm:[147,185],key:[784,1046],bell:[523,784],press:[98,66],hiss:[311,180],fire:[640,260],lift:[174,233],focus:[530,660],fuse:[412,470,540],windup:[162,207],pop:[110,68],springOut:[360,177]}[id];if(!notes)return;
 notes.forEach((hz,i)=>{const o=synth.createOscillator(),v=synth.createGain(),t=synth.currentTime+i*(id==='fire'?.035:.12);o.type=id==='false'?'triangle':'sine';o.frequency.value=hz;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.055,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+.18);o.connect(v);v.connect(synth.destination);o.start(t);o.stop(t+.19)})
}
function lerp(a,b,f){return a+(b-a)*f}
function actor(a,t,f){
 const ease=f*f*(3-2*f),x=lerp(a.x,a.toX,ease),y=lerp(a.y,a.toY,a.drop?f*f:ease)-(a.arc||0)*Math.sin(pi*f);
 g.save();g.translate(x,y+(a.walk?Math.sin(t*17)*2.2:a.bounce?-Math.abs(Math.sin(f*pi))*14:0));g.rotate((a.tilt||0)*ease+(a.walk?Math.sin(t*10)*.028:0));if(a.fade)g.globalAlpha=1-Math.max(0,(f-.64)/.36);
 let spr={ship:shuttle,cat:hero,roll:sprites['wheel'+Math.floor(t*12)%4],diana:cast[0],guard:cast[1],small:cast[2],big:cast[3],wake:f<.29?sprites.land:f<.58?sprites.jump:hero}[a.asset];
 if(spr)stamp(spr,0,0,a.h,!!a.flip);
 else if(a.asset==='radio'){
  round(-95,-105,190,104,12,ink);round(-91,-101,182,96,10,'#99816a');
  for(let j=0;j<2;j++){const xx=j?43:-43,lit=f>(j?.47:.17);
   egg(xx,-58,33,33,'#554c50',2);egg(xx,-58,28,28,lit?'#a8d3ac':'#736b67',3);
   g.save();g.translate(xx,-58);if(j){poly([[0,-16],[14,8],[0,3],[-14,8]],ink)}else{shape('M -12 -10 l 8 5 4 -9 5 9 8 -5 -4 18 -17 0 Z',ink)}g.restore();
   round(xx-17,-14,34,4,1,lit?'#cbe1b2':'#6e615c')}
 }
 else if(a.asset==='rack'){objectArt('rack',0,0,a.h/54,t)}
 else if(a.asset==='chute'){shape('M -120 18 L 110 -77 L 117 -65 -116 32 Z','#8e7668');line(-112,30,-112,62,7,ink)}
 else if(a.asset==='bars'){for(let k=-3;k<=3;k++)line(k*a.h*.10,-a.h,k*a.h*.10,0,5,'#56515b');line(-a.h*.32,-a.h,a.h*.32,-a.h,7,ink)}
 else if(a.asset==='press')objectArt('latch',0,0,a.h/83,t,false);
 else if(a.asset==='turbine'){g.rotate(3*f*(2-f));gear(0,0,a.h*.4,t*(1-f),'#89927c')}
 else if(a.asset==='steam'){for(let k=0;k<8;k++){let q=(t*.85+k/8)%1;g.globalAlpha=(1-q)*(1-f)*.65;oval(Math.sin(k*2)*q*18,-q*a.h,5+q*17,6+q*13,'#f9e7c6')}}
 else if(a.asset==='beam'){poly([[0,-6],[-135,18],[-148,52],[0,6]],'#ffe19375')}
 else if(a.asset==='signal'||a.asset==='sound'){for(let k=0;k<3;k++){let r=((t*.75+k/3)%1)*a.h*.6+3;g.beginPath();g.arc(0,0,r,-.7,.7);g.strokeStyle='#ffdd91';g.lineWidth=2;g.stroke()}}
 else objectArt(a.asset,0,0,a.h/49,t,f>.51);g.restore()
}
function drawFilm(){
 const c=canvas,w=c.clientWidth,h=c.clientHeight,d=Math.min(devicePixelRatio,1.65);
 if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
 const q=reels[film.id][film.index],f=Math.min(1,film.at/q.time),s=f*f*(3-2*f),z=Math.min(w/960,h/420);
 g.setTransform(d,0,0,d,0,0);rect(0,0,w,h,'#17191c');g.translate((w-960*z)/2,(h-420*z)/2);g.scale(z,z);g.save();g.beginPath();g.rect(0,0,960,420);g.clip();
 g.translate(480,210);const zoom=lerp(q.cam[2],q.end[2],s);g.scale(zoom,zoom);g.translate(-lerp(q.cam[0],q.end[0],s),-lerp(q.cam[1],q.end[1],s));
 const plate=q.set==='space'?exterior:q.set==='cell'?cellArt:plates[q.set];if(plate.naturalWidth)g.drawImage(plate,-30,-18,1020,457);
 for(let a of q.actors)actor(a,film.at,f);g.restore();
 rect(0,0,960,17,'#1d2022');rect(0,382,960,38,'#1d2022');if(q.line&&f>.12){g.textAlign='center';g.fillStyle=paper;g.font='italic 22px Afisha, Georgia, serif';g.fillText(q.line,480,407);g.textAlign='left'}
 const key=film.id+film.index;if(lastTone!==key){lastTone=key;tone(q.sound)}
}
