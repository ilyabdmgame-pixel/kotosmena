const pi=Math.PI;
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function round(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function oval(x,y,a,b,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,pi*2);g.fill()}
function line(x,y,X,Y,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function poly(points,c){g.fillStyle=c;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
function grad(y,h,...colors){let a=g.createLinearGradient(0,y,0,y+h);colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a}
function glow(x,y,r,c){let a=g.createRadialGradient(x,y,1,x,y,r);a.addColorStop(0,c);a.addColorStop(1,'transparent');rect(x-r,y-r,r*2,r*2,a)}
function words(str,x,y,size,color){g.fillStyle=color;g.font='bold '+size+'px Georgia, serif';g.fillText(str,x,y)}
const canvas=document.querySelector('canvas'),g=canvas.getContext('2d',{alpha:false});
function img(src){let i=new Image();i.src=src;return i}
const hero=img('hero.png'),plates=Array.from({length:5},(_,i)=>img('scene'+i+'.jpg')),voyagePlates=chapters.map((_,i)=>img('deck-'+i+'.jpg'));
let cam=0,cy=0,view=700,height=400,lastLevel=-1;
const ink='#392f30', paper='#ffecbf';
const palettes=[
 ['#d49c60','#9a5e45','#f2ca88','#6c4840','#756445'],
 ['#a8cecd','#728e9d','#e4e6ca','#536875','#7a8993'],
 ['#ca8763','#944f45','#ecb576','#62434b','#975e50'],
 ['#abb080','#77815e','#d8cf9c','#4f5853','#6e785b'],
 ['#a197b4','#69627c','#c5bed4','#484356','#676579']
];
function shape(path,fill,stroke=ink,width=2){
 const s=new Path2D(path);if(fill){g.fillStyle=fill;g.fill(s)}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(s)}
}
function egg(x,y,rx,ry,color,weight=1.8){
 oval(x,y,rx,ry,ink);oval(x,y,Math.max(.1,rx-weight),Math.max(.1,ry-weight),color)
}
function gear(x,y,r,angle,paint){
 g.save();g.translate(x,y);g.rotate(angle);g.beginPath();
 for(let i=0;i<40;i++){let a=(i+.5)*pi/20,radius=i%4<2?r:r*.82;g.lineTo(radius*Math.cos(a),radius*Math.sin(a))}
 g.closePath();g.fillStyle=paint;g.fill();g.strokeStyle=ink;g.lineWidth=2;g.stroke();egg(0,0,r*.32,r*.32,paper,1.5);g.restore()
}
function back(){
 const bmp=customChapter?plates[scenery]:voyagePlates[level];
 if(!bmp.naturalWidth){rect(0,0,view,height,'#e3cda6');return}
 if(bmp.complete&&bmp.naturalWidth){
  const w=Math.max(view*1.1,height*bmp.width/bmp.height*1.15),h=w*bmp.height/bmp.width;
  const travel=cam*.195+w*.06,index=Math.floor(travel/w),left=-(travel%w);
  for(let k=0;k<2&&left+w*k<view;k++){let mirror=(index+k)&1;g.save();g.translate(left+w*k+(mirror?w:0),Math.max(height-h,Math.min(0,(height-h)*.54-cy*.1)));g.scale(mirror?-1:1,1);g.drawImage(bmp,0,0,w+.5,h);g.restore()}
 }
}
function atmosphere(){
 const t=clock;
 g.save();g.globalAlpha=.6;
 for(let i=0;i<14;i++){
  let speed=scenery===3?38:scenery===1?6:2;
  let raw=i*159.3+Math.sin(i*47.1)*61+t*speed-cam*.35;
  let x=(raw%(view+32)+view+32)%(view+32)-12, y=(i*173.3+(scenery===2?-t*15:t*(scenery===1?14:2))+10000*height)%height;
  if(scenery===1){oval(x+Math.sin(t+i)*6,y,1.4,1.8,'#fff5d6')}
  if(scenery===2){oval(x+Math.sin(t+i)*4,y,1.2,2.2,'#ffda86')}
  if(scenery===3&&i%3===1){g.save();g.translate(x,y);shape('M -16 0 q 13 -4 20 -1 q 5 3 2 5',null,'#f3e6bb',1.25);g.restore()}
  if(scenery===4&&i%2===0&&y<height*.58){let r=1.4+Math.max(0,Math.sin(t*2+i))*1.8;line(x-r,y,x+r,y,.9,'#ffe5a5');line(x,y-r,x,y+r,.9,'#ffe5a5')}
 }
 g.restore();
}

const decks=Array.from({length:4},(_,i)=>img('decks'+i+'.png'));
const props=Array.from({length:4},(_,i)=>img('props'+i+'.png'));
const tinted=new Map();
function stageDeck(k){
 const sprite=decks[k];
 if(!sprite.naturalWidth)return sprite;
 const key=scenery+'-'+k;if(tinted.has(key))return tinted.get(key);
 const c=document.createElement('canvas');c.width=Math.min(524,sprite.width);c.height=Math.max(1,Math.round(c.width*sprite.height/sprite.width));
 const ctx=c.getContext('2d');ctx.drawImage(sprite,0,0,c.width,c.height);ctx.globalCompositeOperation='source-atop';
 if(scenery&&k!==2){ctx.fillStyle=['','#6b9ab842','#c85e3d2e','#829d6a3b','#66517a44'][scenery];ctx.fillRect(0,0,c.width,c.height)}tinted.set(key,c);return c
}
function deck(s){
 const {x,y,w,type:t}=s,k=t==='B'||t==='M'?1:t==='F'?2:t==='S'?3:0;
 g.save();g.translate(x,y);
 if(t==='F'){
  const sprite=stageDeck(2),width=w/3,h=Math.max(24,Math.min(42,w*sprite.height/(sprite.width||1)));
  for(let i=0;i<3;i++){
   const age=s.cracks[i],fall=age-fragileBreak,dir=i%2?1:-1;
   g.save();g.translate((i+.5)*width,0);
   if(fall>=0){
    g.globalAlpha=.33;g.setLineDash([3,8]);line(-width/2,2,width/2,2,1.2,'#837a79');
    if(fall>.34){g.restore();continue}
    g.globalAlpha=1-fall/.34;g.translate(dir*fall*11,fall*fall*560);g.rotate(dir*fall*.9)
   }else if(age){g.translate(Math.sin(age*41)*(1+2*age/fragileBreak),age*2)}
   if(sprite.width)g.drawImage(sprite,i*sprite.width/3,0,sprite.width/3,sprite.height,-width/2,-2,width,h);
   else line(-width/2,0,width/2,0,3,paper);
   if(i>0)line(-width/2,1,-width/2+3,8,1.5,ink);
   g.restore()
  }
  g.restore();return
 }
 if(!customChapter&&!s.optional&&t!=='M'&&t!=='S'){
  g.save();g.globalAlpha=.84;
  if(s.i%3===0||s.marker||t==='C'){
   const foot=w*.68;for(let y=24;y<290;y+=72)cel(g,'rail',foot,y,17,76,.5,0);
   cel(g,'girder',foot,15,Math.min(119,w*.78),51,.5,0)
  }else if(s.i%3===1){cel(g,'girder',w*.34,14,Math.min(83,w*.6),35,.5,0)}
  g.restore()
 }
 if(s.solid)cel(g,'girder',w*.56,10,w*.84,44,.5,0);
 if(t==='M'){
  line(s.base-x+5,21,s.base-x+w+98,21,4,ink);line(s.base-x+5,21,s.base-x+w+98,21,1.4,'#dcb78d');
 }

 const sprite=stageDeck(k),h=Math.max(24,Math.min(k===0?54:42,w*sprite.height/(sprite.width||1)));
 if(sprite.width){g.drawImage(sprite,0,-2,w,h)}
 else line(0,0,w,0,4,paper);
 if(t==='B'||t==='M'){
  const a=clock*beltSpeed/10;
  for(let u of [.065,.935]){let yy=h*.52-2,dx=Math.cos(a)*h*.075,dy=Math.sin(a)*h*.075;line(w*u-dx,yy-dy,w*u+dx,yy+dy,1.3,ink)}
 }
 g.restore()
}
function stamp(sprite,x,y,height,flip=false){
 if(!sprite.naturalWidth)return;
 let width=height*sprite.width/sprite.height;g.save();g.translate(x,y);if(flip)g.scale(-1,1);g.drawImage(sprite,-width/2,-height,width,height);g.restore()
}
function gadget(s){
 let x=s.x+s.w*.47,y=s.y,t=s.type;const anim=clock;
 if(t==='S'){
  const loaded=ride===s,art=mechanicArt[loaded?3:2];
  if(art.naturalWidth)g.drawImage(art,s.x+3,y,s.w-6,loaded?25:40)
 }
 if(t==='C'){
  const charging=near(s)&&keys.has('act');
  stamp(props[0],x,y+1,64+(charging?Math.sin(anim*17):0));
  if(charging){g.save();g.translate(x,y-50);shape('M -21 -5 l -6 -5 m 9 -3 -2 -7 M 19 -5 l 6 -6',null,'#ffe79d',2.8);g.restore()}
 }
 if(t==='H'){
  const u=s.x+s.w*.5,q=(clock+s.i*.37)%3.3;
  stamp(props[3],u,y+6,27);
  if(!(steamStopped())&&q>1.6&&q<=2.3){for(let k=0;k<3;k++)line(u-8+k*6,y-25,u-11+k*8,y-30,1.7,'#b74536')}
  if(active(s)){const phase=(q-2.3);cel(g,'steam'+Math.min(3,Math.floor(phase*4)),u,y-10,34+18*phase,23+45*Math.sin(phase*2.5))}
 }
 if(s.cell&&!s.taken)gear(s.x+s.w*.5,y-74+Math.sin(anim*3+s.i)*3,11,anim*1.15,'#e8b452')
}
const sprites=Object.fromEntries(Object.keys(gems).filter(n=>!n.startsWith('stride')).map(n=>[n,n==='hero'?hero:img(n+'.png')]));
function robot(){
 const f=pose(),art=sprites[f.name];
 g.save();g.translate(p.x,p.y);if(railRide)g.rotate(railRide.angle);g.scale(face,1);
 if(ride||climb)oval(0,1,22,3,'#47393b55');
 g.translate(0,f.bob);g.rotate(f.rot);g.scale(f.sx,f.sy);
 const w=f.h*gems[f.name][2];if(f.name.startsWith("stride"))cel(g,f.name,0,0,w,f.h,f.anchor,1);else if(art.naturalWidth)g.drawImage(art,-w*f.anchor,-f.h,w,f.h);
 g.restore()
}
const surface={};let pixelRatioLimit=1.4,sampleCount=0,lateFrames=0;
function watchCadence(dt){
 if(dt<=0||dt>.12)return;
 if(dt>.025)lateFrames++;
 if(++sampleCount>=100){
  if(lateFrames>=8&&surface.d>1.02){pixelRatioLimit=Math.max(1,surface.d-.15);resizeSurface()}
  sampleCount=0;lateFrames=0
 }
}
function resizeSurface(){
 const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;
 Object.assign(surface,{w,h,d:Math.min(devicePixelRatio,pixelRatioLimit,Math.sqrt(1050000/(w*h)))})
}
resizeSurface();window.addEventListener('resize',resizeSurface);
if(window.ResizeObserver)new ResizeObserver(resizeSurface).observe(canvas);
function paint(dt){
 let {w,h,d}=surface;
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 let z=Math.min(h/395,w/460);view=w/z;height=h/z;
 let tx=Math.max(0,Math.min(length-view,p.x-view*.45)),ty=p.y-(railRide?173:248)+Math.max(-7,Math.min(15,p.vy*.047));
 if(lastLevel!==scenery||Math.abs(tx-cam)>view){cam=tx;cy=ty;lastLevel=scenery}
 cam+=(tx-cam)*(1-Math.exp(-dt*8));cy+=(ty-cy)*(1-Math.exp(-dt*7));
 g.setTransform(d*z,0,0,d*z,0,0);g.lineCap=g.lineJoin="round";back();
 if(!customChapter)rect(0,0,view,height,'rgba(31,38,42,.28)');
 machinery();atmosphere();
 g.save();g.translate(-cam,(height-395)*.48-cy);
 for(const r of rails)drawMagnet(r);
 for(const l of lifts)if(l.x>cam-90&&l.x<cam+view+90&&Math.min(l.a.y,l.b.y)<cy+height+70&&Math.max(l.a.y,l.b.y)>cy-20)drawLift(l);
 for(const s of world){if(s.x+s.w<cam-20||s.x>cam+view+30||s.y<cy-90||s.y>cy+height+160&&!s.drop)continue;deck(s);gadget(s);dressing(s);paintMachine(s)}
 for(let i=0;i<marks.length;i++)if(marks[i].x>cam-100&&marks[i].x<cam+view+100)landmark(marks[i],i);
 drawCast();paintCreatures();g.save();if(immune>0&&hp<3)g.globalAlpha=.78+.22*Math.cos(clock*21);robot();g.restore();drawBolts();drawParticles(dt);g.restore();
}
