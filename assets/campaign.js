let guards=[],bolts=[],waves=[],alertTime=0,hp=3,immune=0,shotWait=0,noise=0,boss=null,concealed=false;
function resetActors(){
 hp=3;immune=1.4;alertTime=noise=shotWait=0;concealed=false;bolts=[];waves=[];
 guards=world.filter(s=>s.guard&&!creatureKinds.includes(s.guard)).map(s=>({s,x:s.x+s.w*.65,y:s.y,face:-1,disabled:0,sense:0,delay:.8,crate:s.x+s.w*.31,push:0}));
 resetThreats();
 const arena=!customChapter&&world.find(s=>s.marker==='arena');
 boss=arena?{s:arena,hp:10,beat:0,cool:1.6,hit:0,weak:0,active:false,aidReady:true}:null
}
function shoot(){
 if(shotWait>0)return;if(energy<5){tell('Нужен заряд');return}
 cue('fire');energy-=5;shotWait=.31;noise=.65;flash=.14;const origin=forehead();
 bolts.push({x:origin.x,y:origin.y,v:face*470,ttl:.9,enemy:false})
}
function bossTargets(){
 if(!boss)return [];
 return [boss.s.x+boss.s.w*.32,boss.s.x+boss.s.w*.74]
}
function strikeBoss(index){
 if(!boss.active||boss.hit>0||boss.hp<=0||index!==boss.weak)return;
 boss.hp--;cue('press');boss.hit=.31;boss.weak=boss.hp<=2?1:1-index;
 if(boss.hp===2){boss.cool=.9;tell('Берегись волны')}
 if(!boss.hp){missionEvent='silence';waves=[];bolts=bolts.filter(b=>!b.enemy);tell('Капитан замолчал. В док!');savePoint()}
}
function melee(){
 for(const e of creatures)if(e.mode!=='gone'&&Math.abs(e.x-p.x)<84&&Math.abs(e.y-(p.y-40))<45)defeatCreature(e);
 for(const e of guards){if(Math.abs(e.crate-p.x)<62&&Math.abs(e.y-p.y)<45)e.push=face*250}
 for(let e of guards)if(!e.disabled&&Math.abs(e.x-p.x)<86&&Math.abs(e.y-p.y)<62){e.disabled=6;e.sense=0}
 if(boss&&Math.abs(p.y-boss.s.y)<75)bossTargets().forEach((x,i)=>{if(Math.abs(x-p.x)<93)strikeBoss(i)})
}
function hurt(){
 if(immune>0)return;cue('hurt');hp--;immune=1.4;
 if(hp<=0){const beaten=boss?.hp===0;life++;respawn();if(beaten&&boss)boss.hp=0;savePoint();tell('Аварийная сборка у стойки')}
 else tell('Обшивка повреждена')
}
function campaignTick(dt){
 updateThreats(dt);
 immune-=dt;shotWait-=dt;noise-=dt;alertTime=Math.max(0,alertTime-dt);concealed=false;
 for(const e of guards){
  if(e.push){e.crate=Math.max(e.s.x+24,Math.min(e.s.x+e.s.w-24,e.crate+e.push*dt));
   if(Math.abs(e.push)>65&&Math.abs(e.crate-e.x)<38){e.disabled=6;e.sense=0;e.push=0}
   e.push*=Math.exp(-3.2*dt);if(Math.abs(e.push)<3)e.push=0}
  if(e.disabled>0){e.disabled=Math.max(0,e.disabled-dt);continue}
  if(e.s.guard==='sentry'){if(e.sense<.1)e.face=Math.sin(clock*1.15+e.s.col)>=0?1:-1}else e.x+=dt*e.face*(alertTime?65:40);
  if(e.x<e.s.x+45)e.face=1;if(e.x>e.s.x+e.s.w-38)e.face=-1;
  const dx=p.x-e.x,dy=Math.abs(e.y-p.y),cover=e.crate;
  const hidden=dy<20&&(Math.abs(p.x-cover)<32||Math.abs(p.x-cover)<76&&(cover-p.x)*(cover-e.x)<0)&&Math.abs(p.vx)<18&&noise<=0;
  concealed ||= hidden;
  const seen=dy<67&&Math.abs(dx)<215&&dx*e.face>0&&!hidden,heard=noise>0&&Math.abs(dx)<170&&dy<85;
  e.sense=Math.max(0,Math.min(1,e.sense+dt*(seen||heard?1.55:-1.1)));e.delay-=dt;
  if(e.sense>=.98&&e.delay<=0){e.face=dx<0?-1:1;alertTime=2.2;cue('enemyShot');e.delay=1.65;bolts.push({x:e.x,y:e.y-28,v:e.face*185,ttl:2,enemy:true})}
 }
 if(boss&&boss.hp>0&&beat>=1){
  boss.active=Math.abs(p.y-boss.s.y)<245&&p.y<=boss.s.y+30&&p.x>boss.s.x-260&&p.x<boss.s.x+boss.s.w+540;
  if(boss.active&&boss.aidReady&&hp===1){hp++;boss.aidReady=false;tell('Диана починила обшивку')}
  if(boss.active){boss.hit-=dt;boss.cool-=dt;
   if(boss.cool<=0){const raging=boss.hp<=2;boss.cool=raging?1.6:2.45;boss.beat++;cue(raging||boss.beat%2===0?'wave':'enemyShot');
    const xs=bossTargets(),u=xs[raging?1:boss.beat%2],dir=p.x<u?-1:1;
    if(raging||boss.beat%2===0)waves.push({x:u,y:boss.s.y,v:dir*(raging?210:160),ttl:3.2});
    else for(let j=0;j<2;j++)bolts.push({x:u-j*dir*25,y:Math.min(boss.s.y-27,p.y-28),v:dir*190,ttl:3,enemy:true})
   }
  }
 }
 for(const b of bolts){b.x+=b.v*dt;b.y+=(b.vy||0)*dt;b.ttl-=dt;
  if(b.enemy){if(Math.abs(b.x-p.x)<17&&Math.abs(b.y-(p.y-27))<24){b.ttl=0;hurt()}}
  else{
   const critter=creatures.find(e=>hitsCreature(e,b));if(critter){defeatCreature(critter);b.ttl=0;continue}
   const target=marks[beat];if(target?.id==='latch'&&Math.abs(b.x-target.x)<22&&Math.abs(b.y-(target.y-60))<21){b.ttl=0;storyBeat();continue}
   const e=guards.find(e=>!e.disabled&&Math.abs(e.x-b.x)<23&&Math.abs(e.y-35-b.y)<32);
   if(e){e.disabled=5;e.sense=0;b.ttl=0;continue}
   if(boss?.active&&boss.hp>0&&Math.abs(b.y-boss.s.y+45)<45){
    const i=boss.weak;if(Math.abs(b.x-bossTargets()[i])<29){strikeBoss(i);b.ttl=0}
   }
  }
 }
 bolts=bolts.filter(b=>b.ttl>0);
 for(const w of waves){w.x+=w.v*dt;w.ttl-=dt;if(Math.abs(p.x-w.x)<19&&Math.abs(p.y-w.y)<22)hurt()}
 waves=waves.filter(w=>w.ttl>0);
 if(near(ride)&&ride.type==='C'&&keys.has('act')&&energy>=98)hp=3;
}
