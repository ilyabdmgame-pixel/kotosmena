const book=img('artbook.webp');
function cel(ctx,id,x,y,w,h,anchorX=.5,anchorY=1){
 const f=artRects[id];if(!book.naturalWidth||!f)return;
 if(w==null)w=h*f[2]/f[3];if(h==null)h=w*f[3]/f[2];
 ctx.drawImage(book,...f,x-w*anchorX,y-h*anchorY,w,h);
}
function drawKit(c,id,t,m={}){
 c.save();const warm=m.warm,live=m.live;
 if(id==='V'){
  cel(c,'track',0,4,132,14);c.translate(m.dx||0,-16);c.rotate(t*5.1);cel(c,'saw',0,0,46,46,.5,.5);
 }else if(id==='P'){
  cel(c,'gantry',0,2,109,151);
  const shoe=-105+(m.head||0)*103;
  c.save();c.beginPath();c.rect(-32,-120,64,124);c.clip();cel(c,'stampHead',0,shoe,55,126);c.restore();
  cel(c,'anvil',0,2,61,8);
  if(warm||m.head>.89)cel(c,'spark',27,m.head>.89?-3:-130,warm?10:19,null,.5,.5);
 }else if(id==='L'||id==='E'){
  const laser=id==='L',gap=laser?57:40;
  for(const dir of [-1,1]){c.save();c.translate(dir*gap,0);c.scale(-dir,1);cel(c,laser?'emitter':'coil',0,1,laser?28:22,laser?42:41);c.restore()}
  if(laser&&(live||warm)){
   c.save();c.lineCap='round';c.lineWidth=live?5:1.7;c.strokeStyle=live?'#c55447':'#ffe4a2';if(warm)c.setLineDash([4,5]);
   c.beginPath();c.moveTo(-50,-28);c.lineTo(50,-28);c.stroke();if(live){c.lineWidth=2;c.strokeStyle='#ffe9b8';c.stroke()}c.restore()
  }else if(!laser&&live){c.save();c.translate(0,-23);c.scale(1,Math.sin(t*27)>.2?-1:1);cel(c,'arc',0,0,81,35,.5,.5);c.restore()}
  if(warm||live){for(const dx of [-1,1])cel(c,'spark',dx*(gap-5),laser?-28:-36,(live?13:8)+3*Math.sin(t*24),null,.5,.5)}
 }else{
  const phase=t*(id==='roller'&&m.mode==='run'?17:id==='wasp'?14:9)+(m.phase||0);
  const frame=m.mode==='fuse'||m.mode==='wind'?0:Math.floor(phase)%4,w=id==='roller'?62:id==='wasp'?67:49;
  const bounce=id==='wasp'?Math.sin(phase*Math.PI)*1.4:id==='roller'&&m.mode==='run'?Math.sin(t*21)*1.3:0;
  if(m.mode==='wind'){c.rotate(-.07);c.scale(1.055,.91)}
  if(m.mode==='fuse'){const q=1+.055*Math.sin(t*25);c.scale(q,1/q)}
  cel(c,id+frame,0,19+bounce,w,null,.5,1);
  if(m.mode==='fuse')cel(c,'spark',-5,-30,14+5*Math.sin(t*25),null,.5,.5);
  if(m.mode==='aim')cel(c,'glint',25,3,11+3*Math.sin(t*13),null,.5,.5);
 }
 c.restore()
}
function paintMachine(s){
 if(!machineTypes.includes(s.type))return;
 const m=machineState(s),x=s.x+s.w*.5;g.save();g.translate(x,s.y);m.dx=m.x-x;drawKit(g,s.type,clock,m);g.restore()
}
function paintCreatures(){
 for(const e of creatures){if(e.mode==='gone'||e.x<cam-85||e.x>cam+view+85||e.y<cy-100||e.y>cy+height+100)continue;
  if(e.mode==='fuse'){g.save();g.setLineDash([6,5]);g.strokeStyle='#f8b369';g.lineWidth=2;g.beginPath();g.arc(e.x,e.y,74,0,pi*2);g.stroke();g.restore()}
  if(e.mode==='aim'){g.save();g.setLineDash([4,7]);line(e.x,e.y,e.lockX,e.lockY,1.7,'#f7d69e');g.restore()}
  g.save();g.translate(e.x,e.y);g.scale(e.face,1);drawKit(g,e.kind,clock,e);g.restore()
 }
 for(const f of puffs){const a=f.age/.57;g.save();g.globalAlpha=Math.min(1,(1-a)*3);cel(g,'pop'+Math.min(3,Math.floor(a*4)),f.x,f.y,(f.boom?145:51)*(.6+.4*a),null,.5,.5);g.restore()}
}
function kitIcon(id){
 const c=document.createElement('canvas');c.width=110;c.height=82;const ctx=c.getContext('2d');
 const scale=id==='P'?.5:machineTypes.includes(id)?.76:1.2;ctx.translate(55,machineTypes.includes(id)?78:47);ctx.scale(scale,scale);
 drawKit(ctx,id,.12,{live:true,head:.36,mode:id==='bomb'?'fuse':'roam'});c.className="artIcon";return c
}
book.addEventListener('load',()=>{if(typeof drawnIcons!=='undefined'){for(const k of Object.keys(drawnIcons))delete drawnIcons[k];if(mode==='editor'){renderPalette();renderGrid()}}});
