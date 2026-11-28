const gems={
hero:[0.63538,0.15211,0.79036],
roll:[0.74721,0.23381,1.23885],
jump:[0.56694,0.10932,0.98319],
land:[0.67064,0.32485,1.54248],
wind:[0.77927,0.25069,0.94750],
strike:[0.43093,0.21506,1.47980],
wheel0:[0.80897,0.29531,1.12691],
wheel1:[0.79739,0.23173,0.87549],
wheel2:[0.69675,0.17568,1.03711],
wheel3:[0.71798,0.22715,0.96926],
};
function pose(){
 const frame=Math.floor(clock*12),t=frame/12,age=clock-landedAt;
 let name='hero',h=73,anchor=.5,sx=1,sy=1,rot=0,bob=0;
 if(climb){name='land';h=56;bob=Math.sin(t*13)*1.3}
 else if(!ride){name='jump';h=79;anchor=.52;rot=p.vy<0?-.08:.065;sy=p.vy<0?1.07:.94}
 else if(age>=0&&age<.12){name='land';h=52;sy=age<.065?.9:1}
 else if(Math.abs(p.vx)>24){let i=frame%4;name='wheel'+i;h=[71,73,75,72][i];bob=[0,-.8,-1.5,0][i]}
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
