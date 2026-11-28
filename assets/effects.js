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
  const age=Math.floor(f.t/f.duration*6)/6;
  g.save();g.translate(f.x,f.y);g.rotate(f.turn);g.scale(1-age*.7,1-age*.8);
  if(f.star)shape('M 0 -6 L 2 -1 7 -2 3 1 4 6 0 3 -4 5 -3 0 -6 -2 -2 -2 Z','#ffdd8c',ink,1.2);
  else shape('M -7 2 Q -10 -2 -5 -3 Q -4 -9 1 -6 Q 7 -8 7 -2 Q 12 1 6 3 Q 1 6 -7 2 Z','#f8e4bd',ink,1.2);
  g.restore()
 }
}
