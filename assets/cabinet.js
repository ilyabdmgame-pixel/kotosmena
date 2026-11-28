// Draw on the playfield or on a palette swatch with the same ink, silhouette and joints.
function drawKit(c,id,t,m={}){
 const k='#3e3232',brass='#d8a666',shine='#ffe2a2',iron='#798b86',cold='#b6c9b3',red='#b65e4b';
 function path(d,fill,stroke=k,w=2){const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}}
 function oval(x,y,rx,ry,fill,stroke=k,w=2){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
 function box(x,y,w,h,r,fill){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();c.strokeStyle=k;c.lineWidth=2;c.stroke()}
 function rivet(x,y){oval(x,y,2.3,2.3,brass,k,1);oval(x-.5,y-.6,.7,.7,shine,null)}
 function blink(x,y,color){oval(x,y,5,5,k);oval(x,y,3.5,3.5,color,null);oval(x-1,y-1,1,1,shine,null)}
 function sparks(x,y,n,color){c.save();c.translate(x,y);for(let i=0;i<n;i++){c.rotate(2*Math.PI/n);const a=5+3*Math.sin(t*16+i*2);path('M '+a+' 0 l 4 1',null,color,1.8)}c.restore()}
 const light=m.off?'#716b5d':m.live?'#ed8a67':m.warm&&Math.floor(t*7)%2?'#ffe495':'#a6bb9b';
 c.save();c.lineJoin='round';c.lineCap='round';
 if(id==='V'){
  box(-64,-5,128,8,3,'#645852');path('M -58 -2 H 58',null,brass,2);
  for(const x of [-59,59])rivet(x,0);
  const dx=m.dx||0;c.translate(dx,-16);box(-10,1,20,15,3,iron);
  c.save();c.rotate(t*4.7);const teeth=[];for(let j=0;j<14;j++)for(const [a,r] of [[0,18],[.23,23],[.83,18]]){const u=(j+a)*Math.PI/7;teeth.push([r*Math.cos(u),r*Math.sin(u)])}
  path('M '+teeth.map(v=>v.join(' ')).join(' L ')+' Z','#c5c6af',k,1.6);
  oval(0,0,13.8,13.8,iron,k,1.3);for(let i=0;i<3;i++){c.rotate(Math.PI*2/3);path('M 4 -9 Q 8 -9 11 -3',null,cold,2.5)}c.restore();
  oval(0,0,6.5,6.5,brass);rivet(0,0);path('M -16 -25 Q -3 -33 10 -29 M 17 -22 l 4 3',null,'#e9d7ac',1.4)
 }else if(id==='L'){
  for(let dir of [-1,1]){c.save();c.scale(dir,1);box(47,-8,19,9,3,'#836d5a');path('M 51 -8 L 52 -26 Q 51 -33 58 -34 L 62 -30 62 -7 Z',iron);oval(52,-28,5,7,red);blink(56,-14,light);c.restore()}
  if(m.live){path('M -51 -28 H 51',null,'#9a3c42',7);path('M -51 -28 H 51',null,'#ffae7f',4);path('M -50 -28 H 50',null,'#fff2b5',1.7);sparks(-49,-28,5,shine);sparks(49,-28,5,shine)}
  else if(m.warm){c.setLineDash([4,5]);path('M -49 -28 H 49',null,'#ffd69a',1.6);c.setLineDash([])}
 }else if(id==='P'){
  for(const dx of [-45,45]){box(dx-5,-131,10,132,2,'#776d62');path('M '+(dx-1)+' -124 v 117',null,'#b7ac8d',2);box(dx-8,-6,16,7,2,iron)}
  path('M -51 -119 Q -58 -125 -52 -138 Q -49 -145 -34 -143 L -24 -149 Q -8 -156 8 -153 L 32 -144 Q 56 -146 54 -128 L 50 -119 Z','#956a52');
  path('M -46 -139 Q -34 -138 -23 -145 Q -7 -151 6 -148',null,'#e2bb83',2);
  path('M -52 -126 Q -44 -120 -37 -124 L -36 -119 -49 -117 Z',iron);
  path('M -47 -7 C -61 -29 -41 -53 -53 -74 C -63 -93 -60 -116 -49 -126',null,k,5);
  path('M -47 -7 C -61 -29 -41 -53 -53 -74 C -63 -93 -60 -116 -49 -126',null,'#946d48',2);
  oval(0,-139,12,12,brass);oval(0,-139,9,9,'#f4dab1',k,1);
  path('M -7 -140 l 2 1 m 3 -7 1 2 m 6 -1 -1 2',null,k,1);
  const angle=m.head?-.2:2.8;path('M 0 -138 l '+(Math.cos(angle)*7)+' '+(-Math.sin(angle)*7),null,red,2);
  blink(28,-132,light);rivet(-44,-133);rivet(46,-132);
  const drop=(m.head||0)*103;
  box(-6,-124,12,Math.max(8,13+drop),3,'#9aa29a');path('M -3 -121 v '+(8+drop),null,'#e3d5a9',2);
  for(let h=0;h<drop*.72;h+=17)path('M -6 '+(-112+h)+' h 12',null,'#5c655e',1.5);
  box(-28,-118+drop,56,13,3,'#5e605e');
  for(let x=-22;x<=19;x+=13)path('M '+x+' '+(-115+drop)+' l 7 0 -5 6 -7 0 Z',brass,null);
  box(-31,-4,62,6,2,iron);if(m.head>.91){sparks(29,-4,4,shine);sparks(-29,-4,4,shine)}
 }else if(id==='E'){
  for(let d of [-1,1]){c.save();c.scale(d,1);box(29,-7,22,8,3,'#806a58');box(37,-39,6,34,2,brass);
   for(let j=0;j<3;j++)oval(40,-13-j*7,9-j,3,'#94b9b2',k,1.4);oval(40,-36,5,5,brass);c.restore()}
  if(m.live){for(let j=0;j<2;j++){const p=['M -40 -36'];for(let i=1;i<9;i++)p.push('L '+(-40+i*9)+' '+(-30+j*15+Math.sin(i*13+Math.floor(t*15))*9));p.push('L 40 -36');path(p.join(' '),null,'#567977',5);path(p.join(' '),null,'#d7ffe6',1.7)}}
  else if(m.warm){sparks(40,-36,6,shine);sparks(-40,-36,6,shine)}
 }else if(id==='wasp'){
  const aim=m.mode==='aim',wing=Math.cos(t*34);
  path('M -18 0 Q -30 -3 -34 -12 L -32 4 -20 9 Z',brass);
  c.save();c.translate(-6,-10);c.rotate(-.22+wing*.15);
  path('M 0 0 C -26 -8 -27 -23 -19 -21 Q -6 -18 1 -2 C 5 -27 20 -30 18 -17 Q 15 -7 0 0 Z','#d2dfc7');path('M -17 -17 L 0 -1 14 -19',null,'#8eaaa1',1.2);c.restore();
  path('M -25 -3 C -18 -18 7 -18 19 -8 Q 27 -1 18 9 C 3 20 -20 12 -25 -3 Z','#698e88');
  path('M -17 -8 Q -19 2 -12 10 M -9 -12 Q -13 2 -5 13',null,brass,4);path('M -4 -11 Q 6 -14 12 -9',null,'#cbd6b7',2.3);
  path('M -4 12 l -4 5 4 4 m 10 -8 -2 5 4 2',null,k,2.2);
  oval(13,-2,10,9,'#eac478');oval(15,-2,6,7,'#f6e3ae',k,1.4);oval(18,-2,2.2,4,k,null);
  path('M 14 6 L 26 5 26 10 13 11 Z',iron);rivet(-2,5);if(aim)sparks(26,7,7,shine)
 }else if(id==='bomb'){
  const armed=m.mode==='fuse',step=armed?0:Math.sin(t*12)*3;
  path('M -10 8 q -2 9 -10 9 m 23 -9 q 3 9 12 8',null,k,3);
  oval(-15+step,16,6,3,'#827165');oval(12-step,16,6,3,'#827165');
  path('M -19 4 C -22 -8 -15 -20 1 -20 C 17 -21 24 -8 20 3 Q 12 18 -6 14 Q -16 12 -19 4 Z',armed&&Math.floor(t*8)%2?'#e7905e':red);
  path('M -16 -8 Q -10 -18 -2 -16',null,'#edb28a',3);path('M -18 1 Q -5 8 15 3',null,k,2);
  box(-6,-25,10,8,2,brass);path('M -1 -25 Q -6 -34 -13 -30 Q -19 -26 -17 -37',null,k,2.8);
  if(armed){sparks(-17,-37,7,shine);oval(-17,-37,3,3,'#ffd186',null)}
  oval(12,-6,7,6,'#f4deb0');oval(15,-5,2.4,3.1,k,null);rivet(-10,3);rivet(2,5)
 }else if(id==='roller'){
  const rolling=m.mode==='run',squash=m.mode==='wind'?.9:1;c.scale(1,squash);
  for(const xx of [-12,12]){oval(xx,12,9,8,'#695b50');oval(xx,12,4,4,brass);const a=t*(rolling?21:3);path('M '+(xx+Math.cos(a)*4)+' '+(12+Math.sin(a)*4)+' l -3 -2',null,k,1.5)}
  path('M -24 6 Q -26 -10 -10 -21 Q 10 -31 23 -9 L 27 3 17 10 -15 10 Z','#697f78');
  for(let i=0;i<3;i++){const x=-19+i*9;path('M '+x+' -6 q 1 -8 9 -13 l 4 4 q -7 8 -8 15 Z',i%2?iron:cold,k,1.4)}
  path('M 9 -8 Q 17 -16 24 -8 L 29 -6 24 1 13 1 Z',brass);oval(19,-6,3,2.6,k,null);path('M 23 3 l 7 -1 -4 5 -5 0 Z',shine);
  if(rolling||m.mode==='wind'){path('M -24 11 q -8 -6 -12 1 q -9 -2 -11 4 q 10 2 20 -1', '#e3caa7',k,1.4)}
 }
 c.restore()
}
function paintMachine(s){
 if(!machineTypes.includes(s.type))return;
 const m=machineState(s),x=s.x+s.w*.5;g.save();g.translate(x,s.y);drawKit(g,s.type,clock,{...m,dx:m.x-x});g.restore()
}
function paintCreatures(){
 for(const e of creatures){if(e.mode==='gone'||e.x<cam-85||e.x>cam+view+85)continue;
  if(e.mode==='fuse'){g.save();g.setLineDash([6,5]);g.strokeStyle='#f8b369';g.lineWidth=2;g.beginPath();g.arc(e.x,e.y,74,0,pi*2);g.stroke();g.restore()}
  if(e.mode==='aim'){g.save();g.setLineDash([4,7]);line(e.x,e.y,e.lockX,e.lockY,1.7,'#f7d69e');g.restore()}
  g.save();g.translate(e.x,e.y);g.scale(e.face,1);drawKit(g,e.kind,clock,e);g.restore()
 }
 for(const f of puffs){
  const a=f.age/.57;g.save();g.translate(f.x,f.y);g.globalAlpha=1-a;
  const r=f.boom?72:26;for(let j=0;j<7;j++){const u=j*pi*2/7,d=(.22+a*.7)*r;egg(Math.cos(u)*d,Math.sin(u)*d-a*8,3+(1-a)*10,3+(1-a)*8,f.boom?'#efad6b':'#c3cdb2',1.5)}
  if(f.boom){g.beginPath();g.arc(0,0,Math.max(1,r*Math.min(1,a*3)),0,pi*2);g.strokeStyle='#ffe4ab';g.lineWidth=2.5;g.stroke()}
  g.restore()
 }
}
function kitIcon(id){
 const c=document.createElement('canvas');c.width=96;c.height=72;const ctx=c.getContext('2d'),machine=machineTypes.includes(id);
 const scale=id==='P'?.45:machine?.68:1.08;ctx.translate(48,machine?66:44);ctx.scale(scale,scale);
 drawKit(ctx,id,.32,{live:true,head:.36,mode:id==='bomb'?'fuse':'roam'});return c.toDataURL()
}
