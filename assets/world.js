const keys=new Set(),p={};let level=0,length=0,clock=0,mode='menu',energy,face,ride,checkpoint,air,coyote,buffer,dash,cool,punch,life,elapsed,tip='',tipTime=0;
let saved={unlocked:0,records:{},slot:null};try{
 const current=localStorage.getItem('catshift7');
 if(current)Object.assign(saved,JSON.parse(current));else{
  const prior=JSON.parse(localStorage.getItem('catshift5')||'null');
  const old=prior||JSON.parse(localStorage.getItem('catshiftCampaign4')||'{}');saved.unlocked=old.unlocked||0;
  if(prior)for(const [i,best] of Object.entries(prior.records||{}))saved.records[i]={cells:best.cells||0,previousTime:best.time};
  if(old.slot){const q=old.slot;saved.slot=prior?{...q,cp:Number.isInteger(q.cp)?2*q.cp:undefined,cells:(q.cells||[]).map(i=>2*i)}:{level:q.level,beat:0}}
 }
}catch{}
function persist(){try{localStorage.setItem('catshift7',JSON.stringify(saved))}catch{}}
function tell(t){tip=t;tipTime=1.7}
function sector(n,resume=false,custom=null){
 customChapter=custom;scenery=custom?.bg??n;
 level=n;buildShip(n);length=Math.max(...world.map(s=>s.x+s.w));clock=elapsed=life=beat=0;missionEvent=null;
 const start=tileAt(...chapter().start);checkpoint=start.i;
 const slot=resume&&saved.slot?.level===n?saved.slot:null;
 if(slot){beat=Math.max(0,Math.min(slot.beat||0,marks.length-1));checkpoint=world[slot.cp]?.i??start.i;elapsed=slot.time||0;life=slot.falls||0;
 for(const s of world)s.taken=slot.cells?.includes(s.i)||false}
 respawn();if(slot?.beaten&&boss)boss.hp=0;mode='play';tip='';tipTime=0;savePoint()
}
function savePoint(){if(customChapter)return;saved.slot={level,cp:checkpoint,beat,beaten:boss?.hp===0,time:elapsed,falls:life,cells:world.filter(s=>s.taken).map(s=>s.i)};persist()}
function respawn(){const s=world[checkpoint];Object.assign(p,{x:s.x+s.w*.47,y:s.y,vx:0,vy:0});ride=s;climb=null;energy=70;air=1;dash=cool=punch=buffer=flash=0;coyote=.1;face=1;landedAt=-1;keys.clear();for(const s of world)s.crack=0;companion=[];resetActors()}
function active(s){return s.type==='H'&&(clock+s.i*.37)%3.3>2.3&&!steamStopped()}
function near(s){return s&&beside(s.x+s.w*.47,s.y)}
function finishChapter(){
 mode='win';keys.clear();if(customChapter){missionEvent=null;return}saved.unlocked=Math.max(saved.unlocked,Math.min(4,level+1));let best=saved.records[level]||{};
 saved.records[level]={time:Math.min(best.time||Infinity,elapsed),cells:Math.max(best.cells||0,world.filter(a=>a.taken).length)};
 saved.slot=level===4?null:{level:level+1,beat:0};persist();missionEvent=chapters[level].out
}
function act(){
 if(interact()||ride?.type==='C'&&near(ride))return;
 if(ride?.type==='K'&&boss?.active&&near(ride)){if(clock>=(boss.mirrorUntil||0)){strikeBoss(boss.weak);boss.mirrorUntil=clock+3}return}
 if(punch>.39)return;punch=.666;melee()
}
function press(k){if(mode!=='play'||climb||keys.has(k))return;keys.add(k);if(k==='jump')buffer=.15;if(k==='act')act();if(k==='fire')shoot();
 if(k==='dash'&&level>=3&&cool<=0){dash=.22;cool=.85;face=keys.has('left')?-1:keys.has('right')?1:face}}
function tick(dt){
 if(mode!=='play')return;clock+=dt;elapsed+=dt;tipTime-=dt;buffer-=dt;punch=Math.max(0,punch-dt);flash=Math.max(0,flash-dt);cool-=dt;dash-=dt;
 if(climb){transit(dt);follow(dt);return}
 for(const s of world)if(s.type==='F'&&s.crack>0){s.crack+=dt;if(s.crack>3.8)s.crack=0}
 const station=ride?.type==='C'&&near(ride),charging=station&&keys.has('act');
 if(station&&ride.i!==checkpoint){checkpoint=ride.i;savePoint()}
 if(charging)energy=Math.min(100,energy+dt*52);
 const dir=Number(keys.has('right'))-Number(keys.has('left'));if(dir&&dash<=0)face=dir;
 const desired=charging?0:dir*225;p.vx+=Math.sign(desired-p.vx)*Math.min(Math.abs(desired-p.vx),dt*1550);
 coyote=ride ? .105 : Math.max(0,coyote-dt);
 if(buffer>0&&!charging&&(coyote>0||level>=1&&air>0)){p.vy=ride?.type==='S'?-590:coyote>0?-414:-365;air=coyote>0?1:0;ride=null;coyote=0;buffer=0}
 const last=p.y,ground=ride;p.x=Math.max(13,Math.min(length-13,p.x+dt*((dash>0?face*505:p.vx)+(ride?.type==='B'?36:0))));p.vy+=dt*1010;p.y+=p.vy*dt;ride=null;
 for(const a of world){if(a.type==='F'&&a.crack>=1.85)continue;
 if(p.vy>=0&&last<=a.y+.3&&p.y>=a.y&&p.x+8>a.x&&p.x-8<a.x+a.w){ride=a;p.y=a.y;p.vy=0;air=1;if(!ground)landedAt=clock;if(a.type==='F'&&!a.crack)a.crack=.001;break}}
 let hazard=false;for(const a of world){const dx=Math.abs(p.x-a.x-a.w*.5);if(active(a)&&dx<17&&p.y>a.y-54&&p.y<a.y+12)hazard=true;
 if(a.cell&&!a.taken&&dx<21&&Math.abs(p.y-a.y+74)<45){a.taken=true;energy=Math.min(100,energy+12);savePoint()}
 if(machineHit(a,p.x,p.y))hurt()}
 campaignTick(dt);follow(dt);if(p.y>765||hazard){const beaten=boss?.hp===0;life++;respawn();if(beaten&&boss)boss.hp=0;savePoint()}
}
function follow(dt){if(!rescueParty())return;companion.push({x:p.x,y:p.y,face,at:clock});while(companion.length>1&&companion[1].at<clock-.32)companion.shift()}
