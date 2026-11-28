const particles=[];
function burst(x,y,color,count){
 const hit=count>9;
 for(let i=0;i<(hit?6:4);i++){
  const dir=i%2===0?-1:1;
  particles.push({x:x+(hit?0:dir*7),y:y-2,vx:dir*(19+Math.random()*54),vy:-12-Math.random()*32,t:0,duration:.24+Math.random()*.18,star:hit,turn:(i%4)*.34});
 }
}
function drawParticles(dt){
 for(let i=particles.length-1;i>=0;i--){
  const f=particles[i];f.t+=dt;if(f.t>=f.duration){particles.splice(i,1);continue}
  f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=dt*58;
  const age=f.t/f.duration;
  g.save();g.translate(f.x,f.y);g.rotate(f.turn);g.scale(1-age*.7,1-age*.8);
  g.globalAlpha=1-age;cel(g,f.star?'spark':'steam0',0,0,f.star?15:13,null,.5,.5);
  g.restore()
 }
}
