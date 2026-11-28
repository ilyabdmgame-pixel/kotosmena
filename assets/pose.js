const gems={
stride0:[0.75411,0.16384,0.66292],
stride1:[0.75325,0.20137,0.79213],
stride2:[0.82249,0.26461,0.83146],
stride3:[0.83491,0.31863,0.96629],
stride4:[0.81438,0.30996,0.94382],
stride5:[0.78118,0.24213,0.77528],
stride6:[0.77630,0.19704,0.71910],
stride7:[0.75200,0.16710,0.68539],

hero:[0.63538,0.15211,0.79036],
roll:[0.74721,0.23381,1.23885],
jump:[0.56694,0.10932,0.98319],
land:[0.67064,0.32485,1.54248],
wind:[0.77927,0.25069,0.94750],
strike:[0.43093,0.21506,1.47980],
};
function pose(){
 const t=clock,age=clock-landedAt;
 let name='hero',h=73,anchor=.5,sx=1,sy=1,rot=0,bob=0;
 if(railRide){name='stride'+Math.floor(stridePhase)%8;h=65;anchor=.5}else if(climb){name='land';h=56;bob=Math.sin(t*13)*1.3}
 else if(!ride){name='jump';h=79;anchor=.52;const lift=Math.tanh(-p.vy/170);rot=-.008-.071*lift;sy=1+.061*lift}
 else if(age>=0&&age<.12){name='land';h=52;sy=.89+.11*Math.sin(age/.12*Math.PI*.5)}
 else if(Math.abs(p.vx)>24){const phase=stridePhase;name='stride'+(Math.floor(phase)%8);h=73;bob=-.65+.65*Math.cos(phase*Math.PI/2);anchor=gems[name][0]-.18/gems[name][2]}
 else{sy+=Math.sin(t*3.8)*.025;rot=Math.sin(t*3.8)*.024}
 if(keys.has('act')&&near(ride)&&ride.type==='C'){name='land';h=54;sy=1+Math.sin(t*16)*.035}
 if(dash>0){name='roll';anchor=.54;h=66;sy=.83;sx=1.16;rot=.1}
 if(punch>0){const q=.666-punch;if(q<.17){name='wind';h=71;anchor=.46;rot=-.08}else if(q<.39){name='strike';h=72;anchor=.31;sx=q<.25?1.13:1.04}}
 if(flash>0){rot-=.085*flash/.14;bob-=flash*6}
 return {name,h,anchor,sx:sx/sy,sy,rot,bob}
}
function forehead(){
 const f=pose(),[u,v,ar]=gems[f.name],x=(u-f.anchor)*f.h*ar*f.sx,y=(v-1)*f.h*f.sy;
 return {x:p.x+face*(x*Math.cos(f.rot)-y*Math.sin(f.rot)),y:p.y+f.bob+x*Math.sin(f.rot)+y*Math.cos(f.rot)}
}
